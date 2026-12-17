import { signIn } from "../../auth";
import Logo from "../../components/Logo";

export default function OwnerLoginPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-8">
      <Logo />
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-semibold text-slate-900">Hyrja e adminit</h1>
        <p className="mt-2 text-sm text-slate-600">
          Kjo faqe është vetëm për administratorët e Kosovo Handy.
        </p>
      <form
        action={async () => {
          "use server";
          await signIn("github", { redirectTo: "/admin/kerkesat" });
        }}
        className="mt-5"
      >
        <button className="button button-primary w-full">Hyr me GitHub</button>
      </form>
      </section>
    </main>
  );
}
