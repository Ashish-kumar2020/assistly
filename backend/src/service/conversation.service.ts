import pool from "../config/db.js";

export const userConversationService = async (title: string) => {
  const result = await pool.query(
    `INSERT INTO CONVERSATION
        (title)
       VALUES ($1)
       RETURNING *`,
    [title],
  );
  return result.rows[0]
};


export const userAllConversation = async() => {
  const result = await pool.query(
    `SELECT * FROM CONVERSATION ORDER BY updated_at DESC`
  )
  return result.rows
}