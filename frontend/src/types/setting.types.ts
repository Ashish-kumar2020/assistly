export type PROFILE_DATA = {
  id: string;
  user_id: string;
  theme: "dark" | "light";
  model: string;
  username: string;
  email: string;
};

export type USER_PROFILE = {
  message: string;
  profileData: PROFILE_DATA;
};


