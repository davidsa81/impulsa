import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env";

// Cliente mínimo de la Graph API de Meta (Facebook + Instagram profesional).
export const GRAPH_VERSION = "v23.0";
const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`;

export const META_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_manage_posts",
  "pages_manage_metadata",
  "pages_messaging",
  "business_management",
  "instagram_basic",
  "instagram_content_publish",
  "instagram_manage_comments",
  "instagram_manage_messages",
  "instagram_manage_insights",
  "read_insights",
];

export class MetaError extends Error {
  constructor(message: string, public code?: number) {
    super(message);
  }
}

async function graph<T>(path: string, init: { method?: "GET" | "POST"; params?: Record<string, string>; body?: unknown } = {}): Promise<T> {
  const url = new URL(`${GRAPH}${path}`);
  for (const [k, v] of Object.entries(init.params ?? {})) url.searchParams.set(k, v);
  const res = await fetch(url, {
    method: init.method ?? "GET",
    headers: init.body ? { "Content-Type": "application/json" } : undefined,
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const json = (await res.json()) as T & { error?: { message: string; code?: number } };
  if (!res.ok || json.error) throw new MetaError(json.error?.message ?? `Error ${res.status} de Meta`, json.error?.code);
  return json;
}

export function oauthUrl(state: string) {
  const url = new URL(`https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`);
  url.searchParams.set("client_id", env.metaAppId()!);
  url.searchParams.set("redirect_uri", `${env.appUrl()}/api/meta/callback`);
  url.searchParams.set("state", state);
  url.searchParams.set("scope", META_SCOPES.join(","));
  url.searchParams.set("response_type", "code");
  return url.toString();
}

/** Intercambia el código OAuth por un token de usuario de larga duración. */
export async function exchangeCode(code: string): Promise<string> {
  const short = await graph<{ access_token: string }>("/oauth/access_token", {
    params: {
      client_id: env.metaAppId()!,
      client_secret: env.metaAppSecret()!,
      redirect_uri: `${env.appUrl()}/api/meta/callback`,
      code,
    },
  });
  const long = await graph<{ access_token: string }>("/oauth/access_token", {
    params: {
      grant_type: "fb_exchange_token",
      client_id: env.metaAppId()!,
      client_secret: env.metaAppSecret()!,
      fb_exchange_token: short.access_token,
    },
  });
  return long.access_token;
}

export type MetaPage = {
  id: string;
  name: string;
  access_token: string;
  followers_count?: number;
  picture?: { data?: { url?: string } };
  instagram_business_account?: { id: string; username: string; followers_count?: number; profile_picture_url?: string };
};

/** Páginas del usuario (con token de página, que no caduca) y su cuenta de Instagram vinculada. */
export async function listPages(userToken: string): Promise<MetaPage[]> {
  const res = await graph<{ data: MetaPage[] }>("/me/accounts", {
    params: {
      access_token: userToken,
      fields: "id,name,access_token,followers_count,picture{url},instagram_business_account{id,username,followers_count,profile_picture_url}",
      limit: "100",
    },
  });
  return res.data;
}

/** Suscribe la página a los webhooks de la app (comentarios y mensajes). */
export async function subscribePage(pageId: string, pageToken: string) {
  await graph(`/${pageId}/subscribed_apps`, {
    method: "POST",
    params: { access_token: pageToken, subscribed_fields: "feed,messages" },
  });
}

export async function getFollowers(externalId: string, token: string): Promise<number> {
  const res = await graph<{ followers_count?: number }>(`/${externalId}`, { params: { access_token: token, fields: "followers_count" } });
  return res.followers_count ?? 0;
}

/** Publica en Instagram: crea el contenedor y lo publica. Instagram exige imagen. */
export async function publishInstagram(igUserId: string, token: string, caption: string, imageUrl: string): Promise<string> {
  const container = await graph<{ id: string }>(`/${igUserId}/media`, {
    method: "POST",
    params: { access_token: token, image_url: imageUrl, caption },
  });
  const published = await graph<{ id: string }>(`/${igUserId}/media_publish`, {
    method: "POST",
    params: { access_token: token, creation_id: container.id },
  });
  return published.id;
}

export async function publishFacebook(pageId: string, token: string, caption: string, imageUrl?: string | null): Promise<string> {
  if (imageUrl) {
    const res = await graph<{ id: string; post_id?: string }>(`/${pageId}/photos`, {
      method: "POST",
      params: { access_token: token, url: imageUrl, caption },
    });
    return res.post_id ?? res.id;
  }
  const res = await graph<{ id: string }>(`/${pageId}/feed`, { method: "POST", params: { access_token: token, message: caption } });
  return res.id;
}

/** Responde en público a un comentario. */
export async function replyToComment(platform: string, commentId: string, token: string, message: string) {
  const path = platform === "instagram" ? `/${commentId}/replies` : `/${commentId}/comments`;
  await graph(path, { method: "POST", params: { access_token: token, message } });
}

/** Respuesta privada (DM) a quien comentó. Meta permite una por comentario, en los 7 días siguientes. */
export async function privateReply(pageId: string, token: string, commentId: string, text: string) {
  await graph(`/${pageId}/messages`, {
    method: "POST",
    params: { access_token: token },
    body: { recipient: { comment_id: commentId }, message: { text } },
  });
}

/** Verifica la firma X-Hub-Signature-256 de un webhook de Meta. */
export function verifySignature(rawBody: string, header: string | null): boolean {
  const secret = env.metaAppSecret();
  if (!secret || !header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(header.slice(7), "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
