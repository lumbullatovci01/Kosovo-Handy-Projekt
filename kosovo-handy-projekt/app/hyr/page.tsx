import { neon } from "@neondatabase/serverless";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { auth, signIn } from "../../auth";
import Logo from "../../components/Logo";
import { hashPassword } from "../../lib/password";

async function loginWithEmail(formData: FormData) {
  "use server";
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) redirect("/hyr?error=login");
    throw error;
  }
}

async function register(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !email.includes("@") || password.length < 8) {
    redirect("/hyr?mode=signup&error=invalid");
  }

  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`
    INSERT INTO customers (name, email, password_hash)
    VALUES (${name}, ${email}, ${hashPassword(password)})
    ON CONFLICT (email) DO NOTHING
    RETURNING id
  `;
  if (rows.length === 0) redirect("/hyr?mode=signup&error=exists");

  await signIn("credentials", { email, password, redirectTo: "/" });
}

const errors: Record<string, string> = {
  login: "Email ose password gabim.",
  invalid: "Ploteso krejt fushat. Passwordi duhet me pas se paku 8 shenja.",
  exists: "Ky email eshte i regjistruar.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; error?: string }>;
}) {
  if ((await auth())?.user) redirect("/");

  const { mode, error } = await searchParams;
  const isSignup = mode === "signup";
  const input =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900";

  return (
    <main className="mx-auto w-full max-w-md px-4 py-8">
      <Logo />

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900">
        <h1 className="text-2xl font-semibold">
          {isSignup ? "Krijo llogari" : "Hyr ne llogari"}
        </h1>

        {error && errors[error] && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {errors[error]}
          </p>
        )}

        <form
          action={isSignup ? register : loginWithEmail}
          className="mt-4 space-y-3"
        >
          {isSignup && (
            <input name="name" placeholder="Emri" required className={input} />
          )}
          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            className={input}
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            required
            minLength={isSignup ? 8 : undefined}
            className={input}
          />
          <button className="button button-primary w-full">
            {isSignup ? "Regjistrohu" : "Hyr"}
          </button>
        </form>

        <div className="my-5 text-center text-sm text-slate-400">ose</div>

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
        >
          <button className="button button-secondary w-full">
            Vazhdo me Google
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          {isSignup ? "Ke llogari?" : "S'ke llogari?"}{" "}
          <Link
            href={isSignup ? "/hyr" : "/hyr?mode=signup"}
            className="font-semibold text-teal-700"
          >
            {isSignup ? "Hyr" : "Regjistrohu"}
          </Link>
        </p>
      </div>
    </main>
  );
}
