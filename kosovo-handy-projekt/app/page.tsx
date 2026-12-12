import { neon } from "@neondatabase/serverless";
import Link from "next/link";
import AuthBar from "./AuthBar";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ profesioni?: string }>;
}) {
  const { profesioni } = await searchParams;
  const sql = neon(process.env.DATABASE_URL!);

  const trades = await sql`SELECT DISTINCT trade FROM handymen ORDER BY trade`;
  const handymen = profesioni
    ? await sql`
        SELECT * FROM handymen
        WHERE trade = ${profesioni}
        ORDER BY rating DESC NULLS LAST
        LIMIT 5
      `
    : await sql`
        SELECT * FROM handymen
        ORDER BY rating DESC NULLS LAST
        LIMIT 5
      `;

  const chip = "shrink-0 rounded-full border px-4 py-2 text-sm";
  const active = "border-teal-700 bg-teal-700 text-white";
  const idle = "border-gray-200 bg-white text-gray-700 hover:border-teal-700";

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-4 md:px-8 md:py-6">
      <AuthBar />

      <section className="mt-3 rounded-3xl bg-gradient-to-br from-teal-800 to-teal-600 p-6 text-white md:p-14">
        <h1 className="max-w-2xl text-3xl font-bold md:text-5xl">
          Gjej ndihmen qe te duhet ne shtepi
        </h1>
        <p className="mt-3 max-w-xl text-teal-100 md:text-lg">
          Puntore te besueshem, me cmime te qarta dhe vleresime.
        </p>
        <a
          href="#top"
          className="mt-6 inline-block rounded-xl bg-amber-400 px-6 py-3 font-semibold text-black"
        >
          Shiko puntoret
        </a>
      </section>

      <nav className="mt-6 flex gap-2 overflow-x-auto pb-2 md:flex-wrap md:justify-center">
        <Link href="/" className={`${chip} ${!profesioni ? active : idle}`}>
          Te gjithe
        </Link>
        {trades.map((t) => (
          <Link
            key={t.trade}
            href={`/?profesioni=${encodeURIComponent(t.trade)}`}
            className={`${chip} ${profesioni === t.trade ? active : idle}`}
          >
            {t.trade}
          </Link>
        ))}
      </nav>

      <h2 id="top" className="mt-6 mb-4 text-xl font-bold md:text-3xl">
        {profesioni ? `Me te miret: ${profesioni}` : "Top 5 puntoret"}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {handymen.map((h, i) => (
          <Link
            key={h.id}
            href={`/puntori/${h.id}`}
            className={`flex flex-col justify-between rounded-2xl p-5 text-black shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
              i === 0
                ? "border-2 border-amber-400 bg-amber-50 sm:col-span-2"
                : "border border-gray-200 bg-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal-700 text-lg font-bold text-white">
                {String(h.name).charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="text-lg font-semibold">{h.name}</div>
                <div className="text-sm text-gray-500">
                  {h.trade} · {h.city}
                </div>
              </div>
              <span className="ml-auto text-sm font-bold text-teal-700">
                #{i + 1}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3">
              <span className="font-semibold">⭐ {h.rating}</span>
              <span className="font-semibold">{h.price_per_hour} €/ore</span>
            </div>
          </Link>
        ))}
      </div>

      <footer className="mt-10 border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        Kosovo Handy · Lum Bullatovci
      </footer>
    </main>
  );
}
