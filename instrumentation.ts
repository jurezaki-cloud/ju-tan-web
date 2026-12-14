export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Vercel can roll out different Node.js patches for builds and functions.
    if (process.env.VERCEL === "1") {
      console.info("JU-TAN runtime Node.js", process.version);
    }

    const { assertMailConfig, shouldAssertMailOnBoot } = await import(
      "./lib/mail"
    );

    if (shouldAssertMailOnBoot()) {
      assertMailConfig();
    }
  }

  if (process.env.NEXT_PUBLIC_ENABLE_SENTRY !== "true") {
    return;
  }

  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}
