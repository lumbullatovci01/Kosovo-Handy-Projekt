import { neon } from "@neondatabase/serverless";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { isOwner } from "./lib/admin";
import { verifyPassword } from "./lib/password";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub,
    Google,
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "")
          .trim()
          .toLowerCase();
        const password = String(credentials?.password ?? "");
        const sql = neon(process.env.DATABASE_URL!);
        const [user] = await sql`
          SELECT name, password_hash, role FROM customers WHERE email = ${email}
        `;
        if (!user || !verifyPassword(password, user.password_hash)) return null;
        const prefix = user.role === "admin" ? "admin" : "email";
        return { id: `${prefix}:${email}`, name: user.name };
      },
    }),
  ],
  callbacks: {
    signIn({ account, profile }) {
      if (account?.provider === "github") {
        return isOwner(String(profile?.login ?? ""));
      }
      if (account?.provider === "google") {
        return profile?.email_verified === true;
      }
      return true;
    },
    jwt({ token, account, profile, user }) {
      if (account?.provider === "github" && profile?.login) {
        token.login = String(profile.login);
      }
      if (account?.provider === "google" && profile?.email) {
        token.login = profile.email.toLowerCase();
      }
      if (account?.provider === "credentials") {
        token.login = user.id;
      }
      return token;
    },
    session({ session, token }) {
      (session.user as { login?: string }).login = token.login as
        | string
        | undefined;
      return session;
    },
  },
});
