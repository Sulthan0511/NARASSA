/**
 * ============================================================================
 *  src/lib/db.ts  —  LAPISAN AKSES DATA NARASSA (adapter)
 * ============================================================================
 *
 *  APA INI?
 *    Satu-satunya pintu baca/tulis data aplikasi. Semua halaman & API route
 *    memanggil `getDB()` (baca) dan `mutate()` (tulis) — TIDAK ada kode lain
 *    yang boleh menyentuh database secara langsung.
 *
 *  DUA MODE (dipilih otomatis dari environment variable):
 *    1. MODE SUPABASE (dipakai di Vercel / production)
 *       Env `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` terisi
 *       -> data dibaca/ditulis ke Postgres milik Supabase (gratis, free tier)
 *          lewat REST (PostgREST) memakai @supabase/supabase-js.
 *       -> Penulisan memakai fungsi database `sync_collection()` yang ada di
 *          `supabase/schema.sql` (upsert baris + hapus baris yang hilang).
 *
 *    2. MODE LOKAL / OFFLINE (tanpa env)
 *       -> data dibaca/ditulis ke `data/db.json` (seperti aplikasi awal),
 *          dipakai untuk pengembangan lokal tanpa koneksi Supabase.
 *
 *  KENAPA DIBUAT ADAPTER?
 *    Agar 39 file pemanggil (halaman + API) tidak perlu berubah: kontrak
 *    `getDB()` dan `mutate(fn)` tetap sama (hanya menjadi async karena
 *    jaringan). Di Vercel filesystem bersifat read-only, sehingga `db.json`
 *    TIDAK bisa dipakai untuk menyimpan data pendaftaran/donasi — maka
 *    Supabase menjadi penyimpanan permanen resmi.
 *
 *  KEAMANAN (free tier):
 *    - `SUPABASE_SERVICE_ROLE_KEY` HANYA untuk kode server (file ini tidak
 *      pernah di-import komponen "use client"). Jangan pakai awalan
 *      NEXT_PUBLIC_ untuk kedua env tersebut.
 *    - Row Level Security aktif di semua tabel tanpa policy -> client anon
 *      TIDAK bisa membaca/menulis apa pun; hanya service role (server) yang
 *      bisa, karena service role melewati RLS.
 *
 *  CATATAN KONSISTENSI:
 *    - Ada cache snapshot sangat pendek (2 detik) per instance serverless
 *      untuk mengurangi jumlah query. Setiap `mutate()` langsung membatalkan
 *      cache, sehingga data hasil tulis langsung terlihat di instance yang
 *      sama. Di instance lain maksimal telat ~2 detik.
 * ============================================================================
 */
import fs from "fs";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { buildSeed, DEFAULT_PAYMENT_ACCOUNTS } from "./seed";
import type { DB, GalleryItem, PaymentAccount } from "./types";

/** Nama tabel di Supabase — harus SAMA dengan yang ada di supabase/schema.sql */
const TABLES = [
  "users",
  "donations",
  "txs",
  "activities",
  "applications",
  "certificates",
  "attendance",
  "notifications",
  "blog",
  "feed",
  "fundraising",
  "recurring",
  "supporters",
  "csr",
  "otps",
  "settings",
] as const;

type TableName = (typeof TABLES)[number];

/* -------------------------------------------------------------------------- */
/* Klien Supabase (server only)                                               */
/* -------------------------------------------------------------------------- */

let supabase: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const projectUrl = url.trim();
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(projectUrl);
  } catch {
    throw new Error(
      "SUPABASE_URL tidak valid. Isi dengan Project URL dari Supabase, contoh: https://<project-ref>.supabase.co."
    );
  }
  if (!['https:', 'http:'].includes(parsedUrl.protocol) || !parsedUrl.hostname) {
    throw new Error(
      "SUPABASE_URL tidak valid. Isi dengan Project URL dari Supabase, contoh: https://<project-ref>.supabase.co."
    );
  }
  if (!supabase) {
    supabase = createClient(projectUrl, key.trim(), {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  return supabase;
}

/** True bila aplikasi sedang terhubung ke Supabase. */
export function isCloudDB(): boolean {
  return getSupabaseClient() !== null;
}

/* -------------------------------------------------------------------------- */
/* Cache snapshot singkat                                                     */
/* -------------------------------------------------------------------------- */

const CACHE_TTL_MS = 30_000;
/** Setelah TTL, data lama tetap dipakai (sambil diperbarui di latar belakang) hingga batas ini. */
const STALE_MAX_MS = 10 * 60_000;

/** State disimpan di globalThis agar dipakai bersama oleh semua module/route
 *  (saat dev Next bisa memuat module yang sama lebih dari sekali). */
const state = ((globalThis as any).__narassaDb ??= {
  cache: null,
  inflight: null,
  version: 0,
  writeQueue: Promise.resolve(),
}) as {
  cache: { at: number; data: DB } | null;
  /** fetch yang sedang berjalan — request bersamaan berbagi satu fetch (16 query) */
  inflight: Promise<DB> | null;
  /** naik setiap mutate(); mencegah fetch lama menimpa cache yang lebih baru */
  version: number;
  /** antrean tulis berurutan agar scan/mutasi bersamaan tidak saling menimpa */
  writeQueue: Promise<unknown>;
};

/* -------------------------------------------------------------------------- */
/* Fallback lokal (data/db.json) — mode dev tanpa Supabase                    */
/* -------------------------------------------------------------------------- */

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");
let localDB: DB | null = null;

function loadLocal(): DB {
  if (localDB) return localDB;
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const seed = buildSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed));
    localDB = seed;
    return localDB;
  }
  try {
    localDB = JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as DB;
    return localDB;
  } catch {
    const seed = buildSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed));
    localDB = seed;
    return localDB;
  }
}

