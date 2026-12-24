

import express from "express";
import { editUserProfileController, getUserProfileSettingsController } from "../controller/profile.controller.js";

const profileRoute = express.Router();

profileRoute.get("/",getUserProfileSettingsController);
profileRoute.patch("/",editUserProfileController);

export default profileRoute;