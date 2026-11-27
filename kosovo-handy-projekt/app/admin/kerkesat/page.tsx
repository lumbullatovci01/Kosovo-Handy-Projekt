import { neon } from "@neondatabase/serverless";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";
import Logo from "@/components/Logo";
import NjoftimeButoni from "@/components/NjoftimeButoni";

export default async function AdminKerkesatPage() {
  const session = await auth();
  const login = (session?.user as { login?: string } | undefined)?.login;
  if (!login) redirect("/");

  if (!isAdmin(login)) {
    return (
      <main className="page-shell">
        <div className="site-header">
          <Logo />
        </div>
        <p>Nuk ke leje per te pare kete faqe.</p>
        <Link href="/" className="text-blue-500">← Kthehu</Link>
      </main>
    );
  }

  const sql = neon(process.env.DATABASE_URL!);
  const kerkesat = await sql`
    SELECT r.id, r.client_name, r.client_phone, r.city, r.address,
           r.preferred_date, r.description, r.created_at,
           h.id AS handyman_id, h.name AS handyman_name, h.trade
    FROM requests r
    JOIN handymen h ON h.id = r.handyman_id
    ORDER BY r.created_at DESC
    LIMIT 200
  `;

  return (
    <main className="page-shell">
      <div className="site-header">
        <Logo />
      </div>
      <Link href="/" className="text-blue-500">← Kthehu</Link>
      <h1 className="text-2xl font-bold mt-3">Te gjitha kerkesat</h1>
      <NjoftimeButoni />

      {kerkesat.length === 0 && <p className="mt-4">Ende nuk ka kerkesa.</p>}

      {kerkesat.map((k) => (
        <div key={k.id} className="border rounded-lg p-3 mt-3">
          <div className="text-sm opacity-70">
            Per: {k.handyman_name} · {k.trade}
          </div>
          <div className="font-semibold">{k.client_name}</div>
          <div>{k.city}{k.address ? ` · ${k.address}` : ""}</div>
          <div>
            Data e deshiruar:{" "}
            {k.preferred_date
              ? new Date(k.preferred_date).toLocaleDateString("sq-AL")
              : "pa date"}
          </div>
          <p className="mt-1">{k.description}</p>
          <a href={`tel:${k.client_phone}`} className="text-blue-500">
            Telefono {k.client_phone}
          </a>
          <div className="text-sm opacity-70">
            {new Date(k.created_at).toLocaleString("sq-AL")}
          </div>
        </div>
      ))}
    </main>
  );
}