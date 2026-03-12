import { NextRequest, NextResponse } from "next/server";

import { jsonError } from "@/app/api/_utils";
import { getRepository } from "@/lib/server/repository-adapter";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const phone = String(body.phone ?? "").trim();

  if (!phone) {
    return jsonError("Phone is required");
  }

  const result = await getRepository().sendCode(phone);

  return NextResponse.json({
    ok: true,
    ...result
  });
}
