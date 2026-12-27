import pool from "../config/db.js";

type MessageRole = "user" | "assistant";
type TokenUsage = {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  totalDuration: number;
  loadDuration: number;
  promptEvalDuration: number;
  evalDuration: number;
};
// Save message only if the conversation belongs to the authenticated user
export const saveUserAssistantChatService = async (
  content: string,
  role: MessageRole,
  conversation_id: string,
  userId: string,
  usage?: TokenUsage,
  model?: string,
) => {
  const result = await pool.query(
    `INSERT INTO message (content,
      role,
      conversation_id,
      created_at,
      prompt_tokens,
      completion_tokens,
      total_tokens,
      total_duration,
      load_duration,
      prompt_eval_duration,
      eval_duration,
      model)
      SELECT
      $1, $2, c.id, NOW(),
      $5, $6, $7, $8, $9, $10, $11, $12
      FROM conversation c
      WHERE c.id = $3 AND c.user_id = $4
    RETURNING *`,
    [
      content,
      role,
      conversation_id,
      userId,
      usage?.completionTokens ?? null,
      usage?.evalDuration ?? null,
      usage?.loadDuration ?? null,
      usage?.promptEvalDuration ?? null,
      usage?.promptTokens ?? null,
      usage?.totalDuration ?? null,
      usage?.totalTokens ?? null,
      model,
    ],
  );

  return result.rows[0];
};

// Fetch messages only if the conversation belongs to the authenticated user

export const getAllChatService = async (
  conversation_id: string,
  userId: string,
) => {
  const result = await pool.query(
    `SELECT m.*
     FROM conversation c
     LEFT JOIN message m ON m.conversation_id = c.id
     WHERE c.id = $1 AND c.user_id = $2
     ORDER BY m.created_at ASC`,
    [conversation_id, userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows.filter((row) => row.id !== null);
};

// Update a message only if its parent conversation belongs to the authenticated user
export const updateExistingChatService = async (
  id: string,
  content: string,
  userId: string,
) => {
  const result = await pool.query(
    `UPDATE message m
     SET content = $1
     WHERE m.id = $2
     AND EXISTS (
       SELECT 1
       FROM conversation c
       WHERE c.id = m.conversation_id
       AND c.user_id = $3
     )
     RETURNING m.*`,
    [content, id, userId],
  );

  return result.rows[0];
};
