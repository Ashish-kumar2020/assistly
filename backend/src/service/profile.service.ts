
import pool from "../config/db.js"



type THEME = "dark" | "light";



export const editUserProfileService = async (
  user_id: string,
  username?: string,
  theme?: THEME,
  model?: string,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (username !== undefined) {
      await client.query(
        `UPDATE users_data
         SET username = $1
         WHERE id = $2`,
        [username, user_id],
      );
    }

    const fields: string[] = [];
    const values: (string | undefined)[] = [];

    if (theme !== undefined) {
      values.push(theme);
      fields.push(`theme = $${values.length}`);
    }

    if (model !== undefined) {
      values.push(model);
      fields.push(`model = $${values.length}`);
    }

    let settingsData = null;

    if (fields.length > 0) {
      values.push(user_id);

      const result = await client.query(
        `UPDATE user_settings
         SET ${fields.join(", ")}, updated_at = NOW()
         WHERE user_id = $${values.length}
         RETURNING id, user_id, theme, model, updated_at`,
        values,
      );

      settingsData = result.rows[0];
    }

    await client.query("COMMIT");

    return settingsData;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


export const userProfileSettingService = async (user_id: string) => {
  const result = await pool.query(
    `SELECT
       u.id,
       u.name AS username,
       u.email,
       s.theme,
       s.model
     FROM users_data u
     INNER JOIN user_settings s
       ON s.user_id = u.id
     WHERE u.id = $1`,
    [user_id],
  );

  return result.rows[0] ?? null;
};