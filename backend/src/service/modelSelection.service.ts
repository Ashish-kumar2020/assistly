
import pool from "../config/db.js";

// -------------------- TYPES --------------------

export interface OllamaModel {
  name: string;
  model: string;
  size: number;
  modified_at: string;
  digest: string;
  details: {
    parent_model: string;
    format: string;
    family: string;
    families: string[] | null;
    parameter_size: string;
    quantization_level: string;
  };
}

interface OllamaTagsResponse {
  models: OllamaModel[];
}

export type OllamaErrorCode =
  | "OLLAMA_UNAVAILABLE"
  | "OLLAMA_TIMEOUT"
  | "OLLAMA_HTTP_ERROR"
  | "OLLAMA_ABORTED"
  | "OLLAMA_INVALID_RESPONSE"
  | "MODEL_NOT_INSTALLED";

export class OllamaServiceError extends Error {
  constructor(
    public code: OllamaErrorCode,
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "OllamaServiceError";
  }
}

const OLLAMA_BASE_URL =
  process.env.OLLAMA_BASE_URL || "http://localhost:11434/api/tags";

// -------------------- RESPONSE VALIDATION --------------------

const isOllamaTagsResponse = (
  data: unknown,
): data is OllamaTagsResponse => {
  if (typeof data !== "object" || data === null) return false;

  const models = (data as Record<string, unknown>).models;

  if (!Array.isArray(models)) return false;

  return models.every(
    (model) =>
      typeof model === "object" &&
      model !== null &&
      typeof (model as Record<string, unknown>).name === "string" &&
      typeof (model as Record<string, unknown>).model === "string" &&
      typeof (model as Record<string, unknown>).size === "number",
  );
};

// -------------------- GET INSTALLED MODELS --------------------

export const getInstalledModels = async (
  signal?: AbortSignal,
  timeoutMs = 5000,
): Promise<OllamaModel[]> => {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);

  const combinedSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  try {
    console.log("Ollama URL:", `${OLLAMA_BASE_URL}`);
    const response = await fetch(`${OLLAMA_BASE_URL}`, {
      signal: combinedSignal,
    });

    if (!response.ok) {
      throw new OllamaServiceError(
        "OLLAMA_HTTP_ERROR",
        `Ollama returned HTTP ${response.status}.`,
        response.status,
      );
    }

    let data: unknown;

    try {
      data = await response.json();
    } catch {
      throw new OllamaServiceError(
        "OLLAMA_INVALID_RESPONSE",
        "Ollama returned invalid JSON.",
      );
    }

    if (!isOllamaTagsResponse(data)) {
      throw new OllamaServiceError(
        "OLLAMA_INVALID_RESPONSE",
        "Ollama returned an unexpected models response.",
      );
    }

    return data.models;
  } catch (error: unknown) {
    if (error instanceof OllamaServiceError) {
      throw error;
    }

    if (signal?.aborted) {
      throw new OllamaServiceError(
        "OLLAMA_ABORTED",
        "Request was cancelled by the caller.",
      );
    }

    if (timeoutSignal.aborted) {
      throw new OllamaServiceError(
        "OLLAMA_TIMEOUT",
        `Ollama request timed out after ${timeoutMs}ms.`,
      );
    }

    throw new OllamaServiceError(
      "OLLAMA_UNAVAILABLE",
      "Unable to connect to Ollama. Please check whether the service is running.",
    );
  }
};

// -------------------- UPDATE SELECTED MODEL --------------------

export const updateSelectedModelService = async (
  user_id: string,
  model: string,
) => {
  const result = await pool.query(
    `UPDATE user_settings
     SET model = $1,
         updated_at = NOW()
     WHERE user_id = $2
     RETURNING user_id, model, updated_at`,
    [model, user_id],
  );

  return result.rows[0] ?? null;
};

// -------------------- GET SELECTED MODEL --------------------

export const getSelectedModelService = async (
  user_id: string,
): Promise<string | null> => {
  const result = await pool.query(
    `SELECT model
     FROM user_settings
     WHERE user_id = $1`,
    [user_id],
  );

  return result.rows[0]?.model ?? null;
};
