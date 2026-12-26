
import {
  editUserProfileData,
  getAllOllamaModels,
  getSelectedModel,
  getUserProfileData,
  updateSelectedModel,
} from "@/api/setting.api";

import type {
  OllamaModel,
  PROFILE_DATA,
} from "@/types/setting.types";

import { useEffect, useRef, useState } from "react";

const useSetting = () => {
  const [settingsData, setSettingsData] = useState<PROFILE_DATA | null>(null);

  const [availableModels, setAvailableModels] = useState<OllamaModel[]>([]);

  const [selectedModel, setSelectedModel] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);

  const [error, setError] = useState("");

  // Track concurrent API requests
  const activeRequests = useRef(0);

  const startLoading = () => {
    activeRequests.current += 1;
    setLoading(true);
  };

  const stopLoading = () => {
    activeRequests.current = Math.max(0, activeRequests.current - 1);

    if (activeRequests.current === 0) {
      setLoading(false);
    }
  };

  async function getProfileData() {
    try {
      startLoading();
      setError("");

      const response = await getUserProfileData();
      setSettingsData(response.profileData);
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message);
        throw error;
      }

      setError("Something went wrong");
      throw new Error("Something went wrong", { cause: error });
    } finally {
      stopLoading();
    }
  }

  async function editProfileData(
    username?: string,
    theme?: string,
    model?: string,
    system_prompt?: string
  ) {
    try {
      startLoading();
      setError("");

      const response = await editUserProfileData(username, theme, model,system_prompt);
      setSettingsData(response.profileData);
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message);
        throw error;
      }

      setError("Something went wrong");
      throw new Error("Something went wrong", { cause: error });
    } finally {
      stopLoading();
    }
  }

  async function availableModelsForUser() {
    try {
      startLoading();
      setError("");

      const response = await getAllOllamaModels();
      setAvailableModels(response.models);
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message);
        throw error;
      }

      setError("Something went wrong");
      throw new Error("Something went wrong", { cause: error });
    } finally {
      stopLoading();
    }
  }

  async function updateCurrModel(model: string) {
    try {
      startLoading();
      setError("");

      const response = await updateSelectedModel(model);
      setSelectedModel(response.selectedModel);
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message);
        throw error;
      }

      setError("Something went wrong");
      throw new Error("Something went wrong", { cause: error });
    } finally {
      stopLoading();
    }
  }

  async function getUserSelectedModel() {
    try {
      startLoading();
      setError("");

      const response = await getSelectedModel();
      setSelectedModel(response.selectedModel);
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message);
        throw error;
      }

      setError("Something went wrong");
      throw new Error("Something went wrong", { cause: error });
    } finally {
      stopLoading();
    }
  }

  useEffect(() => {
    const initializeSettings = async () => {
      const results = await Promise.allSettled([
        getProfileData(),
        getUserSelectedModel(),
        availableModelsForUser(),
      ]);

      results.forEach((result) => {
        if (result.status === "rejected") {
          console.error(
            "Settings initialization failed:",
            result.reason,
          );
        }
      });
    };

    initializeSettings();
  }, []);

  return {
    settingsData,
    loading,
    error,
    getProfileData,
    editProfileData,
    availableModelsForUser,
    availableModels,
    selectedModel,
    updateCurrModel,
    getUserSelectedModel,
  };
};

export default useSetting;
