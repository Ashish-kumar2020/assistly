import pool from "../config/db.js";


// Create new user
export const createUserService = async (
  name: string,
  email: string,
  password: string,
) => {
  const existingUser = await pool.query(
    `SELECT id from users_data where email = $1`,
    [email],
  );
  if (existingUser.rows.length > 0) {
    const error = new Error("Email is already registered") as Error & {
      statusCode?: number;
    };
    error.statusCode = 409;
    throw error;
  }

  try {
    const result = await pool.query(
      `INSERT INTO users_data (name, email, password, created_at, updated_at) 
       VALUES ($1, $2, $3, NOW(), NOW()) 
       RETURNING id, name, email, created_at, updated_at`,
      [name, email, password],
    );

    return result.rows[0];
  } catch (err: any) {
    if (err.code === "23505") {
      const error = new Error("Email is already registered") as Error & {
        statusCode?: number;
      };
      error.statusCode = 409;
      throw error;
    }
    throw err;
  }
};


// CHECK FOR LOGIN

export const loginUserService = async(email: string) => {
    const result = await pool.query(`SELECT id, name, email, password FROM USERS_DATA WHERE email = $1`,[email]);
    return result.rows[0];
}