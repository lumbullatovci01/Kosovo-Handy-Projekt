import { neon } from "@neondatabase/serverless";
import Link from "next/link";
import AuthBar from "./AuthBar";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ profesioni?: string; qyteti?: string }>;
}) {
  const { profesioni, qyteti } = await searchParams;
  const sql = neon(process.env.DATABASE_URL!);

  const trades = await sql`SELECT DISTINCT trade FROM handymen ORDER BY trade`;
  const handymen =
    profesioni && qyteti
      ? await sql`
          SELECT * FROM handymen
          WHERE trade = ${profesioni}
            AND city ILIKE ${`%${qyteti}%`}
          ORDER BY rating DESC NULLS LAST
          LIMIT 200
        `
      : profesioni
        ? await sql`
            SELECT * FROM handymen
            WHERE trade = ${profesioni}
            ORDER BY rating DESC NULLS LAST
            LIMIT 200
          `
        : qyteti
          ? await sql`
              SELECT * FROM handymen
              WHERE city ILIKE ${`%${qyteti}%`}
              ORDER BY rating DESC NULLS LAST
              LIMIT 200
            `
          : await sql`
              SELECT * FROM handymen
              ORDER BY rating DESC NULLS LAST
              LIMIT 200
            `;
  const femaleNames = new Set([
    "blerta hoxha",
    "lirije kryeziu",
    "lirje kryeziu",
    "lirie kryeziu",
    "mimoza sadiku",
    "leonita gashi",
  ]);
  const sortedHandymen = [...handymen]
    .sort((a, b) => {
      const aFemale = femaleNames.has(String(a.name).trim().toLowerCase());
      const bFemale = femaleNames.has(String(b.name).trim().toLowerCase());
      if (aFemale !== bFemale) return aFemale ? 1 : -1;
      return Number(b.rating ?? 0) - Number(a.rating ?? 0);
    })
    .slice(0, 20);

  const wrap = "mx-auto w-full max-w-7xl px-4 md:px-8";
  const chip = "shrink-0 rounded-lg border px-4 py-2 text-sm font-medium";
  const active = "border-slate-900 bg-slate-900 text-white";
  const idle =
    "border-slate-200 bg-white text-slate-600 hover:border-slate-400";

  return (
    <main className="min-h-screen w-full">
      <div className={`${wrap} pt-4`}>
        <AuthBar />
      </div>

      <section className="bg-teal-900 text-white">
        <div
          className={`${wrap} grid items-center gap-8 py-12 md:grid-cols-2 md:py-24`}
        >
          <div>
            <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">
              Gjej shërbimin e duhur për punët e shtëpisë
            </h1>
            <p className="mt-4 max-w-md text-teal-100 md:text-lg">
              Krahaso mjeshtrit sipas qytetit, çmimit dhe vlerësimeve.
            </p>
          </div>

          <form
            action="/#top"
            className="rounded-2xl bg-white p-6 text-slate-900"
          >
            <label htmlFor="profesioni" className="text-lg font-semibold">
              Cfare pune ke?
            </label>
            <select
              key={profesioni}
              id="profesioni"
              name="profesioni"
              defaultValue={profesioni ?? ""}
              className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3"
            >
              <option value="">Te gjitha profesionet</option>
              {trades.map((t) => (
                <option key={t.trade} value={t.trade}>
                  {t.trade}
                </option>
              ))}
            </select>
            <label htmlFor="qyteti" className="mt-3 block font-semibold">
              Qyteti
            </label>
            <input
              id="qyteti"
              name="qyteti"
              defaultValue={qyteti ?? ""}
              placeholder="P.sh. Prishtine"
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3"
            />
            <button className="button button-primary mt-3 w-full">
              Kerko puntorin
            </button>
          </form>
        </div>
      </section>

      <div className={`${wrap} py-10`}>
        <nav className="flex gap-2 overflow-x-auto pb-2 md:flex-wrap">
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

        <h2
          id="top"
          className="mt-8 mb-4 text-2xl font-semibold tracking-tight"
        >
          {profesioni
            ? `Me te miret: ${profesioni}${qyteti ? ` ne ${qyteti}` : ""}`
            : qyteti
              ? `Puntoret ne ${qyteti}`
              : "Puntoret kryesore"}
        </h2>

        {sortedHandymen.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            Nuk u gjet asnje puntor me keto filtre.
            <Link href="/" className="ml-2 font-semibold text-teal-700">
              Pashtro filtrat
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {sortedHandymen.map((h) => (
              <Link
                key={h.id}
                href={`/puntori/${h.id}`}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-slate-900 transition hover:border-teal-700 hover:shadow-md"
              >
                <div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-teal-50 text-xl font-semibold text-teal-800">
                    {String(h.name).charAt(0)}
                  </div>
                  <div className="mt-4 font-semibold">{h.name}</div>
                  <div className="text-sm text-slate-500">
                    {h.trade} · {h.city}
                  </div>
                </div>
                <div className="mt-5 flex justify-between border-t border-slate-100 pt-4 text-sm">
                  <span>{h.rating ? `★ ${h.rating}` : "Pa vleresim"}</span>
                  <span className="font-semibold">{h.price_per_hour} €/ore</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div
          className={`${wrap} flex flex-wrap justify-between gap-3 py-8 text-sm text-slate-500`}
        >
          <span>© 2026 Kosovo Handy</span>
          <Link href="/info" className="hover:text-teal-700">
            Rreth platformes
          </Link>
        </div>
      </footer>
    </main>
  );
}
