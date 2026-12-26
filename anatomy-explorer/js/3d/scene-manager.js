/**
 * SceneManager - Manages Three.js scene, camera, and rendering
 * Handles 3D model loading, interaction, and animation
 */

class SceneManager {
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);
    if (!this.container) throw new Error('Container not found: ' + containerSelector);

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.selectedObject = null;
    this.highlightedObjects = [];
    this.models = new Map();
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.isInitialized = false;

    this.selectionCallbacks = [];
    this.deselectionCallbacks = [];
  }

  async initialize() {
    if (this.isInitialized) return;

    // Set up scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a); // Dark blue background
    this.scene.fog = new THREE.Fog(0x0f172a, 50, 100);

    // Set up camera
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(
      75,
      width / height,
      0.1,
      1000
    );
    this.camera.position.set(0, 0, 25);

    // Set up renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Add lights
    this._setupLights();

    // Set up controls (simple orbit controls)
    this._setupControls();

    // Set up interaction
    this._setupInteraction();

    // Handle window resize
    window.addEventListener('resize', () => this._onWindowResize());

    // Start animation loop
    this._animate();

    this.isInitialized = true;
  }

  _setupLights() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    // Directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 15, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.left = -50;
    directionalLight.shadow.camera.right = 50;
    directionalLight.shadow.camera.top = 50;
    directionalLight.shadow.camera.bottom = -50;
    this.scene.add(directionalLight);

    // Point light for accent
    const pointLight = new THREE.PointLight(0x00d2ff, 0.3);
    pointLight.position.set(-10, 10, 10);
    this.scene.add(pointLight);
  }

  _setupControls() {
    // Simple trackball controls - rotate, zoom, pan
    this.container.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomSpeed = 1 + (e.deltaY > 0 ? 0.1 : -0.1);
      this.camera.position.multiplyScalar(zoomSpeed);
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
      const phi = Math.acos(this.camera.position.z / radius) + deltaY * 0.01;

      this.camera.position.x = radius * Math.sin(phi) * Math.cos(theta);
      this.camera.position.y = radius * Math.sin(phi) * Math.sin(theta);
      this.camera.position.z = radius * Math.cos(phi);
      this.camera.lookAt(0, 0, 0);

      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    this.container.addEventListener('mouseup', () => {
      isDragging = false;
    });
  }

  _setupInteraction() {
    this.container.addEventListener('click', (event) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);

      // Get all selectable objects
      const selectableObjects = Array.from(this.models.values()).flat();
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
    const highlightMaterial = new THREE.MeshStandardMaterial({
      emissive: 0x00d2ff,
      emissiveIntensity: 0.5
    });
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
          obj.material = obj.userData.originalMaterial;
        }
      });
      this.highlightedObjects = [];

      this.deselectionCallbacks.forEach(cb => cb());
      this.selectedObject = null;
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    this.renderer.render(this.scene, this.camera);
  }

  _onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  /**
   * Load a 3D model (GLTF/GLB format)
   */
  async loadModel(modelPath, structureData) {
    try {
      const loader = new THREE.GLTFLoader();
      
      return new Promise((resolve, reject) => {
        loader.load(
          modelPath,
          (gltf) => {
            const model = gltf.scene;
            
            // Tag all meshes with structure data
            model.traverse((node) => {
              if (node.isMesh) {
                node.userData.structureId = structureData.id;
                node.userData.structureName = structureData.name;
                
                // Enable shadows
                node.castShadow = true;
                node.receiveShadow = true;
              }
            });

            this.scene.add(model);
            this.models.set(structureData.id, model);

            resolve(model);
          },
          (progress) => {
            console.log(`Loading ${structureData.id}: ${(progress.loaded / progress.total * 100).toFixed(2)}%`);
          },
          (error) => {
            console.error(`Failed to load model: ${modelPath}`, error);
            reject(error);
          }
        );
      });
    } catch (error) {
      console.error('Model loading error:', error);
      throw error;
    }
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
    this.camera.position.set(0, 0, 25);
    this.camera.lookAt(0, 0, 0);
  }

  /**
   * Fit camera to view all objects
   */
  fitCameraToView() {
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
