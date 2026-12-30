/**
 * BodyParts3D meshes share a coordinate system. Batches reduce draw calls;
 * the manifest maps triangle ranges back to individual named structures.
 */
class BodyAtlas {
  constructor(scene, panel) {
    this.scene = scene;
    this.panel = panel;
    this.groups = new Map();
    this.pending = new Map();
    this.partsBySystem = new Map();
    this.generation = 0;
    this.current = 'body';
    this.reference = document.getElementById('atlasReference').value;
    this.basePath = this.reference === 'female' ? './models/female' : './models/body';
    this.surfaceSystem = this.reference === 'female' ? 'surface' : 'integumentary';
    this.systemInput = document.getElementById('atlasSystem');
    this.contextInput = document.getElementById('atlasContext');
    this.structureInput = document.getElementById('atlasStructure');
    this.status = document.getElementById('atlasStatus');
    this.isolateButton = document.getElementById('atlasIsolate');
    this.retryButton = document.getElementById('atlasRetry');
    this.borrowedInput = document.getElementById('atlasBorrowed');
    this.donorInput = document.getElementById('atlasDonor');
    this.hideSelectedButton = document.getElementById('atlasHideSelected');
    this.showAllButton = document.getElementById('atlasShowAll');
    this.deepMusclesButton = document.getElementById('atlasDeepMuscles');
    this.hiddenPartIds = new Set();
    this.deepMusclesActive = false;
  }

  async initialize() {
    const response = await fetch(`${this.basePath}/manifest.json`);
    if (!response.ok) throw new Error(`Anatomy manifest: HTTP ${response.status}`);
    this.manifest = await response.json();

    // Optional educational profiles must never prevent the 3D atlas from loading.
    this.learningProfiles = { profiles: {}, structureMap: {} };
    try {
      const profilesResponse = await fetch('./data/clinical-learning-profiles.json?v=1');
      if (!profilesResponse.ok) throw new Error('HTTP ' + profilesResponse.status);
      const profiles = await profilesResponse.json();
      if (profiles && profiles.schemaVersion === 1 && profiles.profiles && profiles.structureMap) {
        this.learningProfiles = profiles;
      } else {
        throw new Error('Unsupported clinical learning profile schema');
      }
    } catch (error) {
      console.warn('Optional HumanX learning profiles unavailable; continuing with base anatomy.', error);
    }

    this.configureReference();
    const surface = await this.loadGroup(this.surfaceSystem);
    surface.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(surface);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    if (bounds.isEmpty() || !size.y) throw new Error('The body surface model has no geometry.');
    this.scale = 4 / size.y;
    this.offset = center.multiplyScalar(-this.scale);
    this.positionGroup(surface, this.surfaceSystem);
    this.scene.atlas = this;
    this.setupControls();
    await this.showSystem('body');
  }

  configureReference() {
    const female = this.reference === 'female';
    const extras = new Set(['borrowed', 'donor_muscle', 'pregnancy']);
    Array.from(this.systemInput.options).forEach(option => {
      if (extras.has(option.value)) option.hidden = !female;
      if (option.value === 'body' || option.value === 'musculoskeletal') return;
      const available = !!this.manifest.systems[option.value];
      option.disabled = !available;
      if (!available && !extras.has(option.value)) option.textContent += ' (not available)';
    });
    if (female) {
      document.getElementById('atlasBorrowedLabel').hidden = false;
      document.getElementById('atlasDonorLabel').hidden = false;
      document.getElementById('atlasDisclaimer').textContent =
        'Adult female reference: the complete-body view uses a refined female surface model; system views retain the original Human Reference Atlas surface aligned with the selected organs, partial skeleton and muscles. The endocrine view includes pineal body, pancreas and ovaries; thyroid, adrenals and pituitary are unavailable. Donor bones and muscles are optional supplements. Disease coverage is limited. Educational use only; not medical advice.';
      document.getElementById('atlasCredit').innerHTML =
        'Female body: MakeHuman (CC0), modified by <a href="https://github.com/MervinR07/open-anatomy-3d" target="_blank" rel="noopener noreferrer">open-anatomy-3d</a>; organs: Human Reference Atlas / HuBMAP, Browne &amp; Schlehlein; supplements: DBCLS and Andreassen et al. ' +
        '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> · ' +
        '<a href="./models/ATLAS-SOURCE.md" target="_blank" rel="noopener noreferrer">Sources and limitations</a>';
    }
  }

