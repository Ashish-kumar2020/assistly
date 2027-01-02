import pool from "../config/db.js";


interface DocumentInput {
  id: string;
  userId: string;
  fileName: string;
  mimeType: string;
  totalChunks: number;
  totalTokens: number;
  embeddingModel: string;
}

interface ChunkInput {
  id: string;
  index: number;
  content: string;
  tokenCount: number;
  charCount: number;
  metaData: {
    pageNumbers: number[];
  };
}

interface EmbeddingInput {
  id: string;
  embedding: number[];
}

interface PersistDocumentInput {
  document: DocumentInput;
  chunks: ChunkInput[];
  embeddings: EmbeddingInput[];
}

export const persistDocument = async (
  input: PersistDocumentInput,
): Promise<string> => {
  const { document, chunks, embeddings } = input;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Insert document
    await client.query(
      `INSERT INTO documents (
        id,
        user_id,
        file_name,
        mime_type,
        total_chunks,
        total_tokens,
        embedding_model,
        status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        document.id,
        document.userId,
        document.fileName,
        document.mimeType,
        document.totalChunks,
        document.totalTokens,
        document.embeddingModel,
        "completed",
      ],
    );

    // 2. Match embeddings with their chunk IDs
    const embeddingMap = new Map(
      embeddings.map((item) => [item.id, item.embedding]),
    );

    // 3. Insert chunks and embeddings
    for (const chunk of chunks) {
      const embedding = embeddingMap.get(chunk.id);

      if (!embedding) {
        throw new Error(`Embedding missing for chunk ${chunk.id}`);
      }

      if (embedding.length !== 384) {
        throw new Error(`Invalid embedding dimensions for chunk ${chunk.id}`);
      }

      await client.query(
        `INSERT INTO document_chunks (
          id,
          document_id,
          chunk_index,
          content,
          token_count,
          char_count,
          page_numbers,
          embedding
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8::vector
        )`,
        [
          chunk.id,
          document.id,
          chunk.index,
          chunk.content,
          chunk.tokenCount,
          chunk.charCount,
          chunk.metaData.pageNumbers,
          `[${embedding.join(",")}]`,
        ],
      );
    }

    await client.query("COMMIT");

    return document.id;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};