import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";

export default async function AdminEntryPage() {
  const session = await auth();
  const login = (session?.user as { login?: string } | undefined)?.login;

  if (!isAdmin(login)) redirect("/hyr-admin");
  redirect("/admin/kerkesat");
}