  positionGroup(group, system) {
    if (system === 'overview') {
      group.scale.setScalar(this.overviewScale);
      group.position.copy(this.overviewOffset);
    } else {
      group.scale.setScalar(this.scale);
      group.position.copy(this.offset);
    }
    group.updateMatrixWorld(true);
  }

  loadGroup(system) {
    if (this.groups.has(system)) return Promise.resolve(this.groups.get(system));
    if (this.pending.has(system)) return this.pending.get(system);
    const sourceParts = this.manifest.systems[system];
    if (!sourceParts && system !== 'overview') return Promise.reject(new Error(`Unknown system: ${system}`));
    const promise = new Promise((resolve, reject) => {
      new THREE.GLTFLoader().load(`${this.basePath}/${system}.glb`, gltf => {
        const group = gltf.scene;
        const batches = new Map();
        group.traverse(mesh => {
          if (mesh.isMesh) {
            mesh.userData.parts = [];
            // Keep the source index buffer so visibility can be changed per anatomical
            // structure even though the GLB packs many structures into one mesh.
            mesh.userData.baseIndex = mesh.geometry.index || null;
            mesh.userData.pickRanges = null;
            if (this.reference === 'female' && system === 'surface') {
              mesh.userData.referenceGeometry = mesh.geometry;
              mesh.userData.overviewGeometry = BodyAtlas.makeFemaleOverview(mesh.geometry);
            }
            batches.set(mesh.name, mesh);
          }
        });
        let parts = sourceParts;
        if (system === 'overview') {
          const batch = group.getObjectByName('batch_0');
          const bounds = new THREE.Box3().setFromObject(group);
          const size = bounds.getSize(new THREE.Vector3());
          if (!batch || !batch.geometry.index || bounds.isEmpty() || !size.y) {
            reject(new Error('The refined female body surface has no valid geometry.'));
            return;
          }
          const center = bounds.getCenter(new THREE.Vector3());
          this.overviewScale = 4 / size.y;
          this.overviewOffset = new THREE.Vector3(
            -center.x * this.overviewScale,
            -bounds.min.y * this.overviewScale,
            -center.z * this.overviewScale
          );
          parts = [{
            id: 'female_surface_overview',
            name: 'Adult female body surface',
            category: 'integumentary',
            batch: batch.name,
            indexStart: 0,
            indexCount: batch.geometry.index.count,
            bounds: [bounds.min.toArray(), bounds.max.toArray()]
          }];
        }
        for (const part of parts) {
          const batch = batches.get(part.batch);
          if (!batch || part.indexStart + part.indexCount > batch.geometry.index.count) {
            reject(new Error(`${system}: invalid geometry for ${part.name}.`));
            return;
          }
          batch.userData.parts.push(part);
          this.registerPart(part, system);
        }
        group.visible = false;
        this.scene.scene.add(group);
        if (this.scale) this.positionGroup(group, system);
        this.groups.set(system, group);
        this.partsBySystem.set(system, parts);
        resolve(group);
      }, undefined, error => {
        reject(new Error(`Could not load ${system} model${error && error.message ? ': ' + error.message : '. Check your connection.'}`));
      });
    });
    this.pending.set(system, promise);
    promise.finally(() => this.pending.delete(system)).catch(() => {});
    return promise;
  }

  static makeFemaleOverview(reference) {
    const geometry = reference.clone();
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      const waist = Math.exp(-Math.pow((y - 0.99) / 0.15, 2));
      const torso = 1 - THREE.MathUtils.smoothstep(Math.abs(x), 0.16, 0.23);
      const amount = waist * torso;
      positions.setXYZ(i, x * (1 - 0.16 * amount), y,
        z - Math.max(0, z + 0.08) * 0.30 * amount);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  }

