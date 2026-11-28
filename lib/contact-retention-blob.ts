import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { get, put, list } from "@vercel/blob";
import type { Entry } from "./contact-inbox-core";
import type { RetentionStore, RetentionState } from "./contact-retention";

const prefix = "contact-inbox-v1/";
/** Administrative client only. Never imported by a route or scheduled worker. */
export function retentionBlob(env: Record<string, string | undefined> = process.env, sdk = { get, put, list }, sanitizeProjection: RetentionStore["sanitizeProjection"] = async () => { throw new Error("projection-maintenance-unconfigured"); }) {
  const token = env.CONTACT_INBOX_BLOB_TOKEN;
  const encoded = env.CONTACT_INBOX_ENCRYPTION_KEY;
  if (!token || !encoded || !/^[a-f0-9]{64}$/i.test(encoded)) throw new Error("retention-unconfigured");
  if (token === env.BLOB_READ_WRITE_TOKEN) throw new Error("independent-store-required");
  const key = Buffer.from(encoded, "hex");
  // A reviewed plan cannot be applied to another credential/store or encryption key.
  const target = createHash("sha256").update(JSON.stringify([prefix, token, encoded])).digest("hex");
  const read = async <T>(path: string) => {
    if (!/^(intents|receipts)\/[a-f0-9]{64}\.json$/.test(path)) throw new Error("invalid-path");
    const response = await sdk.get(prefix + path, { access: "private", token, useCache: false });
    if (!response) return null;
    if (response.statusCode !== 200 || !response.stream || !response.blob.etag) throw new Error("unconfirmed-read");
    const envelope = JSON.parse(await new Response(response.stream).text());
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(envelope.iv, "base64"));
    decipher.setAAD(Buffer.from(prefix + path));
    decipher.setAuthTag(Buffer.from(envelope.tag, "base64"));
    const value = JSON.parse(Buffer.concat([decipher.update(Buffer.from(envelope.data, "base64")), decipher.final()]).toString("utf8")) as T;
    return { value, etag: response.blob.etag };
  };
  const store: RetentionStore = {
    async sanitizeProjection(id, service) {
      if (env.CONTACT_RETENTION_WRITE_TARGET !== target) throw new Error("retention-writes-disabled");
      await sanitizeProjection(id, service);
    },
    read: path => read<Entry & { retentionState?: RetentionState }>(path),
    async receipt(id) { return (await read<{ receipt: string; confirmedAt: string }>(`receipts/${id}.json`))?.value ?? null; },
    async paths() {
      const paths: string[] = [];
      let cursor: string | undefined;
      do {
        const page = await sdk.list({ token, prefix: prefix + "intents/", cursor, limit: 1000 });
        paths.push(...page.blobs.map(b => b.pathname.slice(prefix.length)));
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
      return paths;
    },
    async replace(path, value, etag) {
      if (env.CONTACT_RETENTION_WRITE_TARGET !== target) throw new Error("retention-writes-disabled");
      if (!/^intents\/[a-f0-9]{64}\.json$/.test(path) || !etag) throw new Error("invalid-replacement");
      const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", key, iv);
      cipher.setAAD(Buffer.from(prefix + path));
      const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
      const envelope = JSON.stringify({ iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64") });
      // Never delete the object: atomic replacement leaves the anti-replay marker in place.
      await sdk.put(prefix + path, envelope, { token, access: "private", addRandomSuffix: false, allowOverwrite: true, ifMatch: etag, cacheControlMaxAge: 60, contentType: "application/json" });
    },
  };
  return { store, target };
}
