export function getMailConfig(): { apiKey: string; from: string } | null {
  // Preview must never fall back to production/shared credentials or sender.
  const preview = process.env.VERCEL_ENV === "preview";
  const apiKey = (preview ? process.env.CONTACT_PREVIEW_RESEND_API_KEY : process.env.RESEND_API_KEY)?.trim();
  const from = preview ? process.env.CONTACT_PREVIEW_EMAIL_FROM?.trim() :
    process.env.EMAIL_FROM?.trim() || process.env.FROM_EMAIL?.trim();

  if (!apiKey || !from) {
    return null;
  }
  if (preview && apiKey === process.env.RESEND_API_KEY?.trim()) return null;

  return { apiKey, from };
}

export function shouldAssertMailOnBoot(): boolean {
  if (process.env.VERCEL_ENV === "preview") return false;
  if (process.env.NODE_ENV !== "production") return false;
  return true;
}

export function assertMailConfig(): { apiKey: string; from: string } {
  const config = getMailConfig();

  if (!config) {
    throw new Error(
      "Manjkata RESEND_API_KEY in EMAIL_FROM (ali FROM_EMAIL). Nastavite ju v okolju strežnika.",
    );
  }

  return config;
}
