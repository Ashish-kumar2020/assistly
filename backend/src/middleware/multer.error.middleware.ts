
import type { ErrorRequestHandler } from "express";
import multer from "multer";
import fs from "fs";

export const errorHandler: ErrorRequestHandler = async (
  err,
  req,
  res,
  next
) => {
  // Cleanup only when Multer fails.
  if (err instanceof multer.MulterError) {
    const files: Express.Multer.File[] = [];

    if (req.file) {
      files.push(req.file);
    }

    if (req.files) {
      if (Array.isArray(req.files)) {
        files.push(...req.files);
      } else {
        files.push(...Object.values(req.files).flat());
      }
    }

    const cleanupResults = await Promise.allSettled(
      files.map((file) => fs.promises.unlink(file.path))
    );

    cleanupResults.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(
          `Failed to delete temporary file: ${files[index].path}`,
          result.reason
        );
      }
    });

    return res.status(400).json({
      error: "Multer Upload Error",
      code: err.code,
      field: err.field,
      message: err.message,
    });
  }

  if (err instanceof Error) {
    return res.status(500).json({
      error: "Internal Server Error",
      message: err.message,
    });
  }

  return res.status(500).json({
    error: "Unknown Server Error",
  });
};
