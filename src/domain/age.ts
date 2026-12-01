/**
 * Pure 18+ age gate logic. No I/O or framework imports.
 */

export function parseDob(dobIso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dobIso.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

export function calculateAge(dob: Date, now: Date): number {
  const nowYear = now.getUTCFullYear();
  const nowMonth = now.getUTCMonth();
  const nowDay = now.getUTCDate();

  const dobYear = dob.getUTCFullYear();
  const dobMonth = dob.getUTCMonth();
  const dobDay = dob.getUTCDate();

  let age = nowYear - dobYear;
  if (nowMonth < dobMonth || (nowMonth === dobMonth && nowDay < dobDay)) {
    age -= 1;
  }
  return age;
}

export function isAdult(dob: Date, now: Date): boolean {
  const age = calculateAge(dob, now);
  return age >= 18 && age <= 120;
}
