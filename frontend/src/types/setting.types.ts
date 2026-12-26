export type PROFILE_DATA = {
  id: string;
  user_id: string;
  theme: "dark" | "light";
  model: string;
  username: string;
  email: string;
  system_prompt: string
};

export type USER_PROFILE = {
  message: string;
  profileData: PROFILE_DATA;
};


export type OllamaModel = {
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
};