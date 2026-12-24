import pool from "../config/db.js";

// Create new user
export const createUserService = async (
  name: string,
  email: string,
  password: string,
) => {
  const client = await pool.connect();

  try {
    // 1. Start transaction
    await client.query("BEGIN");

    // 2. Check existing user
    const existingUser = await client.query(
      `SELECT id FROM users_data WHERE email = $1`,
      [email],
    );

    if (existingUser.rows.length > 0) {
      const error = new Error("Email is already registered") as Error & {
        statusCode?: number;
      };

      error.statusCode = 409;
      throw error;
    }

    // 3. Insert user
    const result = await client.query(
      `INSERT INTO users_data (name, email, password, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING id, name, email, created_at, updated_at`,
      [name, email, password],
    );

    const newUser = result.rows[0];

    // 4. Create default settings
    await client.query(
      `INSERT INTO user_settings (user_id)
       VALUES ($1)`,
      [newUser.id],
    );

    // 5. Commit transaction
    await client.query("COMMIT");

    return newUser;
  } catch (error: unknown) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Rollback failed:", rollbackError);
    }

    if (error instanceof Error && "code" in error && error.code === "23505") {
      const duplicateError = new Error(
        "Email is already registered",
      ) as Error & { statusCode?: number };

      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  } finally {
    client.release();
  }
};

// CHECK FOR LOGIN

export const loginUserService = async (email: string) => {
  const result = await pool.query(
    `SELECT id, name, email, password FROM USERS_DATA WHERE email = $1`,
    [email],
  );
  return result.rows[0];
};
