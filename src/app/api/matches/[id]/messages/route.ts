import { NextRequest, NextResponse } from "next/server";

import { jsonError } from "@/app/api/_utils";
import { getRepository } from "@/lib/server/repository-adapter";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const userId = request.nextUrl.searchParams.get("userId") ?? undefined;

  try {
    return NextResponse.json({ items: await getRepository().listMessages(id, userId) });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to load messages", 404);
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json()) as {
    senderUserId?: string;
    content?: string;
  };

  if (!body.senderUserId || !body.content) {
    return jsonError("senderUserId and content are required");
  }

  try {
    return NextResponse.json(
      await getRepository().createMessage({
        matchId: id,
        senderUserId: body.senderUserId,
        content: body.content
      })
    );
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to create message");
  }
}
