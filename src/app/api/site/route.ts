import { NextResponse } from "next/server";
import { getSiteData } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getSiteData();
  return NextResponse.json(data);
}
