import React, { useEffect, useState } from "react";
import { FaFileAlt, FaFolderOpen, FaUpload } from "react-icons/fa";
import { getallCategories, getAllResumes } from "../../services/api";
import { ExternalLink } from "lucide-react";
// import { resume } from "../../../../desktop/models/resumeModel";

const DashBoard = () => {
  // const formatDate = (date) => {
  //   return new Date(date).toLocaleDateString("en-US", {
  //     month: "short",
  //     day: "numeric",
  //     year: "numeric",
  //   });
  // };
  const [stats, setStats] = useState({
    totalResume: 0,
    recent: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [responseRes, responseCat] = await Promise.all([
        getAllResumes(),
        getallCategories(),
      ]);
      const allResumes = responseRes.data.data || [];
      const allCategories = responseCat.data.data || [];
      setStats({
        totalResume: allResumes.length,
        recent: allResumes.slice(0, 5),
        totalCategories: allCategories.length,
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };
  // const fetchCat=async () => {

  // }
  const handleOpenFile = (resume) => {
    if (window.electronAPI?.isElectron) {
      window.electronAPI.openFolder(resume.file_path);
    } else {
      window.open(`http://localhost:8000${resume.file_path}`, "_blank");
    }
  };
  return (
    <div className="ml-[70px] lg:ml-[70px] p-4 sm:p-6 bg-gray-50 min-h-screen">
      {/* Heading */}
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">
        Dashboard
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        {/* Total */}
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

        {/* Categories */}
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

        {/* Uploads */}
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
          <p className="text-gray-400">Loading...</p>
        ) : stats.recent.length === 0 ? (
          <p className="text-gray-400">No resumes found</p>
        ) : (
          <div className="divide-y">
            {stats.recent.map((resume) => (
              <div
                key={resume.id}
                className="flex items-center justify-between gap-3 py-3 px-2 rounded-lg hover:bg-gray-50 transition"
              >
                {/* Left */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">
                    {resume.original_filename || resume.name}
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    {resume.category_name || "General"}
                  </p>
                </div>

                {/* Icon */}
                <button
                  onClick={() => handleOpenFile(resume)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 shrink-0 transition"
                  title="Open file location"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashBoard;
