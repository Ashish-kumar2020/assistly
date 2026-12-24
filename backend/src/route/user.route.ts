
import express from "express";
import { createUserController, loginUserController } from "../controller/user.controller.js";
const userRoute = express.Router();

userRoute.post("/register", createUserController);
userRoute.post("/login", loginUserController);

export default userRoute;