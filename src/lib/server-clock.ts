import { cookies } from "next/headers";
import { getNow, isDemoMode } from "./clock";

export const CLOCK_OFFSET_COOKIE = "mulaqaat_clock_offset_h";

export async function getServerNow(): Promise<Date> {
  if (!isDemoMode()) return getNow(0);
  const cookieStore = await cookies();
  const raw = cookieStore.get(CLOCK_OFFSET_COOKIE)?.value;
  const offset = raw ? Number(raw) : 0;
  return getNow(Number.isFinite(offset) ? offset : 0);
}
