import "server-only";
import type { SocialAccount } from "@prisma/client";
import { db } from "./db";
import { decrypt } from "./crypto";
import { privateReply, replyToComment } from "./meta";

export type IncomingComment = {
  platform: "instagram" | "facebook";
  accountExternalId: string; // IG user id o Page id que recibe el comentario
  commentId: string;
  text: string;
  fromUsername: string;
  fromId?: string;
};

function matches(text: string, keyword: string) {
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  return norm(text).split(/[^a-z0-9ñ]+/).includes(norm(keyword.trim()));
}

/**
 * Procesa un comentario entrante en cada marca que tenga conectada esa cuenta
 * (una misma página puede estar en la app del dueño y en la de su agencia).
 */
export async function handleComment(c: IncomingComment, onlyAccountId?: string): Promise<"sent" | "ignored" | "failed"> {
  const accounts = await db.socialAccount.findMany({
    where: { platform: c.platform, externalId: c.accountExternalId, ...(onlyAccountId ? { id: onlyAccountId } : {}) },
  });
  const results = await Promise.all(accounts.map((account) => handleForAccount(account, c)));
  if (results.includes("sent")) return "sent";
  if (results.includes("failed")) return "failed";
  return "ignored";
}

async function handleForAccount(account: SocialAccount, c: IncomingComment): Promise<"sent" | "ignored" | "failed"> {
  if (c.fromId && c.fromId === account.externalId) return "ignored"; // nuestras propias respuestas

  const automations = await db.automation.findMany({ where: { brandId: account.brandId, active: true } });
  const automation = automations.find((a) => matches(c.text, a.keyword));
  if (!automation) return "ignored";

  const already = await db.automationEvent.findUnique({ where: { automationId_commentId: { automationId: automation.id, commentId: c.commentId } } });
  if (already) return "ignored"; // Meta puede reenviar el mismo webhook

  const dm = automation.dmLink ? `${automation.dmMessage}\n\n${automation.dmLink}` : automation.dmMessage;
  try {
    if (!account.demo) {
      if (!account.accessTokenEnc) throw new Error("cuenta sin token, vuelve a conectarla");
      if (account.platform === "instagram" && !account.pageId) throw new Error("cuenta de Instagram sin página vinculada");
      const token = decrypt(account.accessTokenEnc);
      const pageId = account.platform === "instagram" ? account.pageId! : account.externalId;
      await replyToComment(c.platform, c.commentId, token, automation.publicReply);
      await privateReply(pageId, token, c.commentId, dm);
    }
    await db.$transaction([
      db.automationEvent.create({ data: { automationId: automation.id, commentId: c.commentId, fromUsername: c.fromUsername, status: "sent" } }),
      db.automation.update({ where: { id: automation.id }, data: { dmsSent: { increment: 1 } } }),
    ]);
    return "sent";
  } catch (error) {
    await db.automationEvent.create({
      data: {
        automationId: automation.id,
        commentId: c.commentId,
        fromUsername: c.fromUsername,
        status: "failed",
        error: error instanceof Error ? error.message : "error desconocido",
      },
    });
    return "failed";
  }
}
