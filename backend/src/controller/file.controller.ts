
import type { Request, Response } from "express";
import fs from "node:fs";
import crypto from "node:crypto";

import { extractTextFromPDF } from "../utils/pdf_parser_extracter.js";
import { chunkingService } from "../utils/chunking.service.js";
import { chunkMetadataService } from "../utils/chunkMetadata.service.js";

export const uploadFileController = async (
  req: Request,
  res: Response,
) => {
  try {
    const user_id = req.user?.id;

    if (typeof user_id !== "string" || !user_id.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }

    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const documents = files?.documents ?? [];

    if (documents.length === 0) {
      return res.status(400).json({
        message: "Please upload a PDF",
      });
    }

    // Step 1: Extract PDF text
    const { extractedDocuments, failedDocuments } =
      await extractTextFromPDF(documents);

    // Step 2: Chunk and enrich each successfully extracted document
    const processingResults = await Promise.allSettled(
      extractedDocuments.map(async (document) => {
        const documentId = crypto.randomUUID();

        const chunks = await chunkingService(document.pages);

        const chunkingResult = await chunkMetadataService({
          documentId,
          fileName: document.fileName,
          mimeType: "application/pdf",
          chunks,
        });

        return chunkingResult;
      }),
    );

    const processedDocuments = processingResults
      .filter(
        (
          result,
        ): result is PromiseFulfilledResult<
          Awaited<ReturnType<typeof chunkMetadataService>>
        > => result.status === "fulfilled",
      )
      .map((result) => result.value);

    const failedChunkingDocuments = processingResults
      .map((result, index) => ({
        result,
        fileName: extractedDocuments[index].fileName,
      }))
      .filter(
        (
          item,
        ): item is {
          result: PromiseRejectedResult;
          fileName: string;
        } => item.result.status === "rejected",
      )
      .map(({ result, fileName }) => ({
        fileName,
        reason:
          result.reason instanceof Error
            ? result.reason.message
            : String(result.reason),
      }));

    const allFailedDocuments = [
      ...failedDocuments,
      ...failedChunkingDocuments,
    ];

    const status =
      processedDocuments.length === 0
        ? 422
        : allFailedDocuments.length > 0
          ? 207
          : 200;

    return res.status(status).json({
      success: allFailedDocuments.length === 0,
      message: "PDF processing completed",
      data: {
        processedDocuments,
        failedDocuments: allFailedDocuments,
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
