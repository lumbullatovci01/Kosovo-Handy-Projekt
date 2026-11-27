export function getAdminLogins(): string[] {
  return (process.env.ADMIN_LOGINS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdmin(login: string | undefined | null): boolean {
  if (!login) return false;
  return getAdminLogins().includes(login.toLowerCase());
}