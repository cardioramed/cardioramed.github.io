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
    this.isDarkMode = false;
    this.lights = {}; // Store light references for theme switching

    this.selectionCallbacks = [];
    this.deselectionCallbacks = [];
    this.themeChangeCallbacks = [];
  }

  async initialize() {
    if (this.isInitialized) return;

    try {
      // Ensure container has dimensions
      if (!this.container.clientWidth || !this.container.clientHeight) {
        // Container might not be visible or rendered yet
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      if (!this.container.clientWidth || !this.container.clientHeight) {
        throw new Error(`Container has invalid dimensions: ${this.container.clientWidth}x${this.container.clientHeight}`);
      }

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
        75,
        width / height,
        0.1,
        1000
      );
      this.camera.position.set(0, 0, 25);

      // Set up renderer
      this.renderer = new THREE.WebGLRenderer({ 
        antialias: true, 
        alpha: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(window.devicePixelRatio);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowShadowMap;
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.container.appendChild(this.renderer.domElement);
      
      console.log('WebGL renderer created successfully');

      // Add lights
      this._setupLights();

      // Set up controls (simple orbit controls)
      this._setupControls();

      // Set up interaction
      this._setupInteraction();

      // Handle window resize
      window.addEventListener('resize', () => this._onWindowResize());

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

    if (this.isDarkMode) {
      // Dark mode theme
      this.scene.background = new THREE.Color(0x0f172a);
      this.scene.fog = new THREE.Fog(0x0f172a, 50, 100);
    } else {
      // Light mode theme
      this.scene.background = new THREE.Color(0xf8fafc);
      this.scene.fog = new THREE.Fog(0xf8fafc, 50, 100);
    }

    // Update lights if they exist
    if (this.lights.ambient) {
      this.lights.ambient.intensity = this.isDarkMode ? 0.6 : 0.5;
      this.lights.ambient.color.setHex(this.isDarkMode ? 0xffffff : 0xffffff);
    }

    if (this.lights.directional) {
      this.lights.directional.intensity = this.isDarkMode ? 0.8 : 0.7;
      this.lights.directional.color.setHex(this.isDarkMode ? 0xffffff : 0xffffff);
    }

    if (this.lights.point) {
      this.lights.point.intensity = this.isDarkMode ? 0.3 : 0.2;
      this.lights.point.color.setHex(this.isDarkMode ? 0x00d2ff : 0x0084d2);
    }
  }

  _setupLights() {
    // Remove any existing lights
    this.scene.children.filter(c => c.isLight).forEach(light => {
      this.scene.remove(light);
    });

    if (this.isDarkMode) {
      // Dark mode lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      this.scene.add(ambientLight);
      this.lights.ambient = ambientLight;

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
      this.lights.directional = directionalLight;

      const pointLight = new THREE.PointLight(0x00d2ff, 0.3);
      pointLight.position.set(-10, 10, 10);
      this.scene.add(pointLight);
      this.lights.point = pointLight;
    } else {
      // Light mode lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
      this.scene.add(ambientLight);
      this.lights.ambient = ambientLight;

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.7);
      directionalLight.position.set(10, 15, 10);
      directionalLight.castShadow = true;
      directionalLight.shadow.mapSize.width = 2048;
      directionalLight.shadow.mapSize.height = 2048;
      directionalLight.shadow.camera.left = -50;
      directionalLight.shadow.camera.right = 50;
      directionalLight.shadow.camera.top = 50;
      directionalLight.shadow.camera.bottom = -50;
      this.scene.add(directionalLight);
      this.lights.directional = directionalLight;

      const pointLight = new THREE.PointLight(0x0084d2, 0.2);
      pointLight.position.set(-10, 10, 10);
      this.scene.add(pointLight);
      this.lights.point = pointLight;
    }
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
   * Register theme change callback
   */
  onThemeChange(callback) {
    this.themeChangeCallbacks.push(callback);
  }

  /**
   * Load a 3D model (GLTF/GLB format) with error handling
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

            console.log(`✓ Loaded model: ${structureData.name}`);
            resolve(model);
          },
          (progress) => {
            const percent = (progress.loaded / progress.total * 100).toFixed(0);
            console.log(`Loading ${structureData.id}: ${percent}%`);
          },
          (error) => {
            const errorMsg = `Failed to load model: ${modelPath} - ${error.message || error}`;
            console.error(errorMsg);
            reject(new Error(errorMsg));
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
