// frontend/src/components/Common/Pagination.jsx
import React from "react";

const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, hasPrev, hasNext } = pagination;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="flex flex-wrap justify-center items-center gap-2 mt-6 py-4">
      {/* Previous */}
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={!hasPrev}
        className={`px-4 py-2 text-sm rounded-lg border transition
    ${
      hasPrev
        ? "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
        : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
    }`}
      >
        Previous
      </button>

      {/* Page Numbers */}
      {getPageNumbers().map((pageNum) => (
        <button
          key={pageNum}
          onClick={() => onPageChange(pageNum)}
          className={`min-w-[40px] h-[40px] text-sm rounded-lg border transition
      ${
        pageNum === page
          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
          : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
      }`}
        >
          {pageNum}
        </button>
      ))}

      {/* Next */}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={!hasNext}
        className={`px-4 py-2 text-sm rounded-lg border transition
    ${
      hasNext
        ? "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
        : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
    }`}
      >
        Next
      </button>

      {/* Page Info */}
      <span className="text-sm text-gray-500 ml-2 sm:ml-4">
        Page <span className="font-medium text-gray-700">{page}</span> of{" "}
        <span className="font-medium text-gray-700">{totalPages}</span>
      </span>
    </div>
  );
};

export default Pagination;
