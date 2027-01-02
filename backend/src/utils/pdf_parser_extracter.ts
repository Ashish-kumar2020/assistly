
import { readFile } from "node:fs/promises";
import { PDFParse } from "pdf-parse";
import type {
  ExtractedDocument,
  PDFExtractionResult,
} from "../types/fileExtract.types.js";
import { extractTextFromOcrPDF } from "./pdf_parser_ocrExtracter.js";

const MIN_NATIVE_TEXT_LENGTH = 20;

export const extractTextFromPDF = async (
  documents: Express.Multer.File[],
): Promise<PDFExtractionResult> => {
  const result = await Promise.allSettled(
    documents.map(async (file): Promise<ExtractedDocument> => {
      const data = file.buffer ?? (await readFile(file.path));
      const parser = new PDFParse({ data });

      try {
        const parsed = await parser.getText();

        const pagesNeedsOCR = parsed.pages
          .filter((page) => page.text.trim().length < MIN_NATIVE_TEXT_LENGTH)
          .map((page) => page.num);

        const ocrResults =
          pagesNeedsOCR.length > 0
            ? await extractTextFromOcrPDF(parser, {
                pagesNeedsOCR,
                language: "eng+hin",
                scale: 2,
              })
            : new Map<number, string>();

        const pages = parsed.pages.map((page) => {
          const nativeText = page.text.trim();
          const useNativeText =
            nativeText.length >= MIN_NATIVE_TEXT_LENGTH;

          return {
            pageNumber: page.num,
            text: useNativeText
              ? nativeText
              : (ocrResults.get(page.num) ?? ""),
            extractionMethod: useNativeText ? "text" as const : "ocr" as const,
          };
        });

        const extractedText = pages
          .map((page) => page.text)
          .filter(Boolean)
          .join("\n\n")
          .trim();

        return {
          fileName: file.originalname,
          text: extractedText,
          pages,
        };
      } finally {
        await parser.destroy();
      }
    }),
  );

  const extractedDocuments = result
    .filter(
      (res): res is PromiseFulfilledResult<ExtractedDocument> =>
        res.status === "fulfilled",
    )
    .map((res) => res.value);

  const failedDocuments = result
    .map((res, idx) => ({
      res,
      fileName: documents[idx].originalname,
    }))
    .filter(
      (item): item is {
        res: PromiseRejectedResult;
        fileName: string;
      } => item.res.status === "rejected",
    )
    .map(({ res, fileName }) => ({
      fileName,
      reason:
        res.reason instanceof Error
          ? res.reason.message
          : String(res.reason),
    }));

  return {
    extractedDocuments,
    failedDocuments,
  };
};