  registerPart(part, system) {
    // These are exact source structures whose broader parent has existing clinical content.
    const clinicalParents = {
      FJ2631: 'structure_lad', FJ2723: 'structure_rca',
      FJ2649: 'structure_lcx', FJ2650: 'structure_lcx',
      FJ2651: 'structure_lcx', FJ2652: 'structure_lcx',
      FJ2653: 'structure_lcx', FJ2654: 'structure_lcx',
      FJ2966: 'structure_pulmonary_artery',
      FJ3411: 'structure_aorta', FJ3413: 'structure_aorta',
      FJ3441: 'structure_vena_cava_inferior', FJ3659: 'structure_vena_cava_inferior',
      FJ3645: 'structure_vena_cava_superior',
      FJ2422: 'structure_left_ventricle', FJ2423: 'structure_right_ventricle',
      FJ2424: 'structure_right_atrium', FJ2425: 'structure_left_atrium',
      FJ2438: 'structure_left_atrium', FJ2439: 'structure_right_atrium',
      FJ2420: 'structure_mitral_valve', FJ2432: 'structure_mitral_valve',
      FJ2421: 'structure_tricuspid_valve', FJ2433: 'structure_tricuspid_valve',
      FJ2436: 'structure_tricuspid_valve',
      FJ2426: 'structure_aortic_valve', FJ2431: 'structure_aortic_valve',
      FJ2435: 'structure_aortic_valve',
      FJ2417: 'structure_pulmonary_valve', FJ2427: 'structure_pulmonary_valve',
      FJ2434: 'structure_pulmonary_valve',
      HRAF0615: 'structure_interventricular_septum',
      HRAF0616: 'structure_left_atrium', HRAF0617: 'structure_left_ventricle',
      HRAF0618: 'structure_right_atrium', HRAF0619: 'structure_right_ventricle',
      HRAF0625: 'structure_aortic_valve', HRAF0626: 'structure_pulmonary_valve',
      HRAF0627: 'structure_mitral_valve', HRAF0628: 'structure_tricuspid_valve',
      HRAF0722: 'structure_lcx', HRAF0724: 'structure_rca'
    };
    const parent = window.anatomyData.getStructure(clinicalParents[part.id]);
    const structure = parent
      ? { ...parent, id: part.id, name: part.name,
          definition: `This mesh represents ${part.name}. The following information concerns its broader anatomical structure. ${parent.definition}` }
      : { id: part.id, name: part.name, system, atlasOnly: true };
    if (['FJ1289', 'FJ1340', 'HRAF0041', 'HRAF0050'].includes(part.id)) {
      Object.assign(structure, {
        definition: 'The cornea is the transparent, avascular front surface of the eye. Together with the tear film and lens, it helps focus light.',
        location: 'The cornea forms the anterior outer surface of the eye and meets the sclera at the limbus.',
        histology: 'The traditional five layers are epithelium, Bowman layer, stroma, Descemet membrane and endothelium. The non-keratinised stratified squamous epithelium is a barrier. The collagen-rich stroma makes up most of the thickness; endothelial pumps help keep it relatively dehydrated and transparent.',
        embryology: 'The corneal epithelium develops from surface ectoderm; stromal keratocytes and endothelial cells are derived from neural crest.',
        bloodSupply: 'The normal central cornea is avascular; the tear film and aqueous humour help supply oxygen and nutrients.',
        nerveSup: 'Sensory fibres reach the cornea through long ciliary nerves, via the ophthalmic division of the trigeminal nerve. Corneal sensation forms the afferent limb of the blink reflex.',
        clinical: 'Disruption of the epithelial barrier can predispose to infection and ulceration. Stromal scarring or oedema can reduce transparency and impair vision.',
        references: [
          'Sridhar MS. Anatomy of cornea and ocular surface. Indian J Ophthalmol. 2018;66:190–194. doi:10.4103/ijo.IJO_646_17.',
          'StatPearls. Corneal Reflex. NCBI Bookshelf: https://www.ncbi.nlm.nih.gov/books/NBK534247/.'
        ]
      });
    }
    if (['HRAF0435', 'HRAF0436', 'HRAF0439', 'HRAF0440'].includes(part.id)) {
      Object.assign(structure, {
        definition: `This mesh represents ${part.name}; the following description concerns the uterus as a whole.`,
        location: 'The uterus lies in the pelvis, posterior to the bladder and anterior to the rectum. Its parts include the fundus, body, isthmus and cervix.',
        relations: 'The uterine tubes connect near the fundus. The cervix extends toward the vagina. Uterine position varies between individuals.',
        histology: 'The uterine wall has an inner endometrium, a middle smooth-muscle myometrium and an outer perimetrium. The functional endometrium changes through the menstrual cycle; the basal layer contributes to its regeneration.',
        embryology: 'The uterus develops from the fused paramesonephric (Müllerian) ducts. Developmental differences can lead to congenital uterine variants.',
        bloodSupply: 'The uterine arteries, usually branches of the internal iliac arteries, are the principal supply. They have connections with ovarian arteries.',
        functions: 'The uterus responds to reproductive hormones, supports pregnancy and contracts during labour.',
        clinical: 'Uterine anatomy is relevant to abnormal bleeding, fibroids, adenomyosis, pregnancy and pelvic surgery.',
        references: [
          'StatPearls. Anatomy, Abdomen and Pelvis: Uterus. NCBI Bookshelf: https://www.ncbi.nlm.nih.gov/books/NBK470297/.',
          'StatPearls. Embryology, Uterus. NCBI Bookshelf: https://www.ncbi.nlm.nih.gov/books/NBK547748/.'
        ]
      });
    }
    if (['HRAF0432', 'HRAF0433'].includes(part.id)) {
      Object.assign(structure, {
        definition: `This mesh represents ${part.name}; the following description concerns ovarian anatomy in general.`,
        location: 'The ovaries are paired pelvic organs situated near the lateral walls of the pelvis and adjacent to the uterine tubes.',
        histology: 'The ovary contains follicles at different developmental stages, with oocytes and supporting cells in the ovarian cortex.',
        bloodSupply: 'The ovarian arteries normally arise from the abdominal aorta and travel to the ovaries in the suspensory ligaments.',
        functions: 'The ovaries support oocyte development and ovulation and produce hormones including oestrogens and progesterone.',
        clinical: 'Ovarian endometriomas, cysts and torsion are among the conditions involving ovarian anatomy. Their evaluation depends on symptoms, examination and appropriate investigations.',
        references: [
          'StatPearls. Anatomy, Abdomen and Pelvis, Ovary. NCBI Bookshelf: https://www.ncbi.nlm.nih.gov/books/NBK545187/.',
          'StatPearls. Anatomy, Abdomen and Pelvis: Arteries and Veins. NCBI Bookshelf: https://www.ncbi.nlm.nih.gov/books/NBK560486/.',
          'U.S. National Library of Medicine. MedlinePlus: Ovarian Diseases. https://medlineplus.gov/ovariandiseases.html.'
        ]
      });
    }
    structure.linkedDiseases = [...new Set([...(structure.linkedDiseases || []),
      ...(window.atlasReading[part.id] || [])])];
    if (system === 'borrowed') structure.provenance = 'Fitted male-derived bone supplement; not this reference individual.';
    if (system === 'donor_muscle') structure.provenance = 'Fitted leg muscle from another donor; not this reference individual.';

    // Attach only explicitly curated profiles mapped to this exact source mesh ID.
    const profileKey = this.learningProfiles && this.learningProfiles.structureMap
      ? this.learningProfiles.structureMap[part.id] : null;
    const learningProfile = profileKey && this.learningProfiles.profiles
      ? this.learningProfiles.profiles[profileKey] : null;
    if (learningProfile) {
      Object.assign(structure, learningProfile, { learningProfile: true });
    }

    window.anatomyData.structures.set(part.id, structure);
  }

