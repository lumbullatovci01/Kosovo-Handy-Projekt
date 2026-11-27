import * as webpush from "web-push";
import { neon } from "@neondatabase/serverless";
import { getAdminLogins } from "@/lib/admin";

type Payload = { title: string; body: string; url: string };

let configured = false;

function configure() {
  if (configured) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!pub || !priv || !subject) {
    console.error("push: VAPID env variables missing");
    return false;
  }
  webpush.setVapidDetails(subject, pub, priv);
  configured = true;
  return true;
}

function short(text: string, max: number) {
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

export async function notifyNewRequest(
  handymanId: number,
  r: { name: string; phone: string; city: string; description: string }
) {
  try {
    if (!configure()) return;
    const sql = neon(process.env.DATABASE_URL!);

    const hRows = await sql`SELECT name, owner_login FROM handymen WHERE id = ${handymanId}`;
    const h = hRows[0];
    if (!h) return;

    const ownerLogin = h.owner_login ? String(h.owner_login).toLowerCase() : null;
    const admins = getAdminLogins();

    const subs = await sql`
      SELECT owner_login, endpoint, p256dh, auth FROM push_subscriptions
    `;

    const details = `${r.name} (${r.city}) ${r.phone}: ${short(r.description, 80)}`;

    const ownerPayload: Payload = {
      title: "Kerkese e re per ty",
      body: details,
      url: `/puntori/${handymanId}/kerkesat`,
    };
    const adminPayload: Payload = {
      title: `Kerkese e re: ${h.name}`,
      body: details,
      url: "/admin/kerkesat",
    };

    console.log(`push: ${subs.length} subscription(s) in total`);

    await Promise.all(
      subs.map(async (s) => {
        const login = String(s.owner_login).toLowerCase();
        let payload: Payload | null = null;
        if (ownerLogin && login === ownerLogin) payload = ownerPayload;
        else if (admins.includes(login)) payload = adminPayload;
        if (!payload) return;

        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            JSON.stringify(payload)
          );
          console.log("push: sent OK to", login);
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode;
          console.error("push: send failed, status", status, (err as Error).message);
          if (status === 404 || status === 410) {
            await sql`DELETE FROM push_subscriptions WHERE endpoint = ${s.endpoint}`;
          }
        }
      })
    );
  } catch (err) {
    console.error("notifyNewRequest failed:", err);
  }
}