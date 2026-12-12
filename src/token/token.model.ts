export type JWTPayload = {
  sub: string;
  email: string;
  token_version: number;
  fullname: string;
  exp: number;
  iat: number;
};
