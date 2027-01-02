import type { Request, Response } from "express";
import fs from "fs";

import { extractTextFromPDF } from "../utils/pdf_parser_extracter.js";

export const uploadFileController = async (req: Request, res: Response) => {
  try {
    const user_id = req.user?.id;
    if (typeof user_id !== "string" || !user_id.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }
    const files = req.files as {
      [fieldname: string]: Express.Multer.File[];
    };
    const avatar = files?.avatar?.[0] ?? null;
    const documents = files?.documents ?? [];
    if (!avatar && documents.length === 0) {
      return res.status(400).json({
        message: "Please upload a file",
      });
    }

    const { extractedDocuments, failedDocuments } =
  await extractTextFromPDF(documents);

   const status =
  extractedDocuments.length === 0 && failedDocuments.length > 0
    ? 422
    : failedDocuments.length > 0
      ? 207
      : 200;
    return res.status(status).json({
      success: failedDocuments.length === 0,
      message: "PDF processing completed",
      data: {
        extractedDocuments: extractedDocuments,
        failedDocuments,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  } finally {
    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const allFiles = Object.values(files ?? {}).flat();

    const cleanupResults = await Promise.allSettled(
      allFiles.map((file) => fs.promises.unlink(file.path)),
    );

    cleanupResults.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(
          `Failed to delete temporary file: ${allFiles[index].path}`,
          result.reason,
        );
      }
    });
  }
};
