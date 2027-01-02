
export interface ExtractedPage {
  pageNumber: number;
  text: string;
  extractionMethod: "ocr" | "text";
}

export interface ExtractedDocument {
  fileName: string;
  text: string;
  pages: ExtractedPage[];
}

export interface FailedDocument {
  fileName: string;
  reason: string;
}

export interface PDFExtractionResult {
  extractedDocuments: ExtractedDocument[];
  failedDocuments: FailedDocument[];
}
