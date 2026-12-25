import type { USER_PROFILE } from "@/types/setting.types";

const BASE_URL = "http://localhost:4000";

export const getUserProfileData = async (): Promise<USER_PROFILE> => {
  const response = await fetch(`${BASE_URL}/settings`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    throw new Error("Failed to fetch user profile data");
  }
  return response.json();
};

export const editUserProfileData = async (username?: string, theme?: string, model?: string): Promise<USER_PROFILE> => {
  const response = await fetch(`${BASE_URL}/settings`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({username, theme, model}),
  });
  if(!response.ok){
    throw new Error("Failed to update User Profile");
  }
  return response.json()
};
