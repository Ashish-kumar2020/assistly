
import pool from "../config/db.js";

export const userConversationService = async (
  title: string,
  userId: string,
) => {
  const result = await pool.query(
    `INSERT INTO conversation (title, user_id)
     VALUES ($1, $2)
     RETURNING *`,
    [title, userId],
  );

  return result.rows[0];
};

export const userAllConversation = async (userId: string) => {
  const result = await pool.query(
    `SELECT *
     FROM conversation
     WHERE user_id = $1
     ORDER BY updated_at DESC`,
    [userId],
  );

  return result.rows;
};

export const editUserConversationService = async (
  title: string,
  id: string,
  userId: string,
) => {
  const result = await pool.query(
    `UPDATE conversation
     SET title = $1, updated_at = NOW()
     WHERE id = $2 AND user_id = $3
     RETURNING *`,
    [title, id, userId],
  );

  return result.rows[0];
};

export const deleteUserConversationService = async (
  id: string,
  userId: string,
) => {
  const result = await pool.query(
    `DELETE FROM conversation
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [id, userId],
  );

  return result.rows[0];
};
