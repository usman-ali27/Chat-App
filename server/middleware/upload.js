import multer from "multer";
import path from "path";

// 1. Configure where to save files and how to name them
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // This saves uploaded files into a folder named "uploads" on your server
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    // This renames the file to: timestamp-originalName.ext (e.g., 1718115600000-resume.pdf)
    // This avoids files overwriting each other if they have the same name!
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// 2. Filter files (Optional: Block dangerous files)
const fileFilter = (req, file, cb) => {
  const allowedTypes = [".jpeg", ".jpg", ".png", ".pdf", ".docx"];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(ext)) {
    cb(null, true); // Accept the file
  } else {
    cb(new Error("Only images, PDFs, and Docs are allowed!"), false); // Reject
  }
};

// 3. Export the middleware configuration
export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // Limit file size to 5MB
});
