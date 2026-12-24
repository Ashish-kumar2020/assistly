
import pool from "../config/db.js"



type THEME = "dark" | "light";

export const editUserProfileService = async (
  user_id: string,
  theme?: THEME,
  model?: string,
) => {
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

  if (fields.length === 0) {
    return null;
  }

  values.push(user_id);

  const result = await pool.query(
    `UPDATE user_settings
     SET ${fields.join(", ")}, updated_at = NOW()
     WHERE user_id = $${values.length}
     RETURNING id, user_id, theme, model, updated_at`,
    values,
  );

  return result.rows[0];
};


export const userProfileSettingService = async(user_id: string) => {
    const result = await pool.query(`SELECT theme, model FROM user_settings WHERE user_id = $1`,[user_id]);
    return result.rows[0];
}