import Link from "next/link";
import SitePage from "../../components/SitePage";

const sections = [
  [
    "Cka eshte Kosovo Handy?",
    "Kosovo Handy eshte aplikacion qe i lidh klientet ne Kosove me puntore per punet e shtepise dhe te oborrit, si hidraulik, elektricist, bojaxhi, kopshtar e shume te tjere.",
  ],
  [
    "Qellimi yne",
    "Me ta lehtesu gjetjen e mjeshtrit te duhur, pa pyetur gjithe lagjen. Ne nje vend i sheh profesionin, qytetin, cmimin per ore dhe vleresimin.",
  ],
  [
    "Si funksionon?",
    "Zgjedh profesionin, shikon puntoret, hap profilin e atij qe te pelqen dhe ia dergon kerkesen per sherbim.",
  ],
  [
    "Edhe pa internet",
    "Lista e fundit e puntoreve mund te lexohet edhe kur s'ke internet, pasi te jete ruajtur ne pajisjen tende. Per me derguar kerkese duhet internet.",
  ],
  [
    "Mire me dite",
    "Cmimet mund te ndryshojne. Para se te filloje puna, merru vesh me puntorin per cmimin, afatin dhe cka perfshihet.",
  ],
];

export default function AboutPage() {
  return (
    <SitePage title="Rreth nesh" photo="rreth-nesh" position="top">
      <div className="grid gap-4 md:grid-cols-2">
        {sections.map(([title, text]) => (
          <section
            key={title}
            className="rounded-xl border border-slate-200 bg-white p-6 text-slate-900"
          >
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-2 text-slate-600">{text}</p>
          </section>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/sherbimet" className="button button-primary">
          Shiko sherbimet
        </Link>
        <Link
          href="/kontakt"
          className="rounded-lg border border-slate-300 px-4 py-2 font-medium"
        >
          Na kontakto
        </Link>
      </div>
    </SitePage>
  );
}