  setupControls() {
    this.systemInput.addEventListener('change', () => this.showSystem(this.systemInput.value));
    this.contextInput.addEventListener('change', () => this.applyVisibility());
    this.borrowedInput.addEventListener('change', () => this.showSystem(this.systemInput.value));
    this.donorInput.addEventListener('change', () => this.showSystem(this.systemInput.value));
    this.structureInput.addEventListener('change', () => {
      const part = this.choices.find(item => item.id === this.structureInput.value);
      if (part) this.select(part, true);
    });
    this.isolateButton.addEventListener('click', () => {
      if (!this.selected) return;
      this.isolated = true;
      this.applyVisibility();
      this.fit(this.selected.members || [this.selected]);
    });
    this.hideSelectedButton.addEventListener('click', () => this.hideSelected());
    this.showAllButton.addEventListener('click', () => this.restoreLayers());
    this.deepMusclesButton.addEventListener('click', () => this.toggleDeepMuscles());
    this.retryButton.addEventListener('click', () => this.showSystem(this.systemInput.value));
    document.getElementById('atlasBody').addEventListener('click', () => {
      this.systemInput.value = 'body';
      this.showSystem('body');
    });
    document.querySelectorAll('[data-atlas-view]').forEach(button => {
      button.addEventListener('click', () => this.setView(button.dataset.atlasView));
    });
  }

