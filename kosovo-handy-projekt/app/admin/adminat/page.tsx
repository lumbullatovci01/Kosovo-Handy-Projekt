import { neon } from "@neondatabase/serverless";
import { redirect } from "next/navigation";
import { auth } from "../../../auth";
import Logo from "../../../components/Logo";
import { isOwner } from "../../../lib/admin";
import { hashPassword } from "../../../lib/password";

async function checkOwner() {
  const session = await auth();
  return isOwner((session?.user as { login?: string } | undefined)?.login);
}

async function addAdmin(formData: FormData) {
  "use server";
  if (!(await checkOwner())) redirect("/");

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!name || !email.includes("@") || password.length < 8) {
    redirect("/admin/adminat?result=invalid");
  }

  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`
    INSERT INTO customers (name, email, password_hash, role)
    VALUES (${name}, ${email}, ${hashPassword(password)}, 'admin')
    ON CONFLICT (email) DO NOTHING
    RETURNING id
  `;
  redirect(`/admin/adminat?result=${rows.length ? "ok" : "exists"}`);
}

const messages: Record<string, string> = {
  ok: "Admini u krijua.",
  exists: "Ky email eshte i regjistruar.",
  invalid: "Ploteso krejt fushat. Passwordi se paku 8 shenja.",
};

export default async function AdminatPage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  if (!(await checkOwner())) redirect("/");

  const { result = "" } = await searchParams;
  const input =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900";

  return (
    <main className="mx-auto w-full max-w-md px-4 py-8">
      <Logo />
      <h1 className="mt-6 text-2xl font-semibold">Shto admin</h1>
      {messages[result] && <p className="mt-3 text-sm">{messages[result]}</p>}
      <form action={addAdmin} className="mt-4 space-y-3">
        <input name="name" placeholder="Emri" required className={input} />
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className={input}
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          minLength={8}
          className={input}
        />
        <button className="button button-primary w-full">Krijo adminin</button>
      </form>
    </main>
  );
}
