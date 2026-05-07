import path from "path";
import fs from "fs-extra";
import asyncHandler from "express-async-handler";
import { category } from "../models/categoryModel.js";
import { resume } from "../models/resumeModel.js";

export const getAllResumes = asyncHandler(async (req, res) => {
  const search = req.query.search || "";
  const category = req.query.category || null;
  const getResumes = await resume.getAllResumesServices({
    search,
    category,
  });
  res.status(200).json({
    success: true,
    message: "Resumes fetched successfully",
    data: getResumes,
  });
});
export const getResumesById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const getResumesById = await resume.getResumesByIdServices(id);
  res.status(200).json({
    success: true,
    message: "Resume fetched successfully",
    data: getResumesById,
  });
});
export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("please upload a file");
  }
  const { category_id, notes } = req.body;

  console.log(" body:", req.body);
  console.log(" file:", req.file);
  console.log(" category_id:", category_id);
  const resumeData = {
    original_filename: req.file.originalname,
    stored_filename: req.file.filename,
    file_path: req.file.path,
    category_id: category_id || null,
    file_size: req.file.size,
    notes: notes || "",
  };
  const uploadResume = await resume.createResumeServices(resumeData);
  res.status(201).json({
    success: true,
    message: "Resume uploaded successfully",
    data: uploadResume,
  });
});
export const updateResume = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { category_id, notes } = req.body;

  // Validate category exists if provided
  if (category_id) {
    const category = await category.getById(category_id);
    if (!category) {
      res.status(400);
      throw new Error("Category not found");
    }
  }

  const updatedResume = await resume.updateResumeServices(id, {
    category_id,
    notes,
  });

  if (!updatedResume) {
    res.status(404);
    throw new Error("Resume not found");
  }
  res.status(200).json({
    success: true,
    data: updatedResume,
  });
});
export const deleteResume = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const getResumesById = await resume.getResumesByIdServices(id);
  if (!getResumesById) {
    res.status(404);
    throw new Error("Resume not found");
  }
  await resume.deleteResumeServices(id);

  res.status(200).json({
    success: true,
    message: "Resume deleted successfully",
    data: getResumesById,
  });
});
export const searchResume = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q) {
    res.status(400);
    throw new Error("PLease provide search query");
  }
  const searchResume = await resume.searchResumeServices(q);

  res.status(200).json({
    success: true,
    count: searchResume.length,
    data: searchResume,
  });
});
export const downloadResume = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const resume = await resume.getResumesByIdServices(id);

  if (!resume) {
    res.status(404);
    throw new Error("Resume not found");
  }

  // Send file for download
  res.download(resume.file_path, resume.original_filename);
});
