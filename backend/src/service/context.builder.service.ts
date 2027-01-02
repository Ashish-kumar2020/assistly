import type { RetrievedChunk } from "./document.retrieval.service.js";

interface SourceReference {
  sourceLabel: string;
  documentId: string;
  fileName: string;
  pages: number[];
  chunkId: string;
  snippet: string;
  distance: number;
}

interface ContextBuilderResult {
  context: string;
  references: SourceReference[];
}

export const contextBuilderService = async (
  retrievedChunks: RetrievedChunk[],
): Promise<ContextBuilderResult> => {
  if (retrievedChunks.length === 0) {
    return { context: "", references: [] };
  }

  const contextBlocks: string[] = [];
  const references: SourceReference[] = [];

  retrievedChunks.forEach((chunk, index) => {
    const sourceLabel = `Source ${index + 1}`;

    contextBlocks.push(
      `[${sourceLabel}] (${chunk.file_name} | Pages: ${chunk.page_numbers.join(", ")})\n${chunk.content.trim()}`,
    );

    references.push({
      sourceLabel,
      chunkId: chunk.id,
      documentId: chunk.document_id,
      fileName: chunk.file_name,
      pages: chunk.page_numbers ?? [],
      snippet:
        chunk.content.trim().slice(0, 160) +
        (chunk.content.length > 160 ? "..." : ""),
      distance: chunk.distance,
    });
  });

  return {
    context: contextBlocks.join("\n\n---\n\n"),
    references,
  };
};
