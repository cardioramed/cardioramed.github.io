/**
 * SceneManager - Manages Three.js scene, camera, and rendering with theme support
 * Handles 3D model loading, interaction, animation, and dynamic theme switching
 */

class SceneManager {
  constructor(containerSelector) {
    this.container = typeof containerSelector === 'string'
      ? document.querySelector(containerSelector)
      : containerSelector;
    if (!this.container) throw new Error('Container not found: ' + containerSelector);

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.selectedObject = null;
    this.highlightedObjects = [];
    this.models = new Map();
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.isInitialized = false;
    this.needsRender = true;
    this.isDarkMode = false;
    this.lights = {}; // Store light references for theme switching

    this.selectionCallbacks = [];
    this.deselectionCallbacks = [];
    this.themeChangeCallbacks = [];
  }

  async initialize() {
    if (this.isInitialized) return;

    try {
      // The viewer can start inside a hidden tab (0x0). Wait for real layout instead of failing.
      await this._waitForLayout();

      // Clear any existing canvas or renderer
      const existingCanvas = this.container.querySelector('canvas');
      if (existingCanvas) {
        existingCanvas.remove();
      }

      // Detect current theme from parent window or document
      this._detectTheme();

      // Set up scene
      this.scene = new THREE.Scene();
      this._applyThemeToScene();

      // Set up camera
      const width = this.container.clientWidth;
      const height = this.container.clientHeight;
      
      console.log(`Creating camera with dimensions: ${width}x${height}`);
      
      this.camera = new THREE.PerspectiveCamera(
        42,
        width / height,
        0.1,
        1000
      );
      this.camera.position.set(0, 0, 25);

      // Set up renderer. Some iPad/iPhone GPUs reject the high-performance
      // antialiased context; retry with conservative WebGL settings before failing.
      try {
        this.renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
      } catch (primaryError) {
        console.warn('HumanX: high-performance WebGL context unavailable; retrying with compatible settings.', primaryError);
        try {
          this.renderer = new THREE.WebGLRenderer({
            antialias: false,
            alpha: true,
            powerPreference: 'default'
          });
        } catch (fallbackError) {
          const detail = fallbackError && fallbackError.message
            ? fallbackError.message
            : (primaryError && primaryError.message ? primaryError.message : 'WebGL is unavailable.');
          throw new Error(`3D graphics could not start on this device: ${detail}`);
        }
      }
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.renderer.outputEncoding = THREE.sRGBEncoding; // Three.js r128 API
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;
      this.container.appendChild(this.renderer.domElement);

      this.renderer.domElement.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        this.isInitialized = false;
        this.container.dispatchEvent(new CustomEvent('humanx-scene-error', {
          detail: 'The 3D graphics context was lost.'
        }));
      });
      
      console.log('WebGL renderer created successfully');

      // Add lights
      this._setupLights();

      // Set up controls (simple orbit controls)
      this._setupOrbitControls();

      // Set up interaction
      this._setupInteraction();

      // Track container size changes (window resize, orientation change, panel show/hide)
      this._resizeObserver = new ResizeObserver(() => this._onWindowResize());
      this._resizeObserver.observe(this.container);

      // Monitor theme changes from parent window
      this._monitorThemeChanges();

      // Start animation loop
      this._animate();

