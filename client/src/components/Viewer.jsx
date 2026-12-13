import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { saveViewerSettings, uploadModel } from "../services/api";

const DEFAULT_MODEL_URL =
  "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb";

function Viewer({ initialSettings }) {
  const mountRef = useRef(null);
  const fileInputRef = useRef(null);
  const loadModelRef = useRef(null);
  const modelRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [uploadProgress, setUploadProgress] = useState(0);
  const [notification, setNotification] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [modelInfo, setModelInfo] = useState({
    name: initialSettings?.modelName || "Damaged Helmet",
    format: "GLB",
    size: "Sample Model",
  });

  const [modelName, setModelName] = useState(
    initialSettings?.modelName || "Damaged Helmet",
  );

  const [backgroundColor, setBackgroundColor] = useState(
    initialSettings?.backgroundColor || "#20242d",
  );

  const [wireframe, setWireframe] = useState(
    initialSettings?.wireframe ?? false,
  );

  const sceneRef = useRef(null);
  const wireframeRef = useRef(initialSettings?.wireframe ?? false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    scene.background = new THREE.Color(
      initialSettings?.backgroundColor || "#20242d",
    );

    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000,
    );

    camera.position.set(0, 0, 5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
    });

    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    const controls = new OrbitControls(camera, renderer.domElement);

    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    const loader = new GLTFLoader();

    const disposeModel = (model) => {
      model.traverse((child) => {
        if (child.isMesh) {
          child.geometry.dispose();

          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material];

          materials.forEach((material) => {
            Object.values(material).forEach((value) => {
              if (value && value.isTexture) {
                value.dispose();
              }
            });

            material.dispose();
          });
        }
      });
    };

    const loadModel = (url, name) => {
      setLoading(true);
      setError("");

      loader.load(
        url,
        (gltf) => {
          if (modelRef.current) {
            scene.remove(modelRef.current);
            disposeModel(modelRef.current);
          }

          const model = gltf.scene;

          const box = new THREE.Box3().setFromObject(model);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());

          model.position.sub(center);

          model.traverse((child) => {
            if (child.isMesh) {
              const materials = Array.isArray(child.material)
                ? child.material
                : [child.material];

              materials.forEach((material) => {
                material.wireframe = wireframeRef.current;
              });
            }
          });

          scene.add(model);
          modelRef.current = model;

          const maxDimension = Math.max(size.x, size.y, size.z);

          const distance =
            maxDimension /
            (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));

          camera.position.set(0, 0, distance * 1.8);

          camera.near = Math.max(distance / 100, 0.01);
          camera.far = Math.max(distance * 100, 1000);

          camera.updateProjectionMatrix();

          controls.target.set(0, 0, 0);
          controls.update();

          setModelName(name);
          setLoading(false);
        },
        undefined,
        (err) => {
          console.error("Model loading error:", err);
          setError("Unable to load model. Check your GLB file.");
          setLoading(false);
        },
      );
    };

    loadModelRef.current = loadModel;

    const savedModelUrl = initialSettings?.modelUrl || DEFAULT_MODEL_URL;

    const savedModelName = initialSettings?.modelName || "Damaged Helmet";

    loadModel(savedModelUrl, savedModelName);

    const handleResize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
    };

    window.addEventListener("resize", handleResize);

    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);

      controls.dispose();

      if (modelRef.current) {
        scene.remove(modelRef.current);
        disposeModel(modelRef.current);
        modelRef.current = null;
      }

      loadModelRef.current = null;
      sceneRef.current = null;

      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Save wireframe setting to MongoDB
  const handleWireframeToggle = async () => {
    const newValue = !wireframe;

    setWireframe(newValue);
    wireframeRef.current = newValue;

    if (modelRef.current) {
      modelRef.current.traverse((child) => {
        if (child.isMesh) {
          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material];

          materials.forEach((material) => {
            material.wireframe = newValue;
          });
        }
      });
    }

    try {
      await saveViewerSettings({ wireframe: newValue });
    } catch (err) {
      console.error("Failed to save wireframe setting:", err);
      setError("Could not save wireframe setting to database.");
    }
  };

  // Upload GLB file to backend

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".glb")) {
      setNotification({
        type: "error",
        message: "Please select a valid GLB file.",
      });
      event.target.value = "";
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setNotification({
        type: "error",
        message: "File size must be under 50 MB.",
      });
      event.target.value = "";
      return;
    }

    setUploading(true);
    setLoading(true);
    setUploadProgress(0);
    setError("");
    setNotification(null);

    try {
      const response = await uploadModel(file, setUploadProgress);

      if (!response.success) {
        throw new Error(response.message || "Upload failed.");
      }

      const uploadedModel = response.model;
      setModelInfo({
        name: uploadedModel.originalName,
        format: "GLB",
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      });

      await saveViewerSettings({
        modelUrl: uploadedModel.url,
        modelName: uploadedModel.originalName,
      });

      loadModelRef.current?.(uploadedModel.url, uploadedModel.originalName);

      setNotification({
        type: "success",
        message: "3D model uploaded successfully!",
      });
    } catch (err) {
      console.error("Upload error:", err);

      setNotification({
        type: "error",
        message:
          err.response?.data?.message ||
          err.message ||
          "Failed to upload model.",
      });

      setLoading(false);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // Save background color to MongoDB
  const handleBackgroundChange = async (event) => {
    const color = event.target.value;

    setBackgroundColor(color);

    if (sceneRef.current) {
      sceneRef.current.background.set(color);
    }

    try {
      await saveViewerSettings({ backgroundColor: color });
    } catch (err) {
      console.error("Failed to save background color:", err);
      setError("Could not save background color to database.");
    }
  };

  return (
    <div className="viewer-wrapper">
      {uploading && (
        <div className="upload-progress">
          <div className="progress-info">
            <span>Uploading 3D model...</span>
            <span>{uploadProgress}%</span>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {notification && (
        <div className={`notification ${notification.type}`} role="status">
          {notification.type === "success" ? "✓ " : "⚠ "}
          {notification.message}
        </div>
      )}
      <div className="model-info-panel">
        <div>
          <span className="info-label">MODEL NAME</span>
          <strong>{modelInfo.name}</strong>
        </div>

        <div>
          <span className="info-label">FORMAT</span>
          <strong>{modelInfo.format}</strong>
        </div>

        <div>
          <span className="info-label">FILE SIZE</span>
          <strong>{modelInfo.size}</strong>
        </div>

        <div>
          <span className="info-label">WIREFRAME</span>
          <strong>{wireframe ? "Enabled" : "Disabled"}</strong>
        </div>
      </div>
      <div className="upload-toolbar">
        <button
          className="upload-button"
          onClick={() => fileInputRef.current?.click()}
          disabled={loading || uploading}
        >
          + Upload 3D Model
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".glb,model/gltf-binary"
          hidden
          onChange={handleFileChange}
        />

        <span className="model-name">{modelName}</span>

        <label className="color-control">
          Background
          <input
            type="color"
            value={backgroundColor}
            onChange={handleBackgroundChange}
          />
        </label>

        <button
          className={`wireframe-button ${wireframe ? "active" : ""}`}
          onClick={handleWireframeToggle}
          disabled={loading}
        >
          {wireframe ? "Disable Wireframe" : "Enable Wireframe"}
        </button>
      </div>

      {loading && <div className="viewer-message">Loading 3D Model...</div>}

      {error && <div className="viewer-message error">{error}</div>}

      <div ref={mountRef} className="viewer-container" />
    </div>
  );
}

export default Viewer;
