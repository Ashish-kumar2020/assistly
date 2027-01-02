type ExtractedDocument = {
  fileName: string;
  text: string;
};

type FailedDocument = {
  fileName: string;
  reason: string;
};

export type PDFExtractionResult = {
  extractedDocuments: ExtractedDocument[];
  failedDocuments: FailedDocument[];
};