import { NextRequest, NextResponse } from "next/server";
import { getClearSessionCookieConfig } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const isHttps =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";
  const res = NextResponse.json({ loggedOut: true });
  res.cookies.set(getClearSessionCookieConfig(isHttps));
  return res;
}
