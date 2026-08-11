import { UserRole } from '../enums/user-role.enum';

export type UserLoginResponse = AccessToken & {
  user: User;
};

export type User = {
  email: string;
  id: string;
  login: string;
  role: UserRole;
};

export type UserCreate = {
  email: string;
  login: string;
  role: UserRole;
  password: string;
};

export type UserResponse = User;

type AccessToken = {
  access_token: string;
  expires_in: string;
  token_type: 'Bearer';
};

export type FilterUser = {
  domain: string[];
  role: string[];
};

export type ParamTypeUser = (string | number | boolean)[] | string;
