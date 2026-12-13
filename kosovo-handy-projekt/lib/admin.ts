export function getAdminLogins(): string[] {
  return (process.env.ADMIN_LOGINS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isOwner(login: string | undefined | null): boolean {
  if (!login) return false;
  return getAdminLogins().includes(login.toLowerCase());
}

export function isAdmin(login: string | undefined | null): boolean {
  if (!login) return false;
  // "admin:" is set only by auth.ts, based on the role in the database
  return login.startsWith("admin:") || isOwner(login);
}
