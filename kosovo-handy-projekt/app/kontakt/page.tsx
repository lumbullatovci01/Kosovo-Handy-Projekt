import SitePage from "../../components/SitePage";

const EMAIL = "kosovohandy@gmail.com";

export default function ContactPage() {
  return (
    <SitePage title="Na kontakto" photo="kontakt">
      <p className="text-slate-600">
        Për pyetje, bashkëpunim ose nëse dëshiron të bashkohesh si punëtor.
      </p>
      <a
        href={`mailto:${EMAIL}`}
        className="mt-3 inline-block break-all font-semibold text-teal-700"
      >
        {EMAIL}
      </a>

      <div className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        Numri i telefonit është kontakti yt. Orari dhe lokacioni më poshtë janë
        demonstrues, jo informacione reale të zyrës.
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900">Telefoni</h2>
          <p className="mt-2 text-slate-600">Telefono ose na shkruaj</p>
          <a
            href="tel:+38349358581"
            className="mt-1 inline-block font-semibold text-teal-700 hover:underline"
          >
            +383 49 358 581
          </a>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href="tel:+38349358581"
              aria-label="Telefono +383 49 358 581"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 4h4l2 5-2.5 1.5a14 14 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z" />
              </svg>
              Telefono
            </a>
            <a
              href="https://wa.me/38349358581"
              target="_blank"
              rel="noreferrer"
              aria-label="Hap bisedën në WhatsApp"
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.2 11.6a8.2 8.2 0 0 1-12.1 7.2L3.5 20l1.2-4.4a8.2 8.2 0 1 1 15.5-4Z" />
                <path d="M8.3 7.8c.3-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.8 1.8c.1.3.1.5-.1.7l-.6.7c-.2.2-.2.4 0 .7.5.8 1.2 1.5 2 2 .3.2.5.2.7 0l.7-.8c.2-.2.4-.3.7-.2l1.8.8c.3.1.4.3.4.6v.5c0 .3-.1.6-.4.8-.5.4-1.2.6-1.9.4-1.2-.3-2.7-1.1-4-2.4-1.3-1.3-2.1-2.8-2.4-4-.2-.6 0-1.3.5-1.8Z" />
              </svg>
              WhatsApp
            </a>
            <a
              href="viber://chat?number=%2B38349358581"
              aria-label="Hap bisedën në Viber"
              className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-800"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6.5 3.8 9 3.5l2 4.5-1.8 1.4a13 13 0 0 0 5.4 5.4L16 13l4.5 2-.3 2.5a2 2 0 0 1-2.2 1.7A16.5 16.5 0 0 1 4.8 6a2 2 0 0 1 1.7-2.2Z" />
                <path d="M14.5 5.5a5 5 0 0 1 4 4M14.5 2.5a8 8 0 0 1 7 7" />
              </svg>
              Viber
            </a>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900">Orari i punës</h2>
          <p className="mt-2 text-slate-600">Orar demonstrues</p>
          <p className="mt-1 font-semibold text-teal-700">
            E hënë – E premte · 08:00–16:00
          </p>
          <p className="mt-1 text-sm text-slate-500">
            E shtunë – E diel · Mbyllur
          </p>
        </section>
      </div>

      <section className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="p-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Zyra qendrore
          </h2>
          <p className="mt-1 text-slate-600">
            Lokacion demonstrues · Qendra e Prishtinës
          </p>
        </div>
        <iframe
          title="Hartë demonstrative e qendrës së Prishtinës"
          src="https://www.openstreetmap.org/export/embed.html?bbox=21.1505%2C42.6549%2C21.1805%2C42.6709&layer=mapnik&marker=42.6629%2C21.1655"
          className="h-72 w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </section>
    </SitePage>
  );
}
