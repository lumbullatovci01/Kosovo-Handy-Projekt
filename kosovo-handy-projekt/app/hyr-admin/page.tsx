import { signIn } from "../../auth";
import Logo from "../../components/Logo";

export default function OwnerLoginPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-8">
      <Logo />
      <form
        action={async () => {
          "use server";
          await signIn("github", { redirectTo: "/admin/adminat" });
        }}
        className="mt-6"
      >
        <button className="button button-primary w-full">Hyr me GitHub</button>
      </form>
    </main>
  );
}
