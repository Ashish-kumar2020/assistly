import express from "express";
import { upload } from "../middleware/multer.middleware.js";
import { uploadFileController } from "../controller/file.controller.js";

const fileRouter = express.Router();

fileRouter.post(
  "/upload",
  upload.fields([
    { name: "avatar", maxCount: 2 },
    { name: "documents", maxCount: 2 },
  ]),
  uploadFileController
);


export default fileRouter;