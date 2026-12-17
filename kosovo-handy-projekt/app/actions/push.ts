"use server";

import { neon } from "@neondatabase/serverless";
import { auth } from "@/auth";
import { sendTestPush } from "@/lib/push";

type SubscriptionInput = { endpoint: string; p256dh: string; auth: string };

async function currentLogin() {
  const session = await auth();
  return (session?.user as { login?: string } | undefined)?.login;
}

export async function saveSubscription(input: SubscriptionInput) {
  const login = await currentLogin();
  if (!login) return { ok: false };

  const { endpoint, p256dh, auth: authKey } = input;
  if (
    typeof endpoint !== "string" ||
    typeof p256dh !== "string" ||
    typeof authKey !== "string" ||
    !endpoint.startsWith("https://") ||
    endpoint.length > 1000 ||
    p256dh.length > 200 ||
    authKey.length > 100
  ) {
    return { ok: false };
  }

  const sql = neon(process.env.DATABASE_URL!);
  await sql`
    INSERT INTO push_subscriptions (owner_login, endpoint, p256dh, auth)
    VALUES (${login}, ${endpoint}, ${p256dh}, ${authKey})
    ON CONFLICT (endpoint) DO UPDATE
      SET owner_login = EXCLUDED.owner_login,
          p256dh = EXCLUDED.p256dh,
          auth = EXCLUDED.auth
  `;
  return { ok: true };
}

export async function removeSubscription(endpoint: string) {
  const login = await currentLogin();
  if (!login || typeof endpoint !== "string") return { ok: false };

  const sql = neon(process.env.DATABASE_URL!);
  await sql`
    DELETE FROM push_subscriptions
    WHERE endpoint = ${endpoint} AND owner_login = ${login}
  `;
  return { ok: true };
}

export async function testPushNotification() {
  const login = await currentLogin();
  if (!login) return { ok: false, reason: "login" as const };
  return sendTestPush(login);
}