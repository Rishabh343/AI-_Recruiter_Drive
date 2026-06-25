import { useEffect, useState } from "react";
import { FaSearch, FaUpload } from "react-icons/fa";
import UploadModal from "../resume/UploadModal";
import ResumeCard from "../resume/ResumeCard";
import Pagination from "../common/Pagination";
import { getAllResumes, deleteResume } from "../../services/api";

function Resume() {
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  });

  //  Listen for real-time events from Electron
  useEffect(() => {
    // Setup event listeners for real-time updates
    const setupEventListeners = () => {
      if (!window.electronAPI?.isElectron) return;

      //  Listen for file deletion events
      if (window.electronAPI.onFileDeleted) {
        window.electronAPI.onFileDeleted((data) => {
          console.log(" File deleted event received:", data);
          // Remove from UI immediately
          setTableData((prev) => prev.filter((item) => item.id !== data.id));
          // Refresh to update pagination
          fetchResumes();
        });
      }

      //  Listen for resume saved events
      if (window.electronAPI.onResumeSaved) {
        window.electronAPI.onResumeSaved((newResume) => {
          console.log(" New resume saved event received:", newResume);
          // Add to UI immediately
          setTableData((prev) => [newResume, ...prev]);
          // Refresh to update pagination
          fetchResumes();
        });
      }

      //  Listen for general refresh events
      if (window.electronAPI.onRefreshResumes) {
        window.electronAPI.onRefreshResumes(() => {
          console.log(" Refresh event received");
          fetchResumes();
        });
      }
    };

    setupEventListeners();

    return () => {
      if (window.electronAPI?.removeListeners) {
        window.electronAPI.removeListeners();
      }
    };
  }, []);

  // Wait for Electron to be ready
  useEffect(() => {
    const init = async () => {
      if (window.electronAPI?.isElectron) {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      setIsInitialized(true);
    };
    init();
  }, []);

  // Fetch resumes when search term or page changes
  useEffect(() => {
    if (isInitialized) {
      fetchResumes();
    }
  }, [searchTerm, pagination.page, isInitialized]);

  //  Listen for custom events (for web version)
  useEffect(() => {
    const handleResumeUploaded = () => {
      console.log(" Resume uploaded event detected");
      fetchResumes();
    };

    window.addEventListener("resume-uploaded", handleResumeUploaded);

    return () => {
      window.removeEventListener("resume-uploaded", handleResumeUploaded);
    };
  }, [searchTerm, pagination.page]);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm,
      };

      const response = await getAllResumes(params);

      let resumesData = [];

      if (response?.data?.success && response?.data?.data) {
        resumesData = Array.isArray(response.data.data)
          ? response.data.data
          : [];
        if (response.data.pagination) {
          setPagination(response.data.pagination);
        }
      } else if (response?.success && response?.data) {
        resumesData = Array.isArray(response.data) ? response.data : [];
        if (response.pagination) {
          setPagination(response.pagination);
        }
      }

      setTableData(resumesData);
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Failed to fetch resumes");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, resume) => {
    if (!resume) {
      console.error("No resume object provided");
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to delete this file?.`,
      )
    ) {
      return;
    }

    try {
      await deleteResume(id);
      // ✅ Optimistic update - remove from UI immediately
      setTableData((prev) => prev.filter((item) => item.id !== id));
      // Still refresh to update pagination
      fetchResumes();
    } catch (err) {
      console.error(err);
      setError("Delete failed");
      // Revert on error - refresh to show actual data
      fetchResumes();
    }
  };

  return (
    <div className="ml-[70px] lg:ml-[70px] p-4 sm:p-6 bg-gray-50 min-h-screen">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <h1 className="text-2xl font-semibold text-gray-800 flex items-center gap-2">
          Resumes
          {pagination.total > 0 && (
            <span className="text-sm font-normal text-gray-500">
              ({pagination.total} total)
            </span>
          )}
        </h1>
      </div>

      {/* Top Bar */}
      <div className="bg-white border border-gray-100 shadow-sm rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search */}
          <div className="relative w-full lg:w-1/2">
            <input
              type="text"
              placeholder="Search resumes by filename or notes..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg 
          bg-white text-sm text-gray-700
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
          transition"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
            />

            <FaSearch className="absolute left-3 top-3.5 text-gray-400 text-sm" />
          </div>

          {/* Upload Button */}

          {/* <div className="flex justify-end">
            <button
              className="flex items-center justify-center gap-2 
          bg-blue-600 hover:bg-blue-700
          text-white text-sm font-medium
          px-4 py-2.5 rounded-lg transition shadow-sm"
              onClick={() => setOpenModal(true)}
            >
              <FaUpload />
              Upload
            </button>
          </div> */}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm py-14 text-center">
          <span className="loading loading-spinner loading-lg text-blue-600"></span>

          <p className="mt-3 text-sm text-gray-500">Loading resumes...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 mb-4 flex items-center gap-2 shadow-sm">
          <span>❌</span>
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Content */}
      {!loading && !error && (
        <>
          {!Array.isArray(tableData) || tableData.length === 0 ? (
            <div className="bg-white border border-gray-100 shadow-sm rounded-xl py-14 text-center">
              <p className="text-gray-500 text-sm">
                {searchTerm
                  ? "No resumes match your search"
                  : "No resumes found. Upload your first resume!"}
              </p>
            </div>
          ) : (
            <>
              {/* Resume List */}
              <div className="space-y-3">
                {tableData.map((resume) => (
                  <ResumeCard
                    key={resume.id}
                    resume={resume}
                    onDelete={() => handleDelete(resume.id, resume)}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-6">
                  <Pagination
                    pagination={pagination}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* Upload Modal */}
      <UploadModal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        onSuccess={fetchResumes}
      />
    </div>
  );
}

export default Resume;
