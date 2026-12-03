import "server-only";

// The hosted test sign-in (api/test-login, POST): on only while the TEST_LOGIN_PASSCODE secret is
// set to a passcode of at least 12 characters. Remove the secret before real users arrive.
export const passcodeLoginEnabled = () => (process.env.TEST_LOGIN_PASSCODE ?? "").length >= 12;

// The localhost-only test sign-in for development (E2E_LOGIN=on, npm run dev).
export const localTestLoginEnabled = () => process.env.E2E_LOGIN === "on" && process.env.NODE_ENV === "development";
