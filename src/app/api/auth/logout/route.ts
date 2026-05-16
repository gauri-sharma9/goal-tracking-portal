import { clearSessionCookie } from "@/lib/auth/session";
import { ok } from "@/lib/utils/response";

export async function POST() {
  clearSessionCookie();
  return ok(null, "Logged out");
}