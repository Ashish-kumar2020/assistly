import { PDFParse } from "pdf-parse";
import { createWorker, type Worker } from "tesseract.js";

export interface OcrOptions {
  language?: string;
  scale?: number;
  pagesNeedsOCR: number[];
}

export const extractTextFromOcrPDF = async (
  parser: PDFParse,
  options: OcrOptions,
): Promise<Map<number, string>> => {
  const { language="eng" , scale = 2, pagesNeedsOCR } = options;

  const pageTexts = new Map<number, string>();

  if (pagesNeedsOCR.length === 0) return pageTexts;

  const screenShots = await parser.getScreenshot({
    scale,
    partial: pagesNeedsOCR,
  });

  const worker: Worker = await createWorker(language);

  try {
    for (let i = 0; i < screenShots.pages.length; i++) {
      const page = screenShots.pages[i];

      if (!page.data) {
        console.warn(`No image generated for page ${pagesNeedsOCR[i]}`);
        pageTexts.set(pagesNeedsOCR[i], "");
        continue;
      }

      const result = await worker.recognize(Buffer.from(page.data));
      const extractedText = result.data.text.trim();
      if (!extractedText) {
        console.warn(`No text detected on page ${pagesNeedsOCR[i]}`);
      }

      pageTexts.set(pagesNeedsOCR[i], extractedText);
    }
  } finally {
    await worker.terminate();
  }

  return pageTexts;
};
