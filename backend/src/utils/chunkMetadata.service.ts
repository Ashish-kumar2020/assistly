
import crypto from "node:crypto";
import { countTokens } from "./tokenizer.service.js";

interface ChunkMetaData {
  documentId: string;
  fileName: string;
  pageNumbers: number[];
  mimeType: string;
  extractionMethod?: "ocr" | "text";
  sectionTitle?: string;
}

interface ChunkWithPosition {
  content: string;
  startIndex: number;
  endIndex: number;
  pageNumbers: number[];
}

interface TextChunk {
  id: string;
  index: number;
  content: string;
  tokenCount: number;
  charCount: number;
  metaData: ChunkMetaData;
}

interface ChunkingResult {
  documentId: string;
  totalChunks: number;
  totalTokens: number;
  tokenizerModel: string;
  chunks: TextChunk[];
}

interface ChunkMetadataInput {
  documentId: string;
  fileName: string;
  mimeType: string;
  chunks: ChunkWithPosition[];
  extractionMethod?: "ocr" | "text";
  sectionTitle?: string;
}

const TOKENIZER_MODEL = "Qwen/Qwen3-Embedding-0.6B";

export const chunkMetadataService = async (
  input: ChunkMetadataInput,
): Promise<ChunkingResult> => {
  const {
    documentId,
    fileName,
    mimeType,
    chunks,
    extractionMethod,
    sectionTitle,
  } = input;

  const enrichedChunks: TextChunk[] = await Promise.all(
    chunks.map(async (chunk, index) => ({
      id: crypto.randomUUID(),
      index,
      content: chunk.content,
      tokenCount: await countTokens(chunk.content),
      charCount: chunk.content.length,
      metaData: {
        documentId,
        fileName,
        pageNumbers: chunk.pageNumbers,
        mimeType,
        extractionMethod,
        sectionTitle,
      },
    })),
  );

  const totalTokens = enrichedChunks.reduce(
    (total, chunk) => total + chunk.tokenCount,
    0,
  );

  return {
    documentId,
    totalChunks: enrichedChunks.length,
    totalTokens,
    tokenizerModel: TOKENIZER_MODEL,
    chunks: enrichedChunks,
  };
};
