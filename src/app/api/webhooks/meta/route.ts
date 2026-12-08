import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { verifySignature } from "@/lib/meta";
import { handleComment, type IncomingComment } from "@/lib/automations";

// Verificación del webhook al configurarlo en el panel de Meta.
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === env.metaVerifyToken()) {
    return new NextResponse(p.get("hub.challenge") ?? "", { status: 200 });
  }
  return new NextResponse("forbidden", { status: 403 });
}

type Change = { field: string; value: Record<string, unknown> };
type Payload = { object: string; entry?: { id: string; changes?: Change[] }[] };

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"))) {
    return new NextResponse("firma no válida", { status: 401 });
  }
  const payload = JSON.parse(raw) as Payload;
  const comments: IncomingComment[] = [];

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const v = change.value;
      // Instagram: object "instagram", field "comments"
      if (payload.object === "instagram" && change.field === "comments") {
        const from = v.from as { id?: string; username?: string } | undefined;
        comments.push({ platform: "instagram", accountExternalId: entry.id, commentId: String(v.id), text: String(v.text ?? ""), fromUsername: from?.username ?? "", fromId: from?.id });
      }
      // Facebook: object "page", field "feed", item "comment", verb "add"
      if (payload.object === "page" && change.field === "feed" && v.item === "comment" && v.verb === "add") {
        const from = v.from as { id?: string; name?: string } | undefined;
        comments.push({ platform: "facebook", accountExternalId: entry.id, commentId: String(v.comment_id), text: String(v.message ?? ""), fromUsername: from?.name ?? "", fromId: from?.id });
      }
    }
  }

  for (const c of comments) await handleComment(c);
  // Meta exige responder 200 rápido; los errores quedan registrados en AutomationEvent.
  return NextResponse.json({ received: comments.length });
}
