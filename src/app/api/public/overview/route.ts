import { NextResponse } from "next/server";
import { getPublicPageData } from "@/lib/publicData";

export async function GET() {
  const data = await getPublicPageData();
  return NextResponse.json(data);
}
