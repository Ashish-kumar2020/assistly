import type { LOGIN_RESPONSE, SIGN_UP_RESPONSE } from "@/types/auth.types";

const BASE_URL = "http://localhost:4000";

export const signupUserProfile = async (
  name: string,
  email: string,
  password: string,
): Promise<SIGN_UP_RESPONSE> => {
  const response = await fetch(`${BASE_URL}/user/register`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });
  if (!response.ok) {
    throw new Error("Failed to Signup");
  }
  return response.json();
};

export const loginUserProfile = async (email: string, password: string) : Promise<LOGIN_RESPONSE>=> {
  const response = await fetch(`${BASE_URL}/user/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    throw new Error("Failed to Login");
  }
  return response.json();
};
