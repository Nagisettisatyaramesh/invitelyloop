import { createAuthClient } from "better-auth/react";
import { adminClient, emailOTPClient } from "better-auth/client/plugins";

// The browser side of sign-in (same origin, so no base URL is needed).
export const authClient = createAuthClient({ plugins: [adminClient(), emailOTPClient()] });