function persistLocal(db: DB) {
  localDB = db;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = DB_PATH + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(db));
    fs.renameSync(tmp, DB_PATH);
  } catch (err) {
    console.error("Gagal menyimpan data lokal:", err);
  }
}

/* -------------------------------------------------------------------------- */
/* API PUBLIK                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Baca seluruh isi database (15 tabel) sebagai satu objek DB.
 * @returns Promise<DB> — wajib di-`await` dari route handler / server component.
 */
export async function getDB(opts: { fresh?: boolean } = {}): Promise<DB> {
  const age = state.cache ? Date.now() - state.cache.at : Infinity;
  if (state.cache && age < CACHE_TTL_MS) return state.cache.data;

  const client = getSupabaseClient();

  // Mode lokal -------------------------------------------------------------
  if (!client) {
    const data = loadLocal();
    state.cache = { at: Date.now(), data };
    return data;
  }

  // Mode Supabase: satu refresh dibagi ke semua request yang bersamaan ------
  if (!state.inflight) {
    const version = state.version;
    state.inflight = fetchAll(client)
      .then((db) => {
        if (version === state.version) state.cache = { at: Date.now(), data: db };
        return db;
      })
      .catch((err) => {
        console.warn("[DB] Supabase fetchAll failed, falling back to local database:", err.message);
        const local = loadLocal();
        state.cache = { at: Date.now(), data: local };
        return local;
      })
      .finally(() => {
        state.inflight = null;
      });
  }

  // stale-while-revalidate: jangan blokir request demi 16 query bila ada data lama
  if (!opts.fresh && state.cache && age < STALE_MAX_MS) {
    state.inflight.catch(() => {});
    return state.cache.data;
  }
  return state.inflight;
}

async function fetchAll(client: SupabaseClient): Promise<DB> {
  const localFallback = loadLocal() as unknown as Record<TableName, unknown[]>;

  const pairs = await Promise.all(
    TABLES.map(async (table) => {
      try {
        const { data, error } = await client.from(table).select("*");
        if (error) {
          console.warn(`[DB] Supabase tabel "${table}" error: ${error.message}. Menggunakan data lokal.`);
          return [table, localFallback[table] ?? []] as const;
        }
        return [table, data ?? []] as const;
      } catch (err: any) {
        console.warn(`[DB] Gagal fetch tabel "${table}" dari Supabase (${err?.message || "network error"}). Menggunakan data lokal.`);
        return [table, localFallback[table] ?? []] as const;
      }
    })
  );
  const db = Object.fromEntries(pairs) as unknown as DB;
  const feeSetting = db.settings?.find((s) => s.key === "activity_fees")?.value;
  if (feeSetting && typeof feeSetting === "object" && !Array.isArray(feeSetting)) {
    const feeMap = feeSetting as Record<string, number>;
    db.activities = db.activities.map((a) => ({
      ...a,
      fee: a.fee !== undefined && a.fee !== null ? Number(a.fee) : Number(feeMap[a.id] ?? 0),
    }));
  }
  const driveSetting = db.settings?.find((s) => s.key === "activity_drive_links")?.value;
  if (driveSetting && typeof driveSetting === "object" && !Array.isArray(driveSetting)) {
    const driveMap = driveSetting as Record<string, string>;
    db.activities = db.activities.map((a) => ({
      ...a,
      driveUrl: a.driveUrl || driveMap[a.id] || "",
    }));
  }
  const certTemplateSetting = db.settings?.find((s) => s.key === "activity_cert_templates")?.value;
  if (
    certTemplateSetting &&
    typeof certTemplateSetting === "object" &&
    !Array.isArray(certTemplateSetting)
  ) {
    const tplMap = certTemplateSetting as Record<string, string>;
    db.activities = db.activities.map((a) => ({
      ...a,
      certificateTemplate: a.certificateTemplate || tplMap[a.id] || "",
    }));
    db.certificates = db.certificates.map((c) => ({
      ...c,
      templateUrl: c.templateUrl || (c.activityId ? tplMap[c.activityId] : "") || "",
    }));
  }
  return db;
}

