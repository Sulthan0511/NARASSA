"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { api, toast } from "@/lib/client";
import GoogleSignInButton from "@/components/GoogleSignInButton";

function LoginInner() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") || "/";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api<any>("/api/auth/login", { body: { identifier, password } });
      toast(`Selamat datang, ${res.user.name}!`);
      router.push(res.user.role === "admin" && next === "/" ? "/admin" : next);
      router.refresh();
    } catch (err: any) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-gradient-to-br from-[#E6F4EA] via-[#F4FAF5] to-[#E3F1E7] flex items-center justify-center px-4 py-12">
      <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 sm:p-8 space-y-5 shadow-xl">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-[#EDF7EF] rounded-2xl flex items-center justify-center mx-auto border border-[#DCF0E3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-narassa-icon.svg" alt="NARASSA" className="h-9 w-auto" />
          </div>
          <h1 className="font-black text-[#111813] text-xl sm:text-2xl tracking-tight">
            Log In Akun NARASSA
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563]">Nyalakan Aksi Rangkul Asa</p>
        </div>

        {/* Google SSO Button */}
        <div className="space-y-4">
          <GoogleSignInButton next={next} action="login" />

          <div className="flex items-center gap-3">
            <span className="flex-1 h-px bg-slate-200" />
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              atau masuk dengan email
            </span>
            <span className="flex-1 h-px bg-slate-200" />
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4 text-xs">
          <div>
            <label className="text-[11px] font-extrabold tracking-wider text-slate-600 uppercase block">
              Email / Nomor WhatsApp
            </label>
            <div className="flex items-center border border-slate-200 rounded-xl mt-1.5 bg-white focus-within:ring-2 focus-within:ring-[#1E7F3B] focus-within:border-[#1E7F3B] transition">
              <Mail className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
              <input
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="email@domain.com / 0812..."
                className="w-full p-3 focus:outline-none bg-transparent text-slate-800 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-extrabold tracking-wider text-slate-600 uppercase block">
              Password
            </label>
            <div className="flex items-center border border-slate-200 rounded-xl mt-1.5 bg-white focus-within:ring-2 focus-within:ring-[#1E7F3B] focus-within:border-[#1E7F3B] transition">
              <Lock className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
              <input
                type={showPw ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-3 focus:outline-none bg-transparent text-slate-800 text-xs sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="p-2.5 text-slate-400 hover:text-slate-600 mr-1"
                aria-label="Tampilkan password"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center pt-0.5">
            <Link href="/auth/forgot" className="text-[#1E7F3B] hover:underline font-bold text-xs">
              Lupa Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 bg-gradient-to-r from-[#142818] to-[#1E7F3B] hover:opacity-95 text-white font-bold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            <span>{busy ? "Memproses..." : "Masuk Sekarang"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-xs text-center text-[#4B5563] pt-2 border-t border-slate-100">
          Belum punya akun?{" "}
          <Link
            href={next !== "/" ? `/auth/register?next=${encodeURIComponent(next)}` : "/auth/register"}
            className="text-[#1E7F3B] font-extrabold hover:underline"
          >
            Daftar Akun Baru
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}
