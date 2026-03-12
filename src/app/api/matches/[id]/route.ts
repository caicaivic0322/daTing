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
    return NextResponse.json({ item: await getRepository().getMatch(id, userId) });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to load match", 404);
  }
}
