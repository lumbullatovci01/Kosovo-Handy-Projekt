const FEMALE_FIRST_NAMES = new Set([
  "blerta",
  "mimoza",
  "lirije",
  "lirje",
  "lirie",
  "leonita",
]);

const FEMALE_TRADES: Record<string, string> = {
  kopshtar: "kopshtare",
  elektricist: "elektriciste",
  hidraulik: "hidraulike",
  bravar: "bravare",
  marangoz: "marangoze",
  murator: "muratore",
  saldator: "saldatore",
  gipsist: "gipsiste",
  pastrues: "pastruese",
  transportues: "transportuese",
  kulmpunues: "kulmpunuese",
  bojaxhi: "bojaxhike",
  pllakaxhi: "pllakaxhike",
  xhamaxhi: "xhamaxhike",
  "teknik klimatizimi": "teknike klimatizimi",
  "servisues pajisjesh": "servisuese pajisjesh",
};

export function isFemaleName(fullName: unknown): boolean {
  const first = String(fullName ?? "")
    .trim()
    .toLowerCase()
    .split(/\s+/)[0];
  return FEMALE_FIRST_NAMES.has(first);
}

export function tradeLabel(trade: unknown, name: unknown): string {
  const original = String(trade ?? "").trim();
  if (!isFemaleName(name)) return original;

  const female = FEMALE_TRADES[original.toLowerCase()];
  if (!female) return original;

  const startsUpper = original.charAt(0) === original.charAt(0).toUpperCase();
  return startsUpper ? female.charAt(0).toUpperCase() + female.slice(1) : female;
}