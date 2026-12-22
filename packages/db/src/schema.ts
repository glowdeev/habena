// Define the application tables in this file. Better Auth owns the user,
// session, account, and verification tables in `auth-schema.ts`, which
// `pnpm auth:generate` writes. Do not edit that file by hand.
export { account, session, user, verification } from "./auth-schema";
