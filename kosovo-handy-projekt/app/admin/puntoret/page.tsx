import { addHandyman, updateHandyman } from "@/app/actions/admin";
import { auth } from "@/auth";
import Logo from "@/components/Logo";
import { isAdmin } from "@/lib/admin";
import { neon } from "@neondatabase/serverless";
import Link from "next/link";
import { redirect } from "next/navigation";

const input =
  "mt-1 w-full rounded-lg border border-gray-300 bg-white p-2 text-black";
const card = "rounded-2xl border border-gray-200 bg-white text-black shadow-sm";
const primary = "w-full rounded-lg bg-teal-700 p-2 font-semibold text-white";

type Handyman = {
  name?: string;
  trade?: string;
  city?: string;
  phone?: string | null;
  price_per_hour?: number;
};

function Fields({ p }: { p?: Handyman }) {
  return (
    <>
      <label className="block text-sm">
        Emri
        <input name="name" defaultValue={p?.name} required className={input} />
      </label>
      <label className="block text-sm">
        Profesioni
        <input
          name="trade"
          defaultValue={p?.trade}
          required
          className={input}
        />
      </label>
      <label className="block text-sm">
        Qyteti
        <input name="city" defaultValue={p?.city} required className={input} />
      </label>
      <label className="block text-sm">
        Telefoni
        <input
          name="phone"
          type="tel"
          defaultValue={p?.phone ?? ""}
          className={input}
        />
      </label>
      <label className="block text-sm">
        Cmimi per ore (€)
        <input
          name="price"
          type="number"
          min={1}
          max={1000}
          defaultValue={p?.price_per_hour}
          required
          className={input}
        />
      </label>
    </>
  );
}

export default async function AdminPuntoretPage({
  searchParams,
}: {
  searchParams: Promise<{ trade?: string }>;
}) {
  const session = await auth();
  const login = (session?.user as { login?: string } | undefined)?.login;
  if (!isAdmin(login)) redirect("/");

  const { trade = "" } = await searchParams;
  const sql = neon(process.env.DATABASE_URL!);
  const trades = await sql`SELECT DISTINCT trade FROM handymen ORDER BY trade`;
  const lista = trade
    ? await sql`
        SELECT id, name, trade, city, phone, price_per_hour, rating
        FROM handymen WHERE trade = ${trade} ORDER BY name
      `
    : [];

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white text-black">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
          <Logo />
          <nav className="flex gap-6 text-sm font-medium">
            <Link href="/">Ballina</Link>
            <Link href="/admin/kerkesat">Kerkesat</Link>
            <span className="border-b-2 border-teal-700 text-teal-700">
              Puntoret
            </span>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8">
        <h1 className="text-3xl font-bold">Puntoret</h1>

        <form
          key={trade}
          className={`${card} mt-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-end`}
        >
          <label className="block flex-1 text-sm">
            Kerko sipas profesionit
            <select
              name="trade"
              defaultValue={trade}
              required
              className={input}
            >
              <option value="">Zgjidh profesionin</option>
              {trades.map((t) => (
                <option key={t.trade} value={t.trade}>
                  {t.trade}
                </option>
              ))}
            </select>
          </label>
          <button className="rounded-lg bg-teal-700 px-6 py-2 font-semibold text-white">
            Kerko
          </button>
        </form>

        <details key={`${trade}-${lista.length}`} className={`${card} mt-3`}>
          <summary className="cursor-pointer list-none p-3 text-center font-semibold text-teal-700">
            + Shto puntor
          </summary>
          <form
            action={addHandyman}
            className="space-y-3 border-t border-gray-200 p-4"
          >
            <Fields />
            <button className={primary}>Shto</button>
          </form>
        </details>

        {!trade && (
          <p className="mt-8 text-center text-gray-500">
            Zgjidh nje profesion per t&apos;i pare puntoret.
          </p>
        )}

        <div className="mt-4 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((p) => (
            <article key={p.id} className={`${card} p-4`}>
              <div className="text-lg font-semibold">{p.name}</div>
              <div className="text-sm text-gray-500">
                {p.trade} · {p.city}
              </div>
              <div className="mt-2 flex justify-between text-sm font-medium">
                <span>⭐ {p.rating}</span>
                <span>{p.price_per_hour} €/ore</span>
              </div>
              <details className="mt-3 border-t border-gray-200 pt-3">
                <summary className="cursor-pointer list-none text-center font-semibold text-teal-700">
                  Edit
                </summary>
                <form
                  key={`${p.name}-${p.trade}-${p.city}-${p.phone}-${p.price_per_hour}`}
                  action={updateHandyman}
                  className="mt-3 space-y-3"
                >
                  <input type="hidden" name="id" value={p.id} />
                  <Fields p={p as Handyman} />
                  <button className={primary}>Ruaj ndryshimet</button>
                </form>
              </details>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
