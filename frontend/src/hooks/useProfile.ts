import { loginUserProfile, signupUserProfile } from "@/api/profile.api";
import type { LOGIN_DATA } from "@/types/auth.types";
import { useState } from "react";

const useProfile = () => {
  const [profileData, setProfileData] = useState<LOGIN_DATA | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState("");

  async function userSignup(name: string, email: string, password: string) {
    try {
      setLoading(true);
      setError("");
      const response = await signupUserProfile(name, email, password);
      setProfileData(response.userData);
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
  async function userLogin(email: string, password: string) {
    try {
      setLoading(true);
      setError("");
      const response = await loginUserProfile(email, password);
      setProfileData(response.userData);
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

  return {
    profileData,
    loading,
    error,
    userSignup,
    userLogin,
  };
};

export default useProfile;
