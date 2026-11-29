type Env = Record<string, string | undefined>;

/** Preview uses a new namespace so archived synthetic intents are never replayed
 * or decrypted with a replacement test key. Production paths stay unchanged. */
export function contactInboxPrefix(env: Env = process.env): string {
  return env.VERCEL_ENV === "preview" ? "contact-inbox-preview-pr96-v1/" : "contact-inbox-v1/";
}

/** Preview is closed until its owner has verified independent provider targets
 * and credentials. The opt-in is an operational assertion, not proof of isolation.
 * Never use a request hostname/header to choose the credential environment. */
export function contactEnvironmentAllowed(env: Env = process.env): boolean {
  if (env.VERCEL_ENV === "production") return true;
  if (env.VERCEL_ENV === "preview") {
    return env.CONTACT_PREVIEW_ISOLATION_CONFIRMED === "1" &&
      env.CONTACT_DURABLE_INBOX === "1" &&
      ["CONTACT_DATABASE_URL", "CONTACT_INBOX_BLOB_TOKEN", "CONTACT_INBOX_ENCRYPTION_KEY",
        "CONTACT_EMAIL_TO", "CONTACT_PREVIEW_RESEND_API_KEY", "CONTACT_PREVIEW_EMAIL_FROM"].every(key => !!env[key]?.trim());
  }
  // Local development remains available; unknown hosted environments fail closed.
  return env.VERCEL !== "1" && (!env.VERCEL_ENV || env.VERCEL_ENV === "development");
}

