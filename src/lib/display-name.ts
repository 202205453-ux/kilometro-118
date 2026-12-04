export function normalizeDisplayName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.normalize("NFC").trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 60 || /[\p{Cc}\p{Cf}]/u.test(name)) return null;
  return name;
}

export function firstName(name: string) {
  return name.split(" ")[0];
}
