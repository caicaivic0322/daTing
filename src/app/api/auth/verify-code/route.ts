import { NextRequest, NextResponse } from "next/server";

import { jsonError } from "@/app/api/_utils";
import { getRepository } from "@/lib/server/repository-adapter";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const phone = String(body.phone ?? "").trim();
  const code = String(body.code ?? "").trim();

  if (!phone || !code) {
    return jsonError("Phone and code are required");
  }

  try {
    const result = await getRepository().verifyCode(phone, code);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Verification failed", 401);
  }
}
