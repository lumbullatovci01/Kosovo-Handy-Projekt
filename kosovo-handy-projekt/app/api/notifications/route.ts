import { neon } from "@neondatabase/serverless";
import { NextRequest } from "next/server";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  const login = (session?.user as { login?: string } | undefined)?.login;
  if (!login) return Response.json({ notifications: [], unread: 0 });

  const sql = neon(process.env.DATABASE_URL!);
  const notifications = await sql`
    SELECT id, title, message, href, is_read, created_at
    FROM notifications
    WHERE LOWER(owner_login) = ${login.toLowerCase()}
    ORDER BY created_at DESC
    LIMIT 20
  `;
  const [count] = await sql`
    SELECT COUNT(*)::int AS unread
    FROM notifications
    WHERE LOWER(owner_login) = ${login.toLowerCase()}
      AND is_read = FALSE
  `;
  const unread = count?.unread ?? 0;
  return Response.json({ notifications, unread });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  const login = (session?.user as { login?: string } | undefined)?.login;
  if (!login) return Response.json({ ok: false }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const sql = neon(process.env.DATABASE_URL!);
  if (body.action === "read-all") {
    await sql`
      UPDATE notifications
      SET is_read = TRUE
      WHERE LOWER(owner_login) = ${login.toLowerCase()}
    `;
  } else if (typeof body.id === "number") {
    await sql`
      UPDATE notifications
      SET is_read = TRUE
      WHERE id = ${body.id}
        AND LOWER(owner_login) = ${login.toLowerCase()}
    `;
  } else {
    return Response.json({ ok: false }, { status: 400 });
  }
  return Response.json({ ok: true });
}
