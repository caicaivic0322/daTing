import { NextRequest, NextResponse } from "next/server";

import { getUserIdFromRequest, jsonError } from "@/app/api/_utils";
import { getRepository } from "@/lib/server/repository-adapter";

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request.nextUrl);

  if (!userId) {
    return jsonError("userId is required");
  }

  try {
    return NextResponse.json({ items: await getRepository().listMatches(userId) });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to load matches", 404);
  }
}