  async showSystem(system) {
    const generation = ++this.generation;
    const keys = system === 'body'
      ? [this.reference === 'female' ? 'overview' : this.surfaceSystem]
      : system === 'musculoskeletal' ? ['skeletal', 'muscular'] : [system];
    if (this.reference === 'female' && (system === 'skeletal' || system === 'musculoskeletal') &&
        this.borrowedInput.checked) keys.push('borrowed');
    if (this.reference === 'female' && system === 'musculoskeletal' && this.donorInput.checked) {
      keys.push('donor_muscle');
    }
    this.retryButton.hidden = true;
    this.status.textContent = 'Loading anatomy…';
    try {
      await Promise.all(keys.map(key => this.loadGroup(key)));
      if (generation !== this.generation) return;
      this.clearSelection();
      this.current = system;
      this.keys = keys;
      this.parts = keys.flatMap(key => this.partsBySystem.get(key));
      this.choices = [...this.parts];
      if (system === 'cardiovascular') {
        const maleHeartIds = [
          'FJ2417', 'FJ2420', 'FJ2421', 'FJ2422', 'FJ2423', 'FJ2424', 'FJ2425',
          'FJ2426', 'FJ2427', 'FJ2428', 'FJ2431', 'FJ2432', 'FJ2433', 'FJ2434',
          'FJ2435', 'FJ2436', 'FJ2438', 'FJ2439', 'FJ2631', 'FJ2723'
        ];
        const femaleHeartIds = ['HRAF0615', 'HRAF0616', 'HRAF0617', 'HRAF0618', 'HRAF0619',
          'HRAF0620', 'HRAF0621', 'HRAF0622', 'HRAF0623', 'HRAF0624',
          'HRAF0625', 'HRAF0626', 'HRAF0627', 'HRAF0628'];
        const heartIds = new Set(this.reference === 'female' ? femaleHeartIds : maleHeartIds);
        this.choices.push({
          id: 'structure_heart', name: 'Heart (available components)',
          members: this.parts.filter(part => heartIds.has(part.id))
        });
        const leftAtriumIds = new Set(this.reference === 'female'
          ? ['HRAF0616'] : ['FJ2425', 'FJ2438']);
        this.choices.push({
          id: 'structure_left_atrium',
          name: 'Left atrium — complete chamber',
          members: this.parts.filter(part => leftAtriumIds.has(part.id))
        });
      }
      this.partGroups = new Map(keys.flatMap(key =>
        this.partsBySystem.get(key).map(part => [part.id, key])));
      this.activeBatches = [];
      keys.forEach(key => this.groups.get(key).traverse(mesh => {
        if (mesh.isMesh && mesh.userData.parts) this.activeBatches.push(mesh);
      }));
      this.structureInput.replaceChildren(new Option('Select a structure', ''));
      [...this.choices].sort((a, b) => a.name.localeCompare(b.name)).forEach(part => {
        this.structureInput.add(new Option(part.name, part.id));
      });
      this.applyVisibility();
      this.fit(this.parts);
      this.status.textContent = `${this.parts.length} source structures available`;
    } catch (error) {
      if (generation !== this.generation) return;
      console.error('Unable to load anatomical system:', error);
      this.status.textContent = `${error.message} Choose Retry or another system.`;
      this.retryButton.hidden = false;
    }
  }

  isPartVisible(part, selectedIds, system) {
    if (this.isolated) return selectedIds.has(part.id);
    if (this.hiddenPartIds && this.hiddenPartIds.has(part.id)) return false;
    if (this.deepMusclesActive && this.current === 'musculoskeletal' &&
        (system === 'muscular' || system === 'donor_muscle') &&
        this.isSuperficialMuscle(part)) return false;
    return true;
  }

