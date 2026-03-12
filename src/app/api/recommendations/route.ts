import { NextRequest, NextResponse } from "next/server";

import { getUserIdFromRequest, jsonError } from "@/app/api/_utils";
import { getRepository } from "@/lib/server/repository-adapter";

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request.nextUrl);

  if (!userId) {
    return jsonError("userId is required");
  }

  try {
    const repository = getRepository();
    return NextResponse.json({
      limits: await repository.getLimits(),
      ...(await repository.getRecommendations(userId))
    });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to load recommendations", 404);
  }
}
