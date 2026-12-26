

import express from "express";
import { editUserProfileController, getUserProfileSettingsController } from "../controller/profile.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { getAllOllamaModelsName, getSelectedModel, updateSelectedModel } from "../controller/modelSelection.controller.js";

const profileRoute = express.Router();

profileRoute.get("/",getUserProfileSettingsController);
profileRoute.patch("/",editUserProfileController);
profileRoute.get("/models", getAllOllamaModelsName);
profileRoute.patch("/model",updateSelectedModel,);
profileRoute.get("/model",getSelectedModel);

export default profileRoute;