  isSuperficialMuscle(part) {
    const name = String(part && part.name || '').toLowerCase();
    // Curated superficial groups represented in the current BodyParts3D muscle
    // manifest. This is a reveal-deeper-layers preset, not a claim that every
    // muscle in every region has been assigned a complete depth classification.
    return /gluteus maximus|gluteus medius|pectoralis major|deltoid|trapezius|latissimus dorsi|external oblique|sartorius|rectus femoris|vastus lateralis|vastus medialis|biceps brachii|brachioradialis|gastrocnemius|sternocleidomastoid|platysma|tibialis anterior|fibularis longus|extensor digitorum longus|gracilis|tensor fasciae latae/i.test(name);
  }

  hideSelected() {
    if (!this.selected) return;
    const members = this.selected.members || [this.selected];
    members.forEach(part => this.hiddenPartIds.add(part.id));
    this.clearSelection();
    this.applyVisibility();
    this.updateLayerControls();
  }

  restoreLayers() {
    this.hiddenPartIds.clear();
    this.deepMusclesActive = false;
    this.isolated = false;
    this.applyVisibility();
    this.updateLayerControls();
  }

  toggleDeepMuscles() {
    this.deepMusclesActive = !this.deepMusclesActive;
    this.isolated = false;
    this.applyVisibility();
    this.updateLayerControls();
    this.status.textContent = this.deepMusclesActive
      ? 'Deeper muscle view: curated superficial groups are hidden.'
      : 'All available muscle layers are shown.';
  }

  updateLayerControls() {
    const hiddenCount = this.hiddenPartIds.size + (this.deepMusclesActive ? 1 : 0);
    this.showAllButton.disabled = hiddenCount === 0 && !this.isolated;
    this.deepMusclesButton.textContent = this.deepMusclesActive
      ? 'Show all muscle layers' : 'Reveal deep muscles';
    this.deepMusclesButton.disabled = this.current !== 'musculoskeletal';
    this.hideSelectedButton.disabled = !this.selected;
  }

  applyVisibility() {
    const selectedIds = new Set(this.selected
      ? (this.selected.members || [this.selected]).map(part => part.id) : []);
    this.groups.forEach((group, key) => {
      const context = key === this.surfaceSystem && !this.keys.includes(key) &&
        this.current !== 'body' &&
        this.current !== 'integumentary' &&
        this.contextInput.value === 'transparent' && !this.isolated;
      group.visible = this.keys.includes(key) || context;
      group.traverse(mesh => {
        if (!mesh.isMesh || !mesh.userData.parts) return;
        if (mesh.userData.overviewGeometry) {
          mesh.geometry = this.current === 'body'
            ? mesh.userData.overviewGeometry : mesh.userData.referenceGeometry;
        }
        const baseIndex = mesh.userData.baseIndex || mesh.geometry.index;
        if (!baseIndex) return;
        mesh.userData.baseIndex = baseIndex;
        const visibleParts = mesh.userData.parts.filter(part =>
          this.isPartVisible(part, selectedIds, key));
        if (visibleParts.length === mesh.userData.parts.length) {
          mesh.geometry.setIndex(baseIndex);
          mesh.userData.pickRanges = null;
          mesh.visible = true;
        } else if (!visibleParts.length) {
          mesh.userData.pickRanges = [];
          mesh.visible = false;
        } else {
          const filtered = new baseIndex.array.constructor(
            visibleParts.reduce((total, part) => total + part.indexCount, 0)
          );
          let offset = 0;
          mesh.userData.pickRanges = [];
          visibleParts.forEach(part => {
            const range = baseIndex.array.subarray(
              part.indexStart, part.indexStart + part.indexCount
            );
            filtered.set(range, offset);
            mesh.userData.pickRanges.push({
              start: offset,
              end: offset + range.length,
              part
            });
            offset += range.length;
          });
          mesh.geometry.setIndex(new THREE.BufferAttribute(filtered, 1));
          mesh.visible = true;
        }
        mesh.material.transparent = context;
        mesh.material.opacity = context ? 0.12 : 1;
        mesh.material.depthWrite = !context;
        mesh.material.needsUpdate = true;
      });
    });
    this.updateLayerControls();
    this.scene.invalidate();
  }

