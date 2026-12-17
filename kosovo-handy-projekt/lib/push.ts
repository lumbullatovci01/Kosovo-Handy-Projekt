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
    const adminRows = await sql`SELECT email FROM customers WHERE role = 'admin'`;
    const admins = [
      ...new Set([
        ...getAdminLogins().map((login) => login.toLowerCase()),
        ...adminRows.map((row) => `admin:${String(row.email).toLowerCase()}`),
      ]),
    ];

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

    if (ownerLogin) {
      await sql`
        INSERT INTO notifications (owner_login, title, message, href)
        VALUES (${ownerLogin}, ${"Kerkese e re per ty"},
          ${details}, ${`/puntori/${handymanId}/kerkesat`})
      `;
    }
    for (const adminLogin of admins) {
      await sql`
        INSERT INTO notifications (owner_login, title, message, href)
        SELECT ${adminLogin.toLowerCase()}, ${`Kerkese e re: ${h.name}`},
          ${details}, ${"/admin/kerkesat"}
        WHERE NOT EXISTS (
          SELECT 1 FROM notifications
          WHERE owner_login = ${adminLogin.toLowerCase()}
            AND title = ${`Kerkese e re: ${h.name}`}
            AND message = ${details}
            AND created_at > NOW() - INTERVAL '10 seconds'
        )
      `;
    }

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

export async function notifyRequestStatus(
  requestId: number,
  status: "e_re" | "ne_proces" | "e_perfunduar"
) {
  try {
    if (!configure()) return;
    const sql = neon(process.env.DATABASE_URL!);
    const rows = await sql`
      SELECT r.client_login, h.name AS handyman_name
      FROM requests r
      JOIN handymen h ON h.id = r.handyman_id
      WHERE r.id = ${requestId}
    `;
    const request = rows[0];
    if (!request?.client_login) return;

    const login = String(request.client_login).toLowerCase();
    const subs = await sql`
      SELECT endpoint, p256dh, auth
      FROM push_subscriptions
      WHERE LOWER(owner_login) = ${login}
    `;
    const labels = {
      e_re: "Kerkesa jote u regjistrua",
      ne_proces: "Puntori po punon per kerkesen tende",
      e_perfunduar: "Kerkesa jote u perfundua",
    };
    const payload: Payload = {
      title: labels[status],
      body: `${request.handyman_name} · ${labels[status].toLowerCase()}.`,
      url: "/",
    };

    await sql`
      INSERT INTO notifications (owner_login, title, message, href)
      VALUES (${login}, ${payload.title}, ${payload.body}, ${"/"})
    `;

    await Promise.all(
      subs.map(async (s) => {
        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            JSON.stringify(payload)
          );
        } catch (err) {
          const statusCode = (err as { statusCode?: number }).statusCode;
          console.error(
            "push: status send failed",
            statusCode,
            (err as Error).message
          );
          if (statusCode === 404 || statusCode === 410) {
            await sql`DELETE FROM push_subscriptions WHERE endpoint = ${s.endpoint}`;
          }
        }

      })
    );
  } catch (err) {
    console.error("notifyRequestStatus failed:", err);
  }
}

export async function sendTestPush(login: string) {
  if (!configure()) return { ok: false, reason: "config" as const };

  const sql = neon(process.env.DATABASE_URL!);
  const subscriptions = await sql`
    SELECT endpoint, p256dh, auth
    FROM push_subscriptions
    WHERE LOWER(owner_login) = ${login.toLowerCase()}
  `;
  if (subscriptions.length === 0) {
    return { ok: false, reason: "subscription" as const };
  }

  const results = await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          JSON.stringify({
            title: "Push-i po funksionon",
            body: "Ky eshte nje njoftim prove nga Kosovo Handy.",
            url: "/",
          } satisfies Payload)
        );
        return true;
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        console.error(
          "push: test send failed",
          statusCode,
          (error as Error).message
        );
        if (statusCode === 404 || statusCode === 410) {
          await sql`DELETE FROM push_subscriptions WHERE endpoint = ${subscription.endpoint}`;
        }
        return false;
      }
    })
  );
  return results.some(Boolean)
    ? { ok: true as const }
    : { ok: false, reason: "send" as const };
}