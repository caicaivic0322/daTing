import { NextRequest, NextResponse } from "next/server";

import { jsonError } from "@/app/api/_utils";
import { getRepository } from "@/lib/server/repository-adapter";
import type { SwipeAction } from "@/lib/types";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    actorUserId?: string;
    targetUserId?: string;
    action?: SwipeAction;
  };

  if (!body.actorUserId || !body.targetUserId || !body.action) {
    return jsonError("actorUserId, targetUserId, and action are required");
  }

  try {
    return NextResponse.json(
      await getRepository().recordSwipe({
        actorUserId: body.actorUserId,
        targetUserId: body.targetUserId,
        action: body.action
      })
    );
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to save swipe");
  }
}
