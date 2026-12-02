/**
 * Central feature switches. They read the public env vars so a deployment can
 * turn features on later without touching component code:
 *
 *   NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED=true
 *   NEXT_PUBLIC_EMAIL_VERIFICATION_ENABLED=true
 *   NEXT_PUBLIC_PAYMENTS_ENABLED=true
 *
 * Remember to redeploy after changing any NEXT_PUBLIC_* value.
 */
export const FEATURES = {
  googleLogin: process.env.NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED === "true",
  emailVerification:
    process.env.NEXT_PUBLIC_EMAIL_VERIFICATION_ENABLED === "true",
  payments: process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true",
  darkMode: process.env.NEXT_PUBLIC_DARK_MODE_ENABLED === "true",
} as const;
