import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { publishDuePosts, snapshotFollowers } from "@/lib/publisher";

// Llamar cada 5-10 minutos (Vercel Cron, GitHub Actions o un cron del servidor)
// con la cabecera  Authorization: Bearer <CRON_SECRET>.
// Con ?task=snapshot guarda la foto diaria de seguidores (una vez al día).
export async function GET(req: NextRequest) {
  const secret = env.cronSecret();
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("unauthorized", { status: 401 });
  }
  if (req.nextUrl.searchParams.get("task") === "snapshot") {
    return NextResponse.json({ snapshots: await snapshotFollowers() });
  }
  return NextResponse.json({ published: await publishDuePosts() });
}
