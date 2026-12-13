import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Fetch saved viewer settings
export const getViewerSettings = async () => {
  const response = await API.get("/settings");
  return response.data;
};

// Save viewer settings
export const saveViewerSettings = async (settings) => {
  const response = await API.post("/settings", settings, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  return response.data;
};

// Upload GLB model

export const uploadModel = async (file, onProgress) => {
  const formData = new FormData();

  formData.append("model", file);

  const response = await API.post("/models/upload", formData, {
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total) {
        const percentage = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        );

        onProgress?.(percentage);
      }
    },
  });

  return response.data;
};

export default API;
