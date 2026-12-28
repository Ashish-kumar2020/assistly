import multer from "multer";
import crypto from "crypto";
import path from "path";
import fs from "fs";

const uploadDir = path.resolve(process.cwd(), "public/temp");

// Ensure temporary directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Disk storage configuration
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },

 filename: (_req, file, cb) => {
  crypto.randomBytes(16, (err, raw) => {
    if (err) return cb(err, "");

    cb(null, `${file.fieldname}-${raw.toString("hex")}`);
  });
},
});


const fileFilter: multer.Options["fileFilter"] = (
  _req,
  file,
  cb,
) => {
  const allowedTypes: Record<string, string[]> = {
    avatar: ["image/jpeg", "image/png", "image/webp"],
    documents: ["application/pdf"],
  };

  const allowedMimeTypes = allowedTypes[file.fieldname];

  if (!allowedMimeTypes) {
    return cb(new Error(`Unexpected file field: ${file.fieldname}`));
  }

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(
      new Error(`Unsupported file type for ${file.fieldname}`),
    );
  }

  cb(null, true);
};


export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, 
    files: 6,                   
    fields: 10,
  },
});


export const getFileMetaData = (file: Express.Multer.File) => {
  const { filename, path, mimetype, size, originalname } = file;

  return {
    filename,
    originalname,
    path,
    mimetype,
    size,
  };
};