      this.isInitialized = true;
      console.log('✓ SceneManager initialization complete');
    } catch (error) {
      console.error('SceneManager initialization failed:', error);
      throw error;
    }
  }

  _waitForLayout() {
    if (this.container.clientWidth && this.container.clientHeight) return Promise.resolve();
    return new Promise(resolve => {
      const observer = new ResizeObserver(() => {
        if (this.container.clientWidth && this.container.clientHeight) {
          observer.disconnect();
          resolve();
        }
      });
      observer.observe(this.container);
    });
  }

  _detectTheme() {
    // Check localStorage first
    const stored = localStorage.getItem('cm_theme');
    if (stored) {
      this.isDarkMode = stored === 'dark';
      return;
    }

    // Check parent window's theme
    try {
      if (window.parent && window.parent !== window) {
        const parentHtml = window.parent.document.documentElement;
        this.isDarkMode = parentHtml.classList.contains('dark');
      }
    } catch (e) {
      // Cross-origin, ignore
    }

    // Check local document
    const html = document.documentElement;
    this.isDarkMode = html.classList.contains('dark');

    // Check system preference
    if (!stored && !this.isDarkMode) {
      this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  }

  _monitorThemeChanges() {
    // Monitor localStorage changes
    window.addEventListener('storage', (e) => {
      if (e.key === 'cm_theme') {
        const newDarkMode = e.newValue === 'dark';
        if (newDarkMode !== this.isDarkMode) {
          this.isDarkMode = newDarkMode;
          this._applyThemeToScene();
          this.themeChangeCallbacks.forEach(cb => cb(this.isDarkMode));
        }
      }
    });

    // Monitor document class changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const isDark = document.documentElement.classList.contains('dark');
          if (isDark !== this.isDarkMode) {
            this.isDarkMode = isDark;
            this._applyThemeToScene();
            this.themeChangeCallbacks.forEach(cb => cb(this.isDarkMode));
          }
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
  }

  _applyThemeToScene() {
    if (!this.scene) return;
    this.invalidate();

    const dark = this.isDarkMode;
    const background = dark ? 0x0f172a : 0xf8fafc;
    this.scene.background = new THREE.Color(background);
    this.scene.fog = new THREE.Fog(background, 50, 100);

    if (this.lights.ambient) this.lights.ambient.intensity = dark ? 0.48 : 0.62;
    if (this.lights.hemisphere) {
      this.lights.hemisphere.intensity = dark ? 0.72 : 0.88;
      this.lights.hemisphere.color.setHex(dark ? 0xc9ddff : 0xe8f2ff);
      this.lights.hemisphere.groundColor.setHex(dark ? 0x263449 : 0x8a776d);
    }
    if (this.lights.directional) this.lights.directional.intensity = dark ? 1.05 : 1.22;
    if (this.lights.fill) {
      this.lights.fill.intensity = dark ? 0.42 : 0.5;
      this.lights.fill.color.setHex(dark ? 0x8acfff : 0xb8d9ff);
    }
    if (this.lights.point) {
      this.lights.point.intensity = dark ? 0.22 : 0.16;
      this.lights.point.color.setHex(dark ? 0x00bfe8 : 0x268bd2);
    }
  }
  _setupLights() {
    // A soft studio-style rig improves anatomical form without changing source geometry.
    this.scene.children.filter(child => child.isLight).forEach(light => {
      this.scene.remove(light);
    });

    const dark = this.isDarkMode;
    const ambient = new THREE.AmbientLight(0xffffff, dark ? 0.48 : 0.62);
    this.scene.add(ambient);
    this.lights.ambient = ambient;

    const hemisphere = new THREE.HemisphereLight(
      dark ? 0xc9ddff : 0xe8f2ff,
      dark ? 0x263449 : 0x8a776d,
      dark ? 0.72 : 0.88
    );
    this.scene.add(hemisphere);
    this.lights.hemisphere = hemisphere;

    const key = new THREE.DirectionalLight(0xffffff, dark ? 1.05 : 1.22);
    key.position.set(-7, 11, 9);
    key.castShadow = true;
    key.shadow.mapSize.width = 2048;
    key.shadow.mapSize.height = 2048;
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 9;
    key.shadow.camera.bottom = -9;
    key.shadow.bias = -0.0002;
    this.scene.add(key);
    this.lights.directional = key;

    const fill = new THREE.DirectionalLight(dark ? 0x8acfff : 0xb8d9ff, dark ? 0.42 : 0.5);
    fill.position.set(8, 3, -7);
    this.scene.add(fill);
    this.lights.fill = fill;

    const accent = new THREE.PointLight(dark ? 0x00bfe8 : 0x268bd2, dark ? 0.22 : 0.16);
    accent.position.set(-8, 5, 7);
    this.scene.add(accent);
    this.lights.point = accent;

    this.invalidate();
  }
  _setupOrbitControls() {
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.addEventListener('change', () => this.invalidate());
    this.controls.enableDamping = true;
    this.controls.minDistance = 0.05;
    this.controls.maxDistance = 40;
    this.controls.screenSpacePanning = true;
  }

  _setupControls() {
    // Simple trackball controls - rotate, zoom, pan
    this.container.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomSpeed = 1 + (e.deltaY > 0 ? 0.1 : -0.1);
      this.camera.position.multiplyScalar(Math.max(0.5, Math.min(5, zoomSpeed)));
    }, { passive: false });

    // Mouse drag for rotation
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    this.container.addEventListener('mousedown', (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    this.container.addEventListener('mousemove', (e) => {
      if (!isDragging) return;

      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      // Rotate around scene center
      const radius = this.camera.position.length();
      const theta = Math.atan2(this.camera.position.y, this.camera.position.x) + deltaX * 0.01;
      const phi = Math.acos(this.camera.position.z / Math.max(radius, 0.1)) + deltaY * 0.01;

      this.camera.position.x = radius * Math.sin(phi) * Math.cos(theta);
      this.camera.position.y = radius * Math.sin(phi) * Math.sin(theta);
      this.camera.position.z = radius * Math.cos(phi);
      this.camera.lookAt(0, 0, 0);

      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    this.container.addEventListener('mouseup', () => {
      isDragging = false;
    });

    // Touch controls for mobile
    this.container.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    });

    this.container.addEventListener('touchmove', (e) => {
      if (!isDragging || e.touches.length !== 1) return;

      const deltaX = e.touches[0].clientX - previousMousePosition.x;
      const deltaY = e.touches[0].clientY - previousMousePosition.y;

      const radius = this.camera.position.length();
      const theta = Math.atan2(this.camera.position.y, this.camera.position.x) + deltaX * 0.01;
      const phi = Math.acos(this.camera.position.z / Math.max(radius, 0.1)) + deltaY * 0.01;

      this.camera.position.x = radius * Math.sin(phi) * Math.cos(theta);
      this.camera.position.y = radius * Math.sin(phi) * Math.sin(theta);
      this.camera.position.z = radius * Math.cos(phi);
      this.camera.lookAt(0, 0, 0);

      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });

    this.container.addEventListener('touchend', () => {
      isDragging = false;
    });

    // Pinch zoom for mobile
    this.container.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) {
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        const distance = Math.hypot(
          touch1.clientX - touch2.clientX,
          touch1.clientY - touch2.clientY
        );

        if (!this.lastTouchDistance) {
          this.lastTouchDistance = distance;
          return;
        }

        const ratio = distance / this.lastTouchDistance;
        const zoomSpeed = ratio > 1 ? 0.9 : 1.1;
        this.camera.position.multiplyScalar(Math.max(0.5, Math.min(5, zoomSpeed)));

        this.lastTouchDistance = distance;
      }
    }, { passive: false });

    this.container.addEventListener('touchend', () => {
      this.lastTouchDistance = null;
      isDragging = false;
    });
  }

  _setupInteraction() {
    // A drag rotates the model; releasing it should not also select a structure.
    let pressPoint = null;
    let touchTap = null;
    let lastTouchTap = 0;
    this.container.addEventListener('mousedown', (e) => {
      pressPoint = { x: e.clientX, y: e.clientY };
    });
    this.container.addEventListener('touchstart', (e) => {
      pressPoint = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      touchTap = e.touches.length === 1 && e.target === this.renderer.domElement
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    }, { passive: true });
    this.container.addEventListener('touchmove', (e) => {
      if (!touchTap) return;
      if (e.touches.length !== 1 ||
          Math.hypot(e.touches[0].clientX - touchTap.x, e.touches[0].clientY - touchTap.y) > 10) {
        touchTap = null;
      }
    }, { passive: true });
    this.container.addEventListener('touchend', (e) => {
      if (touchTap && e.changedTouches.length === 1 && this.atlas) {
        const touch = e.changedTouches[0];
        if (Math.hypot(touch.clientX - touchTap.x, touch.clientY - touchTap.y) <= 10) {
          this.atlas.pick({ target: this.renderer.domElement, clientX: touch.clientX, clientY: touch.clientY });
          lastTouchTap = Date.now();
        }
      }
      touchTap = null;
    }, { passive: true });
    this.container.addEventListener('touchcancel', () => { touchTap = null; }, { passive: true });

    this.container.addEventListener('click', (event) => {
      if (Date.now() - lastTouchTap < 700) return;
      if (pressPoint && Math.hypot(event.clientX - pressPoint.x, event.clientY - pressPoint.y) > 6) return;
      if (this.atlas) {
        this.atlas.pick(event);
        return;
      }

      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);

      // Get all selectable objects
      const selectableObjects = Array.from(this.models.values()).filter(object => object.visible);
      const intersects = this.raycaster.intersectObjects(selectableObjects, true);

      if (intersects.length > 0) {
        const object = intersects[0].object;
        this._selectObject(object);
      } else {
        this._deselectObject();
      }
    });
  }

  _selectObject(object) {
    this._deselectObject();

    this.selectedObject = object;

    // Add highlight
    const originalMaterial = object.material;
    const highlightMaterial = originalMaterial.clone();
    highlightMaterial.emissive.setHex(0x00aabb);
    highlightMaterial.emissiveIntensity = 0.65;
    object.userData.originalMaterial = originalMaterial;
    object.material = highlightMaterial;
    this.highlightedObjects.push(object);

    // Get structure ID from object
    const structureId = object.userData.structureId;
    if (structureId) {
      this.selectionCallbacks.forEach(cb => cb(structureId, object));
    }
  }

  _deselectObject() {
    if (this.selectedObject) {
      this.highlightedObjects.forEach(obj => {
        if (obj.userData.originalMaterial) {
          obj.material.dispose();
          obj.material = obj.userData.originalMaterial;
          delete obj.userData.originalMaterial;
        }
      });
      this.highlightedObjects = [];

      this.deselectionCallbacks.forEach(cb => cb());
      this.selectedObject = null;
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    if (this.controls) this.controls.update();
    if (this.needsRender) {
      this.needsRender = false;
      this.renderer.render(this.scene, this.camera);
    }
  }

  invalidate() {
    this.needsRender = true;
  }

  _onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.invalidate();
  }

  /**
   * Register theme change callback
   */
  onThemeChange(callback) {
    this.themeChangeCallbacks.push(callback);
  }

  /**
   * Load a GLB whose meshes are named by structure ID (see tools/build-cardiac-model.py).
   * Each named mesh becomes one selectable structure, scaled to fit the view.
   */
  loadStructureModel(url, { onProgress } = {}) {
    return new Promise((resolve, reject) => {
      new THREE.GLTFLoader().load(
        url,
        (gltf) => {
          const root = gltf.scene;
          root.updateMatrixWorld(true);

          const box = new THREE.Box3().setFromObject(root);
          if (box.isEmpty()) {
            reject(new Error(`Model contains no geometry: ${url}`));
            return;
          }
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          const scale = 4 / Math.max(size.x, size.y, size.z);
          root.scale.setScalar(scale);
          root.position.copy(center).multiplyScalar(-scale);
          root.updateMatrixWorld(true);

          let count = 0;
          root.traverse((node) => {
            if (!node.isMesh || !node.name.startsWith('structure_')) return;
            node.userData.structureId = node.name;
            node.castShadow = false;
            node.receiveShadow = false;
            this.models.set(node.name, node);
            count++;
          });

          this.scene.add(root);
          this.modelRoot = root;
          console.log(`✓ Loaded ${count} selectable structures`);
          resolve(count);
        },
        (event) => {
          if (onProgress && event.total) onProgress(event.loaded / event.total);
        },
        (error) => {
          const detail = error && error.message ? ` ${error.message}` : ' Check your connection.';
          reject(new Error(`Could not download the 3D model (${url}).${detail}`));
        }
      );
    });
  }

  /**
   * Register selection callback
   */
  onSelection(callback) {
    this.selectionCallbacks.push(callback);
  }

  /**
   * Register deselection callback
   */
  onDeselection(callback) {
    this.deselectionCallbacks.push(callback);
  }

  /**
   * Reset camera to default view
   */
  resetCamera() {
    this.camera.position.set(0, 0, this.defaultCameraZ || 25);
    this.camera.lookAt(0, 0, 0);
  }


  /**
   * Fit camera to view all objects
   */
  fitCameraToView() {
    this.scene.updateMatrixWorld(true);
    const box = new THREE.Box3();
    
    this.models.forEach(model => {
      box.expandByObject(model);
    });

    if (box.isEmpty()) {
      this.resetCamera();
      return;
    }

    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = this.camera.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));

    cameraZ *= 1.5; // Add padding

    this.defaultCameraZ = cameraZ;
    this.camera.position.z = cameraZ;
    this.camera.lookAt(0, 0, 0);
  }

  /**
   * Dispose of resources
   */
  dispose() {
    if (this.renderer) {
      this.renderer.dispose();
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

window.SceneManager = SceneManager;
