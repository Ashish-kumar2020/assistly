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

export const editUserConversationService = async(title: string, id: string) => {
  const result = await pool.query(
    `UPDATE CONVERSATION SET title = $1, updated_at = NOW() WHERE id = $2 RETURNING *`, [title,id]
  );
  return result.rows[0];
}

export const deleteUserConversationService = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM CONVERSATION where id = $1 RETURNING *`,[id]
  );
  return result.rows[0];
}