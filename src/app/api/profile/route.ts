import { NextRequest, NextResponse } from "next/server";

import { getUserIdFromRequest, jsonError } from "@/app/api/_utils";
import { getRepository } from "@/lib/server/repository-adapter";
import type { Preference, Profile, ProfileMedia } from "@/lib/types";

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request.nextUrl);

  if (!userId) {
    return jsonError("userId is required");
  }

  try {
    return NextResponse.json(await getRepository().getProfile(userId));
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to load profile", 404);
  }
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    profile?: Profile;
    preference?: Preference;
    media?: ProfileMedia[];
  };

  if (!body.profile || !body.preference) {
    return jsonError("profile and preference are required");
  }

  try {
    return NextResponse.json(
      await getRepository().saveProfile({
        profile: body.profile,
        preference: body.preference,
        media: body.media
      })
    );
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to save profile");
  }
}
