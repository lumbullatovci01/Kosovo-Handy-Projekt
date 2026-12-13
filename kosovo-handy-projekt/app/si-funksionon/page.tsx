import SitePage from "../../components/SitePage";

const steps = [
  ["Zgjidh sherbimin", "Filtro puntoret sipas profesionit."],
  ["Krahaso", "Shiko vleresimin, cmimin per ore dhe qytetin."],
  ["Dergo kerkesen", "Pershkruaj punen dhe zgjidh daten."],
];

export default function HowPage() {
  return (
    <SitePage title="Si funksionon" photo="si">
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map(([name, text], i) => (
          <li key={name} className="card text-slate-900">
            <h2 className="font-semibold">
              {i + 1}. {name}
            </h2>
            <p className="muted mt-2 text-sm">{text}</p>
          </li>
        ))}
      </ol>
    </SitePage>
  );
}
