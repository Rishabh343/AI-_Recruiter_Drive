// src/pages/Settings.jsx
import React, { useState, useEffect } from "react";

import {
  createCategory,
  deleteCategory,
  getallCategories,
} from "../../services/api";
import { Plus, Trash2 } from "lucide-react";

const Settings = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await getallCategories();
      setCategories(response.data.data || []);
    } catch (error) {
      console.error("Failed to load categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      await createCategory(newCategory);
      setNewCategory("");
      loadCategories();
    } catch (error) {
      console.log(newCategory);
      // console.log(name);

      console.log(error);
      ("Failed to add category");
    }
  };

  const handleDeleteCategory = async (id) => {
    if (
      window.confirm("Delete this category? Resumes will become uncategorized.")
    ) {
      try {
        await deleteCategory(id);
        loadCategories();
      } catch (error) {
        console.log(error);
      }
    }
  };

  return (
    <div className="ml-[70px] lg:ml-[70px] p-4 sm:p-6 bg-gray-50 min-h-screen">
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">
        Settings
      </h1>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 transition hover:shadow-md">
        <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-4">
          Category Management
        </h2>

        {/* Input + Button */}
        <div className="flex flex-col sm:flex-row gap-2 mb-6">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="New category name"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg 
          bg-white text-sm text-gray-700
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
          transition"
          />

          <button
            onClick={handleAddCategory}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white 
        px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>

        {/* Category List */}
        <div className="space-y-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between p-3 rounded-lg 
          border border-gray-200 hover:bg-gray-50 transition"
            >
              <span className="text-gray-800 text-sm sm:text-base">
                {cat.name}
              </span>

              <button
                onClick={() => handleDeleteCategory(cat.id)}
                className="text-red-500 hover:text-red-700 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Settings;
