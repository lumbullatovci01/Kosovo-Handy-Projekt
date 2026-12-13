import SitePage from "../../components/SitePage";

const EMAIL = "kosovohandy@gmail.com";

export default function ContactPage() {
  return (
    <SitePage title="Na kontakto" photo="kontakt">
      <p className="text-slate-600">
        Per pyetje, bashkepunim ose nese deshiron te bashkohesh si puntor.
      </p>
      <a
        href={`mailto:${EMAIL}`}
        className="mt-3 inline-block break-all font-semibold text-teal-700"
      >
        {EMAIL}
      </a>
    </SitePage>
  );
}
