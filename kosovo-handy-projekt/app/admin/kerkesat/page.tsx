import { updateRequestStatus } from "@/app/actions/admin";
import { auth } from "@/auth";
import Logo from "@/components/Logo";
import NjoftimeButoni from "@/components/NjoftimeButoni";
import { isAdmin } from "@/lib/admin";
import { neon } from "@neondatabase/serverless";
import Link from "next/link";
import { redirect } from "next/navigation";

const STATUSET: Record<string, { label: string; color: string }> = {
  e_re: { label: "E re", color: "bg-amber-100 text-amber-800" },
  ne_proces: { label: "Ne proces", color: "bg-blue-100 text-blue-800" },
  e_perfunduar: { label: "E perfunduar", color: "bg-green-100 text-green-800" },
};

export default async function AdminKerkesatPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await auth();
  const login = (session?.user as { login?: string } | undefined)?.login;
  if (!login || !isAdmin(login)) redirect("/");

  const { status = "" } = await searchParams;
  const sql = neon(process.env.DATABASE_URL!);
  const kerkesat = await sql`
    SELECT r.id, r.status, r.client_name, r.client_phone, r.city, r.address,
           r.preferred_date, r.description, r.created_at,
           h.name AS handyman_name, h.trade
    FROM requests r
    JOIN handymen h ON h.id = r.handyman_id
    ORDER BY r.created_at DESC
    LIMIT 200
  `;
  const lista = status ? kerkesat.filter((k) => k.status === status) : kerkesat;

  const tabs = [
    ["", "Te gjitha"],
    ...Object.entries(STATUSET).map(([value, s]) => [value, s.label]),
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white text-black">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
          <Logo />
          <nav className="flex gap-6 text-sm font-medium">
            <Link href="/">Ballina</Link>
            <span className="border-b-2 border-teal-700 text-teal-700">
              Kerkesat
            </span>
            <Link href="/admin/puntoret">Puntoret</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Kerkesat e klienteve</h1>
            <p className="text-gray-500">
              Telefono klientin dhe shenoje ku ka mbetur puna.
            </p>
          </div>
          <NjoftimeButoni />
        </div>

        <nav className="mt-5 flex flex-wrap gap-2">
          {tabs.map(([value, label]) => (
            <Link
              key={value}
              href={
                value ? `/admin/kerkesat?status=${value}` : "/admin/kerkesat"
              }
              className={`rounded-full border px-4 py-2 text-sm ${
                status === value
                  ? "border-teal-700 bg-teal-700 text-white"
                  : "border-gray-200 bg-white text-black"
              }`}
            >
              {label} (
              {value
                ? kerkesat.filter((k) => k.status === value).length
                : kerkesat.length}
              )
            </Link>
          ))}
        </nav>

        {lista.length === 0 && <p className="mt-6">Nuk ka kerkesa ketu.</p>}

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lista.map((k) => (
            <article
              key={k.id}
              className="flex flex-col rounded-2xl border border-gray-200 bg-white p-4 text-black shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-lg font-semibold">{k.client_name}</div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${STATUSET[k.status]?.color}`}
                >
                  {STATUSET[k.status]?.label}
                </span>
              </div>
              <div className="text-sm text-gray-500">
                Kerkon: {k.handyman_name} ({k.trade})
              </div>
              <p className="mt-3">{k.description}</p>
              <div className="mt-3 text-sm">
                <div>
                  {k.city}
                  {k.address ? ` · ${k.address}` : ""}
                </div>
                <div>
                  Data:{" "}
                  {k.preferred_date
                    ? new Date(k.preferred_date).toLocaleDateString("sq-AL")
                    : "pa date"}
                </div>
                <div className="text-gray-500">
                  Derguar: {new Date(k.created_at).toLocaleString("sq-AL")}
                </div>
              </div>

              <div className="mt-auto pt-4">
                <a
                  href={`tel:${k.client_phone}`}
                  className="block rounded-lg border border-teal-700 p-2 text-center font-semibold text-teal-700"
                >
                  Telefono {k.client_phone}
                </a>
                <form action={updateRequestStatus} className="mt-2 flex gap-2">
                  <input type="hidden" name="id" value={k.id} />
                  <select
                    key={k.status}
                    name="status"
                    defaultValue={k.status}
                    className="flex-1 rounded-lg border border-gray-300 bg-white p-2"
                  >
                    {Object.entries(STATUSET).map(([value, s]) => (
                      <option key={value} value={value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-lg bg-teal-700 px-4 font-semibold text-white"
                  >
                    Ruaj
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
