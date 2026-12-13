import Link from "next/link";
import SitePage from "../../components/SitePage";

export default function HomeInfoPage() {
  return (
    <SitePage title="Ndihma per shtepine tende, ne nje vend" photo="home">
      <p className="max-w-2xl text-lg text-slate-600">
        Kosovo Handy lidh klientet me puntore per sherbime shtepiake ne Kosove.
      </p>
      <Link href="/" className="button button-primary mt-5 inline-block">
        Gjej puntorin
      </Link>
    </SitePage>
  );
}