import pool from "../config/db.js"

type MessageRole = "user" | "assistant";

export const saveUserAssistantChatService = async (
  content: string,
  role: MessageRole,
  conversation_id: string
) => {
  const result = await pool.query(
    `INSERT INTO MESSAGE (content, role, conversation_id, created_at)
     VALUES ($1, $2, $3, NOW())
     RETURNING *`,
    [content, role, conversation_id]
  );

  return result.rows[0];
};

// GET ALL THE CHATS OF A CONVERSATION
export const getAllChatService = async (conversation_id: string) => {
    const result = await pool.query(`SELECT * FROM MESSAGE WHERE conversation_id = $1 ORDER BY created_at ASC`, [conversation_id]);
    return result.rows;
}

// Updating an existing message rather than creating a new one
export const updateExistingChatService = async(id: string, content: string) => {
  const result = await pool.query(`UPDATE MESSAGE SET content = $1 WHERE id = $2 RETURNING *`, [ content,id]);
  return result.rows[0];
}