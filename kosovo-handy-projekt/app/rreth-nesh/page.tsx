import SitePage from "../../components/SitePage";

const values = [
  ["Misioni", "Ta bejme gjetjen e nje puntori te thjeshte dhe te shpejte."],
  ["Vizioni", "Te jemi adresa e pare per sherbime shtepiake ne Kosove."],
  ["Vlerat", "Transparence ne cmime, korrektesi dhe respekt per punen."],
];

export default function AboutPage() {
  return (
    <SitePage title="Rreth nesh" photo="rreth">
      <p className="max-w-2xl text-slate-600">
        Gjetja e nje puntori shpesh varet nga rekomandimet e miqve, pa cmim te
        qarte. Kosovo Handy e ben kete me te lehte ne nje platforme.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {values.map(([name, text]) => (
          <div key={name} className="card text-slate-900">
            <h2 className="font-semibold">{name}</h2>
            <p className="muted mt-2 text-sm">{text}</p>
          </div>
        ))}
      </div>
    </SitePage>
  );
}
