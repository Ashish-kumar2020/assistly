import type { Request, Response } from "express";
import {
  editUserProfileService,
  userProfileSettingService,
} from "../service/profile.service.js";

export const editUserProfileController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { theme, model, username, system_prompt } = req.body;
    const user_id = req.user?.id;

    if (typeof user_id !== "string" || !user_id.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }

    if (system_prompt !== undefined) {
      if (typeof system_prompt !== "string" || !system_prompt.trim()) {
        return res.status(400).json({
          message: "System prompt must be a non-empty string",
        });
      }

      if (system_prompt.length > 10000) {
        return res.status(400).json({
          message: "System prompt cannot exceed 10000 characters",
        });
      }
    }

    const profileData = await editUserProfileService(
      user_id,
      username,
      theme,
      model,
      system_prompt,
    );
    if (!profileData) {
      return res.status(404).json({
        message: "Failed to update the fields",
      });
    }

    res.status(200).json({
      message: "Fields updated successfully",
      profileData,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const getUserProfileSettingsController = async (
  req: Request,
  res: Response,
) => {
  try {
    const user_id = req.user?.id;

    if (typeof user_id !== "string" || !user_id.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }

    const profileData = await userProfileSettingService(user_id);
    if (!profileData) {
      return res.status(404).json({
        message: "No settings exists for this user",
      });
    }

    return res.status(200).json({
      message: "Setting fetched Successfully",
      profileData,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
