import expressAsyncHandler from "express-async-handler";
import { category } from "../models/categoryModel.js";

// const handleResponse=(res,status,message,data=null)=>{
//    res.status(status).json({
//       status,
//       message,
//       data
//    })
// }

const getCategories = expressAsyncHandler(async (req, res) => {
  const getcategories = await category.getAllServices();
  res.status(200).json({
    success: true,
    message: "All categories fetched successfully",
    count: getcategories.length,
    data: getcategories,
  });
});

const createCategory = expressAsyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) {
    res.status(400);
    throw new Error("Please provide category name");
  }
  const createcategories = await category.createServices(name);

  res.status(201).json({
    success: true,
    message: "category created successfully",
    data: createcategories,
  });
});
const updateCategory = expressAsyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  if (!name) {
    res.status(400);
    throw new Error("Please provide category name");
  }
  const updateCategory = await category.updateServices(id, name);
  if (!category) {
    res.status(400);
    throw new Error("Category not");
  }
  res.status(201).json({
    success: true,
    message: "category updated created successfully",
    data: updateCategory,
  });
});
const deleteCategory = expressAsyncHandler(async (req, res) => {
  const { id } = req.params;
  const deleteCategory = await category.deleteServices(id);
  if (!deleteCategory) {
    res.status(404);
    throw new Error("Category not found");
  }
  res.status(200).json({
    success: true,
    message: "category deleted successfully",
    data: deleteCategory,
  });
});

export { getCategories, createCategory, updateCategory, deleteCategory };
