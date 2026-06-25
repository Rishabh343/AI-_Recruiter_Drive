// frontend/src/components/Watch/WatchPage.jsx
import React, { useState, useEffect } from "react";
import { FaClock, FaFolderOpen } from "react-icons/fa";

const WatchPage = () => {
  const [watchedFolder, setWatchedFolder] = useState("");
  const [pendingFiles, setPendingFiles] = useState([]);
  const [isWatcherActive, setIsWatcherActive] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [categories, setCategories] = useState([]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadWatchedFolder();
    loadCategories();
    loadPendingFiles();

    if (window.electronAPI) {
      // Listen for queue updates
      if (window.electronAPI.onQueueUpdate) {
        window.electronAPI.onQueueUpdate((data) => {
          console.log("Queue updated:", data);
          setPendingFiles(data.pendingFiles || []);
        });
      }

      // Listen for new file detection (to refresh pending list)
      if (window.electronAPI.onFileDetected) {
        window.electronAPI.onFileDetected(() => {
          loadPendingFiles();
        });
      }
    }

    return () => {
      if (window.electronAPI?.removeListeners) {
        window.electronAPI.removeListeners();
      }
    };
  }, []);

  const loadWatchedFolder = async () => {
    const folder = await window.electronAPI.getWatchedFolder();
    setWatchedFolder(folder);
  };

  const loadCategories = async () => {
    const result = await window.electronAPI.getCategories();
    setCategories(result.data || result || []);
  };

  const loadPendingFiles = async () => {
    const files = await window.electronAPI.getPendingFiles();
    setPendingFiles(files || []);
  };

  const handleChangeFolder = async () => {
    const result = await window.electronAPI.changeWatchedFolder();
    if (result.success) {
      setWatchedFolder(result.folder);
    }
  };

  const handleOpenFolder = () => {
    window.electronAPI.openFolder(watchedFolder);
  };

  // ✅ Open classification modal for selected pending file
  const handleClassifyClick = (file) => {
    console.log("📝 Opening classification modal for:", file.name);
    setSelectedFile(file);
    setSelectedCategoryId("");
  };

  // ✅ Close modal
  const handleCloseModal = () => {
    setSelectedFile(null);
    setSelectedCategoryId("");
  };

  // ✅ Submit classification
  const handleSubmitClassification = async () => {
    if (!selectedCategoryId) {
      alert("Please select a category");
      return;
    }

    setProcessing(true);

    try {
      const result = await window.electronAPI.organizeFile(
        selectedFile.path,
        parseInt(selectedCategoryId),
      );

      if (result.success) {
        alert(
          `✅ File organized to: ${result.category}/${result.year}/${result.month}`,
        );
        handleCloseModal();
        loadPendingFiles(); // Refresh pending list
        window.dispatchEvent(new CustomEvent("resume-uploaded"));
      } else {
        alert(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Classification error:", error);
      alert("Failed to organize file");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="ml-[70px] lg:ml-[70px] p-4 sm:p-6 bg-gray-50 min-h-screen">
      {/* Heading */}
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">
        Watch Folder
      </h1>

      {/* Watcher Status */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Left */}
          <div>
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <FaFolderOpen className="text-blue-500" />
              Watched Folder
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 font-mono mt-1 break-all">
              {watchedFolder || "Loading..."}
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            {/* <button
              onClick={handleChangeFolder}
              className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-100 transition"
            >
              Change Folder
            </button> */}

            {/* <button
              onClick={handleOpenFolder}
              className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-100 transition"
            >
              Open Folder
            </button> */}
          </div>
        </div>

        {/* Status */}
        <div className="mt-4 flex items-center gap-2">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              isWatcherActive ? "bg-green-500 animate-pulse" : "bg-red-500"
            }`}
          />
          <span className="text-sm text-gray-500">
            {isWatcherActive ? "Watching for new files..." : "Watcher stopped"}
          </span>
        </div>
      </div>

      {/* Pending Files */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <FaClock className="text-yellow-500" />
            Pending Files ({pendingFiles.length})
          </h3>

          {/* {pendingFiles.length > 0 && (
            <button
              onClick={async () => {
                await window.electronAPI.clearQueue();
                setPendingFiles([]);
              }}
              className="text-sm text-red-500 hover:text-red-700"
            >
              Clear All
            </button>
          )} */}
        </div>

        {/* Empty */}
        {pendingFiles.length === 0 ? (
          <p className="text-gray-400 text-center py-10">
            No pending files. Files will appear here when detected.
          </p>
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {pendingFiles.map((file, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gray-50 rounded-xl border hover:bg-gray-100 transition"
              >
                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>

                {/* Button */}
                <button
                  onClick={() => handleClassifyClick(file)}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
                >
                  Classify
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {selectedFile && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md mx-4 rounded-xl shadow-2xl border border-gray-200 p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">📄 Classify Resume</h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 text-lg"
              >
                ✕
              </button>
            </div>

            {/* Info */}
            <div className="mb-4 text-sm text-gray-600">
              <p>
                <strong>File:</strong> {selectedFile.name}
              </p>
              <p>
                <strong>Size:</strong> {(selectedFile.size / 1024).toFixed(2)}{" "}
                KB
              </p>
            </div>

            {/* Category */}
            <select
              className="w-full p-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              disabled={processing}
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                onClick={handleSubmitClassification}
                disabled={processing}
              >
                {processing ? "Processing..." : "Classify & Move"}
              </button>

              <button
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                onClick={handleCloseModal}
                disabled={processing}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WatchPage;
