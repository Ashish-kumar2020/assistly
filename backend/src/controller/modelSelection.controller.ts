
import type { Request, Response } from "express";

import {
  getInstalledModels,
  updateSelectedModelService,
  getSelectedModelService,
  OllamaServiceError,
} from "../service/modelSelection.service.js";

import type {
  OllamaErrorCode,
} from "../service/modelSelection.service.js";

// -------------------- ERROR MAPPING --------------------

const statusCode: Record<OllamaErrorCode, number> = {
  OLLAMA_UNAVAILABLE: 503,
  OLLAMA_TIMEOUT: 504,
  OLLAMA_HTTP_ERROR: 502,
  OLLAMA_INVALID_RESPONSE: 502,
  OLLAMA_ABORTED: 499,
  MODEL_NOT_INSTALLED: 400,
};

// -------------------- GET ALL INSTALLED MODELS --------------------

export const getAllOllamaModelsName = async (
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

    const models = await getInstalledModels();

    return res.status(200).json({
      message: "Model list fetched successfully",
      models,
    });
  } catch (error: unknown) {
    console.error("Get Ollama models error:", error);

    if (error instanceof OllamaServiceError) {
      return res.status(statusCode[error.code]).json({
        message: error.message,
        code: error.code,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// -------------------- UPDATE SELECTED MODEL --------------------

export const updateSelectedModel = async (
  req: Request,
  res: Response,
) => {
  try {
    const user_id = req.user?.id;
    const { model } = req.body;

    if (typeof user_id !== "string" || !user_id.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }

    if (typeof model !== "string" || !model.trim()) {
      return res.status(400).json({
        message: "Valid model name is required",
      });
    }

    const requestedModel = model.trim();

    // Verify that the model is installed in Ollama.
    const installedModels = await getInstalledModels();

    const isModelAvailable = installedModels.some(
      (installedModel) => installedModel.name === requestedModel,
    );

    if (!isModelAvailable) {
      return res.status(400).json({
        message: "Selected model is not installed in Ollama",
        code: "MODEL_NOT_INSTALLED",
      });
    }

    // Save the selected model in PostgreSQL.
    const updatedModel = await updateSelectedModelService(
      user_id,
      requestedModel,
    );

    if (!updatedModel) {
      return res.status(404).json({
        message: "User settings not found",
      });
    }

    return res.status(200).json({
      message: "Model updated successfully",
      selectedModel: updatedModel.model,
    });
  } catch (error: unknown) {
    console.error("Update selected model error:", error);

    if (error instanceof OllamaServiceError) {
      return res.status(statusCode[error.code]).json({
        message: error.message,
        code: error.code,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// -------------------- GET USER'S SELECTED MODEL --------------------

export const getSelectedModel = async (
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

    const selectedModel = await getSelectedModelService(user_id);

    if (!selectedModel) {
      return res.status(404).json({
        message: "No selected model found",
      });
    }

    return res.status(200).json({
      message: "Selected model fetched successfully",
      selectedModel,
    });
  } catch (error: unknown) {
    console.error("Get selected model error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
