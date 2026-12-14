import Link from "next/link";
import SitePage from "../../components/SitePage";

const services = [
  ["Hidraulik", "hidraulik"],
  ["Elektricist", "elektricist"],
  ["Bojaxhi", "bojaxhi"],
  ["Marangoz", "marangoz"],
  ["Pllakaxhi", "pllakaxhi"],
  ["Murator", "murator"],
  ["Pastrues", "pastrues"],
  ["Teknik klimatizimi", "klima"],
  ["Bravar", "bravar"],
  ["Gipsist", "gipsist"],
  ["Saldator", "saldator"],
  ["Xhamaxhi", "xhamaxhi"],
  ["Kopshtar", "kopshtar"],
  ["Kulmpunues", "kulmpunues"],
  ["Transportues", "transportues"],
  ["Servisues pajisjesh", "pajisje"],
];

export default function ServicesPage() {
  return (
    <SitePage title="Sherbimet" photo="sherbimet">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {services.map(([name, file]) => (
          <Link
            key={file}
            href={`/?profesioni=${encodeURIComponent(name)}#top`}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 hover:shadow-lg"
          >
            <div
              className="h-44 bg-teal-800 bg-cover bg-center"
              style={{ backgroundImage: `url(/sherbimet/fotot/${file}.jpg)` }}
            />
            <div className="p-4 font-semibold">{name}</div>
          </Link>
        ))}
      </div>
    </SitePage>
  );
}
