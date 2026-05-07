import express from "express"
import { deleteResume, downloadResume, getAllResumes, getResumesById, searchResume, updateResume, uploadResume } from "../controllers/resumeController.js";
import { upload } from "../middlewares/uploadMiddleware.js";
const router=express.Router()

router.get('/search',searchResume);
router.get('/',getAllResumes);
router.get('/:id',getResumesById);
router.post('/upload',upload.single('resume'),uploadResume);
router.put('/:id',updateResume);
router.delete('/:id',deleteResume);
// router.get(':/id/download',downloadResume);//error in this routes

export default router;

