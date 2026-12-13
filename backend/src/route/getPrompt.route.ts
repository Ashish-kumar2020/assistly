import express from "express";
import { getMessageController } from "../controller/getPrompt.controller.js";

const promptRoute = express.Router();

promptRoute.post("/prompt",getMessageController);


export default promptRoute;