/**
 * Jalankan satu transaksi logika tulis.
 *
 * Pola pemakaian (tetap sama sejak awal proyek):
 *   const baru = await mutate((m) => {
 *     m.users.push(satuOrang);      // ubah objek in-memory
 *     m.otps.splice(0, 1);          // hapus baris juga didukung
 *     return satuOrang;             // nilai kembalian disampaikan ke pemanggil
 *   });
 *
 * Cara kerja:
 *   1. Salin snapshot database (structuredClone).
 *   2. Jalankan fungsi Anda pada salinan kerja.
 *   3. Bandingkan 15 tabel — yang berubah saja yang dikirim ke Supabase.
 *   4. Kirim ke fungsi SQL `sync_collection()` (upsert seluruh baris pada
 *      tabel itu + hapus baris yang tidak ada lagi) -> atomik di sisi database.
 *   5. Batalkan cache.
 */
export async function mutate<T>(fn: (db: DB) => T): Promise<T> {
  const run = state.writeQueue.then(async () => {
    const db = await getDB({ fresh: true }); // tulis tidak boleh memakai data basi
    const before = structuredClone(db) as unknown as Record<TableName, unknown[]>;
    const result = fn(db);
    const after = db as unknown as Record<TableName, unknown[]>;

    const changed = TABLES.filter(
      (t) => JSON.stringify(before[t]) !== JSON.stringify(after[t])
    );

    if (changed.includes("activities")) {
      const feeMap: Record<string, number> = {};
      const driveMap: Record<string, string> = {};
      const tplMap: Record<string, string> = {};
      for (const a of db.activities) {
        if ((a.fee ?? 0) > 0) feeMap[a.id] = Number(a.fee);
        if (a.driveUrl?.trim()) driveMap[a.id] = a.driveUrl.trim();
        if (a.certificateTemplate?.trim()) tplMap[a.id] = a.certificateTemplate.trim();
      }
      const upsertSetting = (key: string, value: unknown) => {
        const existing = db.settings.find((s) => s.key === key);
        if (existing) existing.value = value;
        else db.settings.push({ key, value });
      };
      upsertSetting("activity_fees", feeMap);
      upsertSetting("activity_drive_links", driveMap);
      upsertSetting("activity_cert_templates", tplMap);
      if (!changed.includes("settings")) changed.push("settings");
    }

    if (changed.length > 0) {
      persistLocal(db); // Selalu simpan salinan lokal sebagai backup aman
      const client = getSupabaseClient();
      if (client) {
        for (const table of changed) {
          const { error } = await client.rpc("sync_collection", {
            p_table: table,
            p_rows: after[table] as unknown[],
          });
          if (error) {
            console.error(
              `[DB] Gagal sync tabel "${table}" ke Supabase: ${error.message}`
            );
            throw new Error(
              `Gagal menyimpan perubahan ke database (${table}): ${error.message}`
            );
          }
        }
      }
    }

    state.version++;
    state.cache = { at: Date.now(), data: db };
    return result;
  });

  state.writeQueue = run.catch(() => {});
  return run;
}

/** Pembuat ID unik (tidak berubah). */
export function uid(prefix = ""): string {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/** Rekening tujuan donasi (diatur admin); jatuh ke nilai default bila belum diatur/kosong. */
export function getPaymentAccounts(db: DB): PaymentAccount[] {
  const value = db.settings.find((s) => s.key === "payment_accounts")?.value;
  return Array.isArray(value) && value.length ? (value as PaymentAccount[]) : DEFAULT_PAYMENT_ACCOUNTS;
}

const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "gl-1",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
    activityId: "ac-2",
    date: "2026-11-10",
    createdAt: "2026-11-10",
  },
  {
    id: "gl-2",
    image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80",
    activityId: "ac-1",
    date: "2026-11-08",
    createdAt: "2026-11-08",
  },
  {
    id: "gl-3",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
    activityId: "ac-4",
    date: "2026-11-05",
    createdAt: "2026-11-05",
  },
  {
    id: "gl-4",
    image: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80",
    activityId: "ac-5",
    date: "2026-11-01",
    createdAt: "2026-11-01",
  },
  {
    id: "gl-5",
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
    activityId: "ac-1",
    date: "2026-10-28",
    createdAt: "2026-10-28",
  },
  {
    id: "gl-6",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    activityId: "ac-3",
    date: "2026-10-25",
    createdAt: "2026-10-25",
  },
  {
    id: "gl-7",
    image: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=1200&q=80",
    activityId: "ac-5",
    date: "2026-10-20",
    createdAt: "2026-10-20",
  },
  {
    id: "gl-8",
    image: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=1200&q=80",
    activityId: "ac-6",
    date: "2026-10-15",
    createdAt: "2026-10-15",
  },
];

export function getGalleryItems(db: DB): GalleryItem[] {
  const value = db.settings?.find((s) => s.key === "gallery_items")?.value;
  return Array.isArray(value) && value.length ? (value as GalleryItem[]) : DEFAULT_GALLERY_ITEMS;
}
