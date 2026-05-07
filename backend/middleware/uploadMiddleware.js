import multer from "multer"
import path from "path"
import fs from "fs-extra"
import dotenv from"dotenv"

dotenv.config()

fs.ensureDirSync(process.env.UPLOAD_PATH)

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, process.env.UPLOAD_PATH)
    },
    filename:(req,file,cb)=>{
    const ext=path.extname(file.originalname);
    const uniqueName=`${Date.now()}-${Math.round(Math.round()*1E9)}${ext}`;
    cb(null,uniqueName)
    }
})
const fileFilter = (req, file, cb) => {
  // Get extension
  const ext = path.extname(file.originalname).toLowerCase();
  
  // Allowed extensions
  const allowed = ['.pdf', '.doc', '.docx', '.txt'];
  
  if (allowed.includes(ext)) {
    cb(null, true); // Accept file
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'), false);
  }
};
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: process.env.MAX_FILE_SIZE // 10MB limit
  }
});
export {upload}
