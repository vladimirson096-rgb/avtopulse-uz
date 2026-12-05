import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSiteData, getSql } from "@/lib/db";
import type { ServiceItem, SiteContentMap } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await getSiteData();
  return NextResponse.json(data);
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 500 });
  }

  try {
    const body = await req.json();
    const content = body?.content as Partial<SiteContentMap> | undefined;
    const services = body?.services as ServiceItem[] | undefined;

    if (content) {
      for (const [key, value] of Object.entries(content)) {
        if (typeof value === "string") {
          await sql`
            INSERT INTO site_content (key, value, updated_at)
            VALUES (${key}, ${value}, NOW())
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
          `;
        }
      }
    }

    if (Array.isArray(services)) {
      for (const srv of services) {
        if (!srv.id) continue;
        const price = Math.max(0, Math.round(Number(srv.priceUzs) || 0));
        await sql`
          UPDATE services
          SET title = ${srv.title}, description = ${srv.description}, price_uzs = ${price}, updated_at = NOW()
          WHERE id = ${srv.id}
        `;
      }
    }

    const updated = await getSiteData();
    return NextResponse.json({ ok: true, ...updated });
  } catch (err) {
    console.error("Failed updating admin content:", err);
    return NextResponse.json({ error: "Ошибка сохранения контента" }, { status: 500 });
  }
}
