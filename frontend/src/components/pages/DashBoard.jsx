import React, { useEffect, useState } from "react";
import { FaFileAlt, FaFolderOpen, FaUpload } from "react-icons/fa";
import { getallCategories, getAllResumes } from "../../services/api";
import { ExternalLink } from "lucide-react";

const DashBoard = () => {
  const [stats, setStats] = useState({
    totalResume: 0,
    totalCategories: 0,
    recent: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Get total count (using pagination)
      const totalResponse = await getAllResumes({ page: 1, limit: 1 });
      const totalResumes = totalResponse.data?.pagination?.total || 0;
      
      // Get recent 5 resumes
      const recentResponse = await getAllResumes({ page: 1, limit: 5 });
      const recentResumes = recentResponse.data?.data || [];
      
      // Get categories
      const categoriesResponse = await getallCategories();
      const totalCategories = categoriesResponse.data?.data?.length || 0;
      
      setStats({
        totalResume: totalResumes,
        totalCategories: totalCategories,
        recent: recentResumes,
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenFile = (resume) => {
    if (window.electronAPI?.isElectron) {
      window.electronAPI.openFolder(resume.file_path);
    } else {
      window.open(`http://localhost:8000${resume.file_path}`, "_blank");
    }
  };

  // Format date helper
  const formatDate = (date) => {
    if (!date) return "Unknown";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="ml-[70px] lg:ml-[70px] p-4 sm:p-6 bg-gray-50 min-h-screen">
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">
        Dashboard
      </h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        {/* Total Resumes Card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5 flex justify-between items-center hover:shadow-md transition">
          <div>
            <p className="text-gray-400 text-xs sm:text-sm">Total Resumes</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">
              {stats.totalResume}
            </p>
          </div>
          <div className="bg-blue-100 p-2 sm:p-3 rounded-xl shrink-0">
            <FaFileAlt className="text-blue-600 text-lg sm:text-xl" />
          </div>
        </div>

        {/* Categories Card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5 flex justify-between items-center hover:shadow-md transition">
          <div>
            <p className="text-gray-400 text-xs sm:text-sm">Categories</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">
              {stats.totalCategories}
            </p>
          </div>
          <div className="bg-purple-100 p-2 sm:p-3 rounded-xl shrink-0">
            <FaFolderOpen className="text-purple-600 text-lg sm:text-xl" />
          </div>
        </div>

        {/* Recent Uploads Card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5 flex justify-between items-center hover:shadow-md transition">
          <div>
            <p className="text-gray-400 text-xs sm:text-sm">Recent Uploads</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">
              {stats.recent.length}
            </p>
          </div>
          <div className="bg-green-100 p-2 sm:p-3 rounded-xl shrink-0">
            <FaUpload className="text-green-600 text-lg sm:text-xl" />
          </div>
        </div>
      </div>

      {/* Recent Uploads Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
        <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-4">
          Recent Uploads
        </h2>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : stats.recent.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>No resumes found</p>
            <p className="text-sm mt-1">Upload your first resume to get started</p>
          </div>
        ) : (
          <div className="divide-y">
            {stats.recent.map((resume) => (
              <div
                key={resume.id}
                className="flex items-center justify-between gap-3 py-3 px-2 rounded-lg hover:bg-gray-50 transition"
              >
                {/* Left side - File info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">
                    {resume.original_filename || resume.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-xs text-gray-400">
                      {resume.category_name || "Uncategorized"}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-400">
                      {formatDate(resume.upload_date)}
                    </span>
                  </div>
                </div>

                {/* Right side - Actions */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenFile(resume)}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition"
                    title="Open file location"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashBoard;           