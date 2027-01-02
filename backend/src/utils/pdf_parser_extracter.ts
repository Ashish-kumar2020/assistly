import { readFile } from "node:fs/promises";
import { PDFParse } from "pdf-parse";
import type { PDFExtractionResult } from "../types/fileExtract.types.js";
import { extractTextFromOcrPDF } from "./pdf_parser_ocrExtracter.js";

const MIN_NATIVE_TEXT_LENGTH = 20;

export const extractTextFromPDF = async (
  documents: Express.Multer.File[],
): Promise<PDFExtractionResult> => {
  const result = await Promise.allSettled(
    documents.map(async (file) => {
      const data = file.buffer ?? (await readFile(file.path));

      const parser = new PDFParse({ data });

      try {
        const parsed = await parser.getText();

        // Identify pages requiring OCR.
        const pagesNeedsOCR = parsed.pages
          .filter((page) => page.text.trim().length < MIN_NATIVE_TEXT_LENGTH)
          .map((page) => page.num);

        // Extract OCR text only for selected pages.
        const ocrResults =
          pagesNeedsOCR.length > 0
            ? await extractTextFromOcrPDF(parser, {
                pagesNeedsOCR,
                language: "eng+hin",
                scale: 2,
              })
            : new Map<number, string>();

        // Merge native and OCR text in original page order.
        const extractedText = parsed.pages
          .map((page) => {
            const nativeText = page.text.trim();

            if (nativeText.length >= MIN_NATIVE_TEXT_LENGTH) {
              return nativeText;
            }

            return ocrResults.get(page.num) ?? "";
          })
          .join("\n\n")
          .trim();

        return {
          fileName: file.originalname,
          text: extractedText,
        };
      } finally {
        await parser.destroy();
      }
    }),
  );

  const extractedDocuments = result
    .filter(
      (
        res,
      ): res is PromiseFulfilledResult<{
        fileName: string;
        text: string;
      }> => res.status === "fulfilled",
    )
    .map((res) => res.value);

  const failedDocuments = result
    .map((res, idx) => ({
      res,
      fileName: documents[idx].originalname,
    }))
    .filter(
      (
        item,
      ): item is {
        res: PromiseRejectedResult;
        fileName: string;
      } => item.res.status === "rejected",
    )
    .map(({ res, fileName }) => ({
      fileName,
      reason:
        res.reason instanceof Error ? res.reason.message : String(res.reason),
    }));

  return {
    extractedDocuments,
    failedDocuments,
  };
};
