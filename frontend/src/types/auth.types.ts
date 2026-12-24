
export type SIGN_UP_DATA = {
  name: string;
  email: string;
  id: string;
  created_at: string;
};

export type SIGN_UP_RESPONSE = {
  message: string;
  userData: SIGN_UP_DATA;
};

export type LOGIN_DATA = {
  name: string;
  email: string;
  id: string;
};

export type LOGIN_RESPONSE = {
  message: string;
  userData: LOGIN_DATA;
};
