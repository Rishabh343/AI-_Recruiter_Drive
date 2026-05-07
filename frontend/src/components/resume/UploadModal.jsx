import { useEffect, useState } from "react";
import { FaUpload, FaTimes } from "react-icons/fa";
import { getallCategories, uploadResume } from "../../services/api";

function UploadModal({ isOpen, onClose, onSuccess, detectedFile }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [categoryId, setCategoryId] = useState("");
  const [notes, setNotes] = useState("");
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  // Load categories when modal opens
  useEffect(() => {
    if (isOpen) {
      loadCategories();
      // ✅ Auto-populate with detected file
      if (detectedFile) {
        console.log("Setting detected file:", detectedFile);
        setSelectedFile(detectedFile);
      }
    } else {
      // ✅ Reset when modal closes
      setSelectedFile(null);
      setCategoryId("");
      setNotes("");
      setError("");
    }
  }, [isOpen, detectedFile]);

  const loadCategories = async () => {
    try {
      const response = await getallCategories();
      setCategories(response.data.data || []);
    } catch (err) {
      console.log("Failed to load categories");
    }
  };

  // File select
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setSelectedFile(file);
    setError("");
  };

  // Drag & drop
  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) setSelectedFile(file);
    setDragging(false);
  };

  // Upload handler
  const handleUpload = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      setError("Please select a file");
      return;
    }

    if (!categoryId) {
      setError("Please select a category");
      return;
    }

    setUploading(true);
    setError("");

    try {
      // ✅ Check if it's a detected file (has path property)
      if (selectedFile.path) {
        console.log("🔄 Organizing detected file:", selectedFile.path);
        console.log("Category ID:", categoryId);

        // Use IPC handler for detected files
        const response = await window.electronAPI.organizeFile(
          selectedFile.path,
          categoryId
        );

        if (response.success) {
          console.log("✅ File organized successfully");
          setSelectedFile(null);
          setCategoryId("");
          setNotes("");

          if (onSuccess) onSuccess();
          onClose();
        } else {
          setError(response.error || "Failed to organize file");
        }
      } else {
        // ✅ Handle manual file upload (traditional file input)
        console.log("📤 Uploading manual file:", selectedFile?.name);

        const formData = new FormData();
        formData.append("resume", selectedFile);
        formData.append("category_id", categoryId);
        formData.append("notes", notes);

        const response = await uploadResume(formData);

        if (
          response.data?.success ||
          response.status === 201 ||
          response.status === 200
        ) {
          setSelectedFile(null);
          setCategoryId("");
          setNotes("");

          if (onSuccess) onSuccess();
          onClose();
        } else {
          setError(response.data?.message || "Upload failed");
        }
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.response?.data?.message || err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white w-[420px] rounded-xl shadow-2xl border border-gray-200 p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Upload Resume</h2>
          <button onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleUpload}>
          {/* Drag & Drop - Only show for manual uploads */}
          {!selectedFile?.path && (
            <div
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer mb-4 transition
            ${dragging ? "border-blue-500 bg-blue-50" : "border-gray-300"}`}
            >
              <FaUpload className="mx-auto mb-2 text-gray-400" />
              <p className="text-sm text-gray-500">
                Drag & drop or click to upload
              </p>

              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                id="fileInput"
                onChange={handleFileChange}
              />

              <label
                htmlFor="fileInput"
                className="cursor-pointer text-primary text-sm"
              >
                Browse File
              </label>
            </div>
          )}

          {/* Selected File Info */}
          <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">
              {selectedFile?.path ? "📁 Detected File:" : "📄 Selected File:"}
            </p>
            <p className="text-sm font-medium">
              {selectedFile ? selectedFile.name : "No file selected"}
            </p>
            {selectedFile?.size && (
              <p className="text-xs text-gray-500">
                Size: {(selectedFile.size / 1024).toFixed(2)} KB
              </p>
            )}
          </div>

          {/* Category */}
          <select
            className="select select-bordered w-full mb-3 bg-white"
            onChange={(e) => setCategoryId(e.target.value)}
            value={categoryId}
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
                <option value="6">Product Manager</option>
                <option value="7">Sales</option>
                <option value="8">Marketing</option>
                <option value="9">HR</option>
                <option value="10">Finance</option>
              </>
            )}
          </select>

          {/* Notes */}
          <textarea
            placeholder="Add notes (optional)"
            className="textarea textarea-bordered w-full mb-3"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          {/* Error */}
          {error && <p className="text-red-500 text-xs mb-3">{error}</p>}

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>

            <button
              type="submit"
              disabled={uploading}
              className="btn btn-primary"
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UploadModal;
