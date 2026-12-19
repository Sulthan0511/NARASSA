import { error, json, readBody } from "@/lib/api";
import { getDB } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";

function normalizePhone(raw: string): string {
  const digits = raw.replace(/[\s\-().+]/g, "");
  if (!digits) return "";
  if (digits.startsWith("62")) return "0" + digits.slice(2);
  if (digits.startsWith("8")) return "0" + digits;
  return digits;
}

export async function POST(req: Request) {
  const body = await readBody<{ identifier: string; password: string }>(req);
  const rawIdentifier = (body.identifier || "").trim();
  const identifier = rawIdentifier.toLowerCase();
  const normalizedPhone = normalizePhone(rawIdentifier);
  const password = body.password || "";
  if (!identifier || !password) return error("Email/Nomor WhatsApp dan password wajib diisi.");

  const db = await getDB();
  const user = db.users.find((u) => {
    if (u.email.toLowerCase() === identifier) return true;
    if (normalizedPhone && u.phone) {
      return normalizePhone(u.phone) === normalizedPhone;
    }
    return false;
  });
  if (!user) return error("Akun tidak ditemukan.");
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return error("Password salah.");

  await setSessionCookie(user.id);
  return json({ ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
