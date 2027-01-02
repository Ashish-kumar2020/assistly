import pool from "../config/db.js";

export interface RetrievedChunk {
  id: string;
  document_id: string;
  content: string;
  chunk_index: number;
  distance: number;
  page_numbers: number[];
  file_name: string;
}

export interface RetrievalOptions {
  limit?: number;
  maxDistance?: number;
}

export const documentRetrievalService = async (
  queryEmbedding: number[],
  user_id: string,
  documentId?: string,
  options: RetrievalOptions = {},
): Promise<RetrievedChunk[]> => {
  const { limit = 5, maxDistance = 0.45 } = options;

  if (queryEmbedding.length !== 384) {
    throw new Error("Invalid query embedding dimensions");
  }

  const vectorString = `[${queryEmbedding.join(",")}]`;

  const values: unknown[] = [vectorString, user_id];

  let documentFilter = "";

  if (documentId) {
    values.push(documentId);
    documentFilter = `AND dc.document_id = $${values.length}`;
  }

  const query = `
    SELECT
      dc.id,
      dc.document_id,
      dc.content,
      dc.chunk_index,
       dc.page_numbers,
       d.file_name,
      (dc.embedding <=> $1::vector) AS distance

    FROM document_chunks dc

    INNER JOIN documents d
      ON d.id = dc.document_id

    WHERE d.user_id = $2
    ${documentFilter}

    ORDER BY distance ASC
    LIMIT $${values.length + 1}
  `;

  values.push(limit);

  const { rows } = await pool.query<RetrievedChunk>(query, values);

  return rows;
};
