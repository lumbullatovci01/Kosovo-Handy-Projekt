"use server";

import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";
import { neon } from "@neondatabase/serverless";
import { revalidatePath } from "next/cache";
import { notifyRequestStatus } from "@/lib/push";

const STATUSES = ["e_re", "ne_proces", "e_perfunduar"];
type RequestStatusActionState = {
  status: "idle" | "success" | "error";
  message: string;
  savedStatus?: string;
};

async function checkAdmin() {
  const session = await auth();
  const login = (session?.user as { login?: string } | undefined)?.login;
  return isAdmin(login);
}

function readHandyman(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const trade = String(formData.get("trade") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const price = Number(formData.get("price"));
  if (!name || !trade || !city) return null;
  if (!Number.isInteger(price) || price <= 0 || price > 1000) return null;
  return { name, trade, city, phone, price };
}

function refresh() {
  revalidatePath("/admin/puntoret");
  revalidatePath("/");
}

export async function updateRequestStatus(
  previousState: RequestStatusActionState,
  formData: FormData
): Promise<RequestStatusActionState> {
  void previousState;
  if (!(await checkAdmin())) {
    return { status: "error", message: "Nuk ke leje për ta ndryshuar statusin." };
  }

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !STATUSES.includes(status)) {
    return { status: "error", message: "Kërkesa ose statusi nuk është i vlefshëm." };
  }

  const sql = neon(process.env.DATABASE_URL!);
  const updated = await sql`
    UPDATE requests
    SET status = ${status}
    WHERE id = ${id} AND status <> ${status}
    RETURNING id
  `;
  if (updated.length > 0) {
    await notifyRequestStatus(
      Number(id),
      status as "e_re" | "ne_proces" | "e_perfunduar"
    );
  }
  revalidatePath("/admin/kerkesat");
  return { status: "success", message: "Statusi u ruajt.", savedStatus: status };
}

export async function addHandyman(formData: FormData) {
  if (!(await checkAdmin())) return;

  const p = readHandyman(formData);
  if (!p) return;

  const sql = neon(process.env.DATABASE_URL!);
  await sql`
    INSERT INTO handymen (name, trade, city, phone, price_per_hour)
    VALUES (${p.name}, ${p.trade}, ${p.city}, ${p.phone}, ${p.price})
  `;
  refresh();
}

export async function updateHandyman(formData: FormData) {
  if (!(await checkAdmin())) return;

  const id = Number(formData.get("id"));
  const p = readHandyman(formData);
  if (!Number.isInteger(id) || !p) return;

  const sql = neon(process.env.DATABASE_URL!);
  await sql`
    UPDATE handymen
    SET name = ${p.name}, trade = ${p.trade}, city = ${p.city},
        phone = ${p.phone}, price_per_hour = ${p.price}
    WHERE id = ${id}
  `;
  revalidatePath(`/puntori/${id}`);
  refresh();
}
