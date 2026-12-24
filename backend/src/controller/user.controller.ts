import type { Request, Response } from "express";
import { createUserService, loginUserService  } from "../service/user.service.js";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

// Create new user
export const createUserController = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }
    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }
    if (typeof password !== "string" || !password.trim()) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const saveUser = await createUserService(
      name.trim(),
      email.trim().toLowerCase(),
      hashedPassword,
    );
    if (!saveUser) {
      return res.status(400).json({
        message: "Failed to add user",
      });
    }

    return res.status(201).json({
      message: "User Added Successfully",
      userData: {
        name: saveUser.name,
        email: saveUser.email,
        id: saveUser.id,
        created_at: saveUser.created_at,
      },
    });
  } catch (error: any) {
    console.error(error);
    if (error.statusCode === 409) {
      return res.status(409).json({ error: error.message });
    }
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

// Login user
export const loginUserController = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }
    if (typeof password !== "string" || !password.trim()) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const userCred = await loginUserService(email.trim().toLowerCase());
    if(!userCred){
        return res.status(401).json({
            message: "No User Found, Please Signup",
            userCred: []
        })
    }

    const matchedPassword = await bcrypt.compare(password, userCred.password);
    if(!matchedPassword){
        return res.status(401).json({
            message: "Invalid Credentails"
        })
    }

    return res.status(200).json({
        message: "User Verified Successfully",
        userData: {
            id: userCred.id,
            name: userCred.name,
            email: userCred.email
        }
    })
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
