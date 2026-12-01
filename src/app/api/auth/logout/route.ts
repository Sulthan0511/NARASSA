import { json } from "@/lib/api";
import { clearSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await clearSessionCookie();
  } catch (err) {
    console.warn("[LOGOUT] Warning clearing session:", err);
  }
  return json({ ok: true });
}

export async function GET() {
  try {
    await clearSessionCookie();
  } catch (err) {
    console.warn("[LOGOUT] Warning clearing session:", err);
  }
  return json({ ok: true });
}
