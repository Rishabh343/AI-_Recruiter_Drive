import React from "react";
import { FileText, Trash2, ExternalLink, Eye } from "lucide-react";

const ResumeCard = ({ resume, onDelete }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatSize = (bytes) => {
    if (!bytes) return "0 KB";
    return `${(bytes / 1024).toFixed(1)} KB`;
  };
  const handleViewPdf = async () => {
    if (window.electronAPI?.isElectron) {
      await window.electronAPI.openPdfViewer(resume.file_path);
    } else {
      window.open(`http://localhost:8000${resume.file_path}`, "_blank");
    }
  };

  const handleOpenFile = () => {
    if (window.electronAPI?.isElectron) {
      window.electronAPI.openFolder(resume.file_path);
    } else {
      window.open(`http://localhost:8000${resume.file_path}`, "_blank");
    }
  };

  // const isPdf = resume.original_filename?.toLowerCase().endsWith("pdf");

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
        {/* Left */}
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-blue-500 mt-1 shrink-0" />

          <div className="min-w-0">
            <h3 className="font-medium text-gray-900 truncate">
              {resume.original_filename || resume.name}
            </h3>

            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs sm:text-sm text-gray-500">
              <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs">
                {resume.category_name || "General"}
              </span>

              <span>
                📅 {formatDate(resume.created_at || resume.upload_date)}
              </span>

              <span>{formatSize(resume.file_size)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        {/* <div className="flex gap-2 self-end sm:self-auto"> */}
        <div className="flex space-x-1 flex-shrink-0 ml-4">
          {/* ✅ PDF View Button - Opens native PDF viewer */}
          {/* {isPdf && (
            <button
              onClick={handleViewPdf}
              className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"
              title="View PDF"
            >
              <Eye className="w-4 h-4" />
            </button>
          )} */}

          {/* Open file button */}
          <button
            onClick={handleOpenFile}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            title="Open file location"
          >
            <ExternalLink className="w-4 h-4" />
          </button>

          {/* Delete button */}
          <button
            onClick={() => onDelete(resume.id)}
            className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        {/* </div> */}
      </div>
    </div>
  );
};

export default ResumeCard;
