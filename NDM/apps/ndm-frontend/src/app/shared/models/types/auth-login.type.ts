export type AuthLogin = {
  login: string;
  password: string;
};

export type RefreshResponse = {
  access_token: string;
  token_type: string;
  expires_in: string;
};
