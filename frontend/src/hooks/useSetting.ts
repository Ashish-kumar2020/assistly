import { editUserProfileData, getUserProfileData } from "@/api/setting.api";
import type { PROFILE_DATA } from "@/types/setting.types";
import { useEffect, useState } from "react";

const useSetting = () => {
  const [settingsData, setSettingsData] = useState<PROFILE_DATA | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState("");

  async function getProfileData() {
    try {
      setLoading(true);
      setError("");

      const response = await getUserProfileData();
      setSettingsData(response.profileData);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
        throw error;
      }

      setError("Something went wrong");
      throw new Error("Something went wrong", { cause: error });
    } finally {
      setLoading(false);
    }
  }

  async function editProfileData(username?: string, theme?: string, model?: string) {
    try {
      setLoading(true);
      setError("");
      const response = await editUserProfileData(username, theme, model);
      setSettingsData(response.profileData);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
        throw error;
      }

      setError("Something went wrong");
      throw new Error("Something went wrong", { cause: error });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getProfileData()
  },[])

  return {
    settingsData,
    loading,
    error,
    getProfileData,
    editProfileData
  };
};

export default useSetting;
