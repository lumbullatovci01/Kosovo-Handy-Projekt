import Link from "next/link";
import { auth, signOut } from "../auth";
import { isAdmin } from "../lib/admin";
import Logo from "./Logo";
import NotificationBell from "./NotificationBell";

const links = [
  ["/", "Home"],
  ["/rreth-nesh", "Rreth nesh"],
  ["/sherbimet", "Sherbimet"],
  ["/si-funksionon", "Si funksionon"],
  ["/kontakt", "Kontakt"],
];

export default async function SiteHeader() {
  const session = await auth();
  const login = (session?.user as { login?: string } | undefined)?.login;
  const adminAccess = isAdmin(login);

  return (
    <div className="global-header mx-auto w-full max-w-7xl px-4 pt-4 md:px-8">
      <header className="site-header">
        <Logo />
        <nav className="order-last flex w-full flex-wrap justify-center gap-4 text-sm font-medium lg:order-none lg:w-auto">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-teal-700">
              {label}
            </Link>
          ))}
        </nav>
        {session?.user ? (
          <div className="auth-actions">
            <NotificationBell />
            <span className="user-name">{session.user.name}</span>
            {adminAccess && (
              <Link href="/admin/kerkesat" className="button button-secondary">
                Paneli
              </Link>
            )}
            <form
              action={async () => {
                "use server";
                await signOut();
              }}
            >
              <button className="button button-secondary">Dil</button>
            </form>
          </div>
        ) : (
          <Link href="/hyr" className="button button-primary">
            Hyr / Regjistrohu
          </Link>
        )}
      </header>
    </div>
  );
}
