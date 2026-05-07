// frontend/src/App.jsx

import { HashRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import MainLayout from "./components/Layout/MainLayout";
import DashBoard from "./components/pages/DashBoard";
import Resume from "./components/pages/Resume";
import Setting from "./components/pages/Setting";
import WatchPage from "./components/pages/WatchPage";

function App() {
  const [isElectron, setIsElectron] = useState(false);
  const [isElectronReady, setIsElectronReady] = useState(false); // ✅ ADD THIS
  const [pendingFile, setPendingFile] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [categories, setCategories] = useState([]);

  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      if (window.electronAPI?.isElectron) {
        const result = await window.electronAPI.getCategories();
        setCategories(result.data || result || []);
      }
    };

    if (isElectron) {
      loadCategories();
    }
  }, [isElectron]);

  // Check Electron and setup auto-detection
  useEffect(() => {
    const checkElectron = async () => {
      if (window.electronAPI?.isElectron) {
        setIsElectron(true);
        console.log("✅ Running in Electron Desktop App");

        // Test connection with retry
        let retries = 0;
        const maxRetries = 5;

        const testConnection = async () => {
          try {
            const response = await window.electronAPI.sendMessage(
              "test-connection",
              { test: "Hello from React!" },
            );
            console.log("IPC Response:", response);
            setIsElectronReady(true); // ✅ Mark as ready
            return true;
          } catch (error) {
            console.error("IPC test failed, retrying...", error);
            if (retries < maxRetries) {
              retries++;
              setTimeout(testConnection, 500);
            } else {
              console.error("IPC connection failed after retries");
              setIsElectronReady(true); // Still proceed
            }
          }
        };

        await testConnection();

        // ✅ Listen for auto-detected files (from queue)
        if (window.electronAPI.onFileDetected) {
          console.log("✅ Registering onFileDetected listener");
          window.electronAPI.onFileDetected((fileData) => {
            console.log("📄 Auto-detected file:", fileData);
            setPendingFile(fileData);
          });
        }

        // ✅ Listen for notification click
        if (window.electronAPI.onNotificationClicked) {
          window.electronAPI.onNotificationClicked((fileData) => {
            console.log(
              "🔔 Notification clicked, opening modal for:",
              fileData,
            );
            setPendingFile(fileData);
          });
        }
      } else {
        console.log("🌐 Running in Web Browser");
        setIsElectronReady(true); // Web mode is always ready
      }
    };

    checkElectron();

    return () => {
      if (window.electronAPI?.removeListeners) {
        window.electronAPI.removeListeners();
      }
    };
  }, []);

  // ✅ Show loading screen while Electron is initializing
  if (!isElectronReady && isElectron) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing application...</p>
        </div>
      </div>
    );
  }

  // Handle classification
  const handleClassify = async () => {
    if (!selectedCategoryId) {
      alert("Please select a category");
      return;
    }
    if (!pendingFile || !pendingFile.path) {
      alert("No file selected for organization");
      return;
    }

    try {
      const result = await window.electronAPI.organizeFile(
        pendingFile.path,
        parseInt(selectedCategoryId),
      );

      if (result.success) {
        alert(
          `✅ File organized to: ${result.category}/${result.year}/${result.month}`,
        );
        setPendingFile(null);
        setSelectedCategoryId("");
        window.dispatchEvent(new CustomEvent("resume-uploaded"));
      } else {
        alert(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Classification error:", error);
      alert("Failed to organize file");
    }
  };

  // const browserRouter = createBrowserRouter([
  //   {
  //     path: "/",
  //     element: <MainLayout isElectron={isElectron} />,
  //     children: [
  //       { path: "", element: <DashBoard isElectron={isElectron} /> },
  //       { path: "resume", element: <Resume isElectron={isElectron} /> },
  //       { path: "WatchPage", element: <WatchPage isElectron={isElectron} /> },
  //       { path: "setting", element: <Setting isElectron={isElectron} /> },
  //     ],
  //   },
  // ]);
  const router = (
    <HashRouter>
      <Routes>
        <Route path="/" element={<MainLayout isElectron={isElectron} />}>
          <Route index element={<DashBoard isElectron={isElectron} />} />
          <Route path="resume" element={<Resume isElectron={isElectron} />} />
          <Route
            path="WatchPage"
            element={<WatchPage isElectron={isElectron} />}
          />
          <Route path="setting" element={<Setting isElectron={isElectron} />} />
        </Route>
      </Routes>
    </HashRouter>
  );
  const modalContent = isElectron && pendingFile && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-lg font-bold mb-2">📄 New Resume Detected!</h3>
        <p className="mb-1">
          <strong>File:</strong> {pendingFile.name}
        </p>
        <p className="mb-4">
          <strong>Size:</strong> {(pendingFile.size / 1024).toFixed(2)} KB
        </p>

        <select
          className="w-full p-2 border border-gray-300 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={selectedCategoryId}
          onChange={(e) => setSelectedCategoryId(e.target.value)}
        >
          <option value="">Select Category</option>
          {categories.length > 0 ? (
            categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))
          ) : (
            <>
              <option value="1">Software Engineer</option>
              <option value="2">Data Scientist</option>
              <option value="3">Project Manager</option>
              <option value="4">DevOps Engineer</option>
              <option value="5">UI/UX Designer</option>
            </>
          )}
        </select>

        <div className="flex gap-3">
          <button
            className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors"
            onClick={handleClassify}
          >
            Classify & Move
          </button>
          <button
            className="flex-1 bg-gray-300 text-gray-800 py-2 rounded hover:bg-gray-400 transition-colors"
            onClick={() => setPendingFile(null)}
          >
            Ignore
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {router}

      {/* Global Classification Modal - Rendered in Portal */}
      {modalContent && createPortal(modalContent, document.body)}

      {isElectron && process.env.NODE_ENV === "development" && (
        <div className="fixed bottom-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs z-50">
          🖥️ Desktop Mode
        </div>
      )}
    </>
  );
}

export default App;
