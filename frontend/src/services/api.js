// frontend/src/services/api.js
// import axios from "axios";

// const API = axios.create({
//   baseURL: "http://localhost:8000/api",
// });

// // Resume Endpoints

// export const getAllResumes = () => API.get("/resumes");
// export const searchResume = (search) =>
//   API.get("/resumes/search", {
//     params: { q: search },
//   });
// export const deleteResume = (id) => API.delete(`/resumes/${id}`);

// //Categories End points

// export const getallCategories = () => API.get("/category");

// export default API;
// export const uploadResume = (data) => API.post("/resumes/upload", data);

// Works in both Electron Desktop and Web Browser
// import dotenv from "dotenv"
// dotenv.config();
import axios from "axios";

// const port = process.env.PORT;

// ENVIRONMENT DETECTION

const isElectron = () => {
  return window.electronAPI?.isElectron === true;
};

// BASE CONFIGURATION

const API_BASE_URL = `http://localhost:8000/api`;
const API = axios.create({
  baseURL: API_BASE_URL,
});

// RESUME API (Works in both Electron & Web)

// Get all resumes
// frontend/src/services/api.js

export const getAllResumes = async (params = {}) => {
  if (isElectron()) {
    console.log("🔵 ELECTRON MODE");
    const result = await window.electronAPI.getResumes(params);
    return { data: result };
  } else {
    console.log("🟢 WEB MODE - Making API call...");
    console.log("📡 URL:", `${API_BASE_URL}/resumes`);
    console.log("📦 Params:", params);
    
    try {
      const response = await API.get("/resumes", { params });
      console.log("✅ API Success:", response.data);
      return response;
    } catch (error) {
      console.error("❌ API Error:", error.message);
      console.error("❌ Error Details:", error.response?.data || error);
      console.error("❌ Full Error:", error);
      
      // Return fallback data so UI doesn't crash
      return {
        data: {
          success: false,
          message: error.message,
          data: []
        }
      };
    }
  }
};

// Search resumes by keyword
export const searchResume = async (search) => {
  if (isElectron()) {
    //  ELECTRON MODE
    const result = await window.electronAPI.searchResumes(search);
    return { data: result };
  } else {
    //  WEB MODE
    const response = await API.get("/resumes/search", {
      params: { q: search },
    });
    return response;
  }
};

// Delete resume by ID
export const deleteResume = async (id) => {
  if (isElectron()) {
    //  ELECTRON MODE
    const result = await window.electronAPI.deleteResume(id);
    return { data: result };
  } else {
    //  WEB MODE
    const response = await API.delete(`/resumes/${id}`);
    return response;
  }
};

// Upload resume (manual upload for web)
export const uploadResume = async (formData) => {
  // if (isElectron()) {
  //   //  ELECTRON MODE: Handle file upload via IPC
  //   try {
  //     const file = formData.get("resume");
  //     const category_id = formData.get("category_id");
  //     const notes = formData.get("notes");

  //     if (!file) {
  //       throw new Error("No file selected");
  //     }

  //     // Convert file to base64 using browser API
  //     const buffer = await file.arrayBuffer();
  //     const bytes = new Uint8Array(buffer);
  //     let binary = "";
  //     for (let i = 0; i < bytes.byteLength; i++) {
  //       binary += String.fromCharCode(bytes[i]);
  //     }
  //     const base64 = btoa(binary);

  //     const result = await window.electronAPI.uploadFileManual({
  //       filename: file.name,
  //       category_id: parseInt(category_id),
  //       notes: notes || "",
  //       fileData: base64,
  //     });

  //     return { data: result };
  //   } catch (error) {
  //     console.error("Electron upload error:", error);
  //     return {
  //       data: {
  //         success: false,
  //         message: error.message,
  //       },
  //     };
  //   }
  // } else {
  //  WEB MODE: HTTP upload using FormData
  const response = await API.post("/resumes/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response;
  // }
};

// Get resume by ID
export const getResumeById = async (id) => {
  if (isElectron()) {
    const result = await window.electronAPI.getResume(id);
    return { data: result };
  } else {
    const response = await API.get(`/resumes/${id}`);
    return response;
  }
};

// Update resume
export const updateResume = async (id, updateData) => {
  if (isElectron()) {
    const result = await window.electronAPI.updateResume(id, updateData);
    return { data: result };
  } else {
    const response = await API.put(`/resumes/${id}`, updateData);
    return response;
  }
};

// Get dashboard statistics
// export const getStats = async () => {
//   if (isElectron()) {
//     const result = await window.electronAPI.getStats();
//     return { data: result };
//   }
// } else {
//   const response = await API.get("/stats");
//   return response;
// }
// };

// ============================================
// CATEGORY API (Works in both Electron & Web)
// ============================================

// Get all categories
export const getallCategories = async () => {
  if (isElectron()) {
    //  ELECTRON MODE
    const result = await window.electronAPI.getCategories();
    return { data: result };
  } else {
    //  WEB MODE
    const response = await API.get("/category");
    return response;
  }
};

// Get category by ID
export const getCategoryById = async (id) => {
  if (isElectron()) {
    const result = await window.electronAPI.getCategory(id);
    return { data: result };
  } else {
    const response = await API.get(`/categories/${id}`);
    return response;
  }
};

// Create new category
export const createCategory = async (name) => {
  if (isElectron()) {
    const result = await window.electronAPI.createCategory(name);
    return { data: result };
  } else {
    const response = await API.post("/category", { name });
    return response;
  }
};

// Update category
// export const updateCategory = async (id, name) => {
//   if (isElectron()) {
//     const result = await window.electronAPI.updateCategory(id, name);
//     return { data: result };
//   } else {
//     const response = await API.put(`/categories/${id}`, { name });
//     return response;
//   }
// };

// Delete category
export const deleteCategory = async (id) => {
  if (isElectron()) {
    const result = await window.electronAPI.deleteCategory(id);
    return { data: result };
  } else {
    const response = await API.delete(`/category/${id}`);
    return response;
  }
};

// FILE WATCHER API (Electron only)

// Get watched folder (Electron only)
export const getWatchedFolder = async () => {
  if (isElectron()) {
    return await window.electronAPI.getWatchedFolder();
  }
  return null;
};

// Change watched folder (Electron only)
export const changeWatchedFolder = async () => {
  if (isElectron()) {
    return await window.electronAPI.changeWatchedFolder();
  }
  return null;
};

// Organize file (Electron only)
export const organizeFile = async (filePath, category) => {
  if (isElectron()) {
    return await window.electronAPI.organizeFile(filePath, category);
  }
  return null;
};

// Listen for file detection (Electron only)
export const onFileDetected = (callback) => {
  if (isElectron()) {
    window.electronAPI.onFileDetected(callback);
  }
};
export const getPendingFiles = async () => {
  if (isElectron()) {
    return await window.electronAPI.getPendingFiles();
  }
  return [];
};

// Clear queue
export const clearQueue = async () => {
  if (isElectron()) {
    return await window.electronAPI.clearQueue();
  }
};

// Listen for queue updates
export const onQueueUpdate = (callback) => {
  if (isElectron()) {
    window.electronAPI.onQueueUpdate(callback);
  }
};

// UTILITIES

// Check if running in Electron
export const isElectronMode = () => isElectron();

// Default export
export default API;
