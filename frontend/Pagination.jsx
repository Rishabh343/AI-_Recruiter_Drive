// frontend/src/components/Common/Pagination.jsx
import React from 'react';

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
    <div className="flex justify-center items-center gap-2 mt-6 py-4">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={!hasPrev}
        className={`px-3 py-1 rounded border ${
          hasPrev 
            ? 'hover:bg-gray-100 cursor-pointer' 
            : 'opacity-50 cursor-not-allowed'
        }`}
      >
        Previous
      </button>
      
      {getPageNumbers().map((pageNum) => (
        <button
          key={pageNum}
          onClick={() => onPageChange(pageNum)}
          className={`px-3 py-1 rounded border ${
            pageNum === page
              ? 'bg-blue-600 text-white border-blue-600'
              : 'hover:bg-gray-100'
          }`}
        >
          {pageNum}
        </button>
      ))}
      
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={!hasNext}
        className={`px-3 py-1 rounded border ${
          hasNext 
            ? 'hover:bg-gray-100 cursor-pointer' 
            : 'opacity-50 cursor-not-allowed'
        }`}
      >
        Next
      </button>
      
      <span className="text-sm text-gray-500 ml-4">
        Page {page} of {totalPages}
      </span>
    </div>
  );
};

export default Pagination;