  pick(event) {
    if (event.target !== this.scene.renderer.domElement || this.isolated) return;
    const rect = this.scene.renderer.domElement.getBoundingClientRect();
    this.scene.mouse.set((event.clientX - rect.left) / rect.width * 2 - 1,
      -(event.clientY - rect.top) / rect.height * 2 + 1);
    this.scene.raycaster.setFromCamera(this.scene.mouse, this.scene.camera);
    const hit = this.scene.raycaster.intersectObjects(this.activeBatches, false)[0];
    if (!hit) {
      this.clearSelection();
      return;
    }
    const index = hit.faceIndex * 3;
    const pickRanges = hit.object.userData.pickRanges;
    const part = Array.isArray(pickRanges)
      ? (pickRanges.find(range => index >= range.start && index < range.end) || {}).part
      : hit.object.userData.parts.find(item =>
          index >= item.indexStart && index < item.indexStart + item.indexCount);
    if (part) this.select(part, false);
  }

  select(part, focus) {
    this.clearSelection();
    this.highlights = (part.members || [part]).map(member => {
      const group = this.groups.get(this.partGroups.get(member.id));
      const batch = group.getObjectByName(member.batch);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', batch.geometry.attributes.position);
      geometry.setAttribute('normal', batch.geometry.attributes.normal);
      const sourceIndex = batch.userData.baseIndex || batch.geometry.index;
      const indices = sourceIndex.array.subarray(member.indexStart, member.indexStart + member.indexCount);
      geometry.setIndex(new THREE.BufferAttribute(indices, 1));
      const material = batch.material.clone();
      material.emissive.setHex(0x00aabb);
      material.emissiveIntensity = 0.8;
      material.polygonOffset = true;
      material.polygonOffsetFactor = -2;
      const highlight = new THREE.Mesh(geometry, material);
      group.add(highlight);
      return highlight;
    });
    this.selected = part;
    this.structureInput.value = part.id;
    this.isolateButton.disabled = false;
    this.panel.displayStructure(part.id);
    this.applyVisibility();
    if (focus) this.fit(part.members || [part]);
  }

  clearSelection() {
    (this.highlights || []).forEach(highlight => {
      highlight.parent.remove(highlight);
      highlight.geometry.dispose();
      highlight.material.dispose();
    });
    this.highlights = [];
    this.selected = null;
    this.isolated = false;
    this.structureInput.value = '';
    this.isolateButton.disabled = true;
    if (this.hideSelectedButton) this.hideSelectedButton.disabled = true;
    this.panel.close();
    if (this.keys) this.applyVisibility();
  }

  fit(parts) {
    const box = new THREE.Box3();
    parts.forEach(part => {
      box.expandByPoint(new THREE.Vector3().fromArray(part.bounds[0]));
      box.expandByPoint(new THREE.Vector3().fromArray(part.bounds[1]));
    });
    if (box.isEmpty()) return;
    const useOverviewTransform = this.reference === 'female' && this.current === 'body';
    const scale = useOverviewTransform ? this.overviewScale : this.scale;
    const offset = useOverviewTransform ? this.overviewOffset : this.offset;
    box.min.multiplyScalar(scale).add(offset);
    box.max.multiplyScalar(scale).add(offset);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const camera = this.scene.camera;
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const distance = Math.max(size.y, size.x / camera.aspect) / (2 * Math.tan(fov / 2)) + size.z / 2;
    const direction = camera.position.clone().sub(this.scene.controls.target).normalize();
    if (!direction.lengthSq()) direction.set(0, 0, 1);
    this.scene.controls.target.copy(center);
    camera.position.copy(center).addScaledVector(direction, Math.max(distance * 1.3, 0.1));
    this.scene.controls.update();
  }

  setView(view) {
    const controls = this.scene.controls;
    const distance = this.scene.camera.position.distanceTo(controls.target);
    const direction = view === 'back' ? [0, 0, -1] : view === 'side' ? [1, 0, 0] : [0, 0, 1];
    this.scene.camera.position.copy(controls.target).addScaledVector(new THREE.Vector3(...direction), distance);
    controls.update();
  }

  resetView() {
    this.clearSelection();
    this.fit(this.parts);
    this.setView('front');
  }
}

window.BodyAtlas = BodyAtlas;
