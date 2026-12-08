import "server-only";
import type { Post, SocialAccount } from "@prisma/client";
import { db } from "./db";
import { decrypt } from "./crypto";
import { MetaError, getFollowers, publishFacebook, publishInstagram } from "./meta";

/** Publica un post en todas sus redes. Las cuentas demo simulan la publicación. */
export async function publishPost(post: Post): Promise<void> {
  const platforms = post.platforms.split(",").filter(Boolean);
  const accounts = await db.socialAccount.findMany({ where: { brandId: post.brandId, platform: { in: platforms } } });
  await db.post.update({ where: { id: post.id }, data: { status: "publishing" } });

  const ids: Record<string, string> = {};
  const errors: string[] = [];
  for (const platform of platforms) {
    const account = accounts.find((a) => a.platform === platform);
    if (!account) {
      errors.push(`${platform}: no hay cuenta conectada`);
      continue;
    }
    try {
      ids[platform] = await publishTo(account, post);
    } catch (error) {
      errors.push(`${platform}: ${error instanceof Error ? error.message : "error desconocido"}`);
    }
  }

  const ok = Object.keys(ids).length > 0;
  await db.post.update({
    where: { id: post.id },
    data: {
      status: ok ? "published" : "failed",
      publishedAt: ok ? new Date() : null,
      externalIds: JSON.stringify(ids),
      error: errors.length ? errors.join(" · ") : null,
    },
  });
}

async function publishTo(account: SocialAccount, post: Post): Promise<string> {
  if (account.demo) return `demo_${Date.now()}`;
  if (!account.accessTokenEnc) throw new Error("falta el token, vuelve a conectar la cuenta");
  const token = decrypt(account.accessTokenEnc);
  if (account.platform === "instagram") {
    if (!post.mediaUrl) throw new Error("Instagram necesita una imagen (URL pública)");
    return publishInstagram(account.externalId, token, post.caption, post.mediaUrl);
  }
  if (account.platform === "facebook") return publishFacebook(account.externalId, token, post.caption, post.mediaUrl);
  throw new Error("red aún no soportada");
}

/** Publica todos los posts programados cuya hora ya ha llegado. */
export async function publishDuePosts(limit = 20) {
  const due = await db.post.findMany({
    where: { status: "scheduled", scheduledAt: { lte: new Date() }, brand: { autopilotOn: true } },
    orderBy: { scheduledAt: "asc" },
    take: limit,
  });
  for (const post of due) await publishPost(post);
  return due.length;
}

/** Guarda una foto diaria del número de seguidores de cada cuenta. */
export async function snapshotFollowers() {
  const accounts = await db.socialAccount.findMany();
  let done = 0;
  for (const account of accounts) {
    try {
      let followers = account.followers;
      if (account.demo) {
        followers += Math.floor(Math.random() * 40) + 5;
      } else if (account.accessTokenEnc) {
        followers = await getFollowers(account.externalId, decrypt(account.accessTokenEnc));
      }
      await db.$transaction([
        db.socialAccount.update({ where: { id: account.id }, data: { followers } }),
        db.followerSnapshot.create({ data: { accountId: account.id, followers } }),
      ]);
      done++;
    } catch (error) {
      if (!(error instanceof MetaError)) throw error;
      console.error(`No se pudieron leer los seguidores de ${account.username}: ${error.message}`);
    }
  }
  return done;
}
