/**
 * Script injeksi 73 peserta ke tabel `users` dan `applications`
 * untuk kegiatan NARASSA HIJAU (20 Desember 2026 — Mangrove Kalimireng, Gresik).
 *
 * Jalankan dengan:
 *   node scripts/inject-narassa-hijau.ts
 */
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { createClient } from "@supabase/supabase-js";

// Muat .env.local jika ada agar SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY terbaca
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf-8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
    }
  }
}

const RAW_CSV = `NO,EMAIL,NAMA,JENIS KELAMIN,ASAL,NO TELP
1,muh44044@gmail.com,Muh. Faried Nur Maulid Usman,Laki-Laki,GRESIK,87820976868
2,p.fierman07@gmail.com,Fierman Zulfani Putra,Laki-Laki,Surabaya,85708389782
3,assahara639@gmail.com,Madinatus Sahara,Perempuan,Surabaya,81515249490
4,alviraedison5@gmail.com,ALVIRA RAHMA EDISON,Perempuan,Gresik,895384990760
5,venyarzika@gmail.com,veny arzika khumaidah,Perempuan,Gresik,88989943787
6,alinawiyu@gmail.com,Alina Karomatul Aulia,Perempuan,Gresik,81231768837
7,perenelleflammel7@gmail.com,Izzatul Mulabbiyah,Perempuan,gresik,8563174126
8,mfth1999@gmail.com,Miftakul Wulandari,Perempuan,Gresik,81234909567
9,azaliyah.mielva26@student.uisi.ac.id,AZALIYAH TIRTA MIELVA,Perempuan,Gresik,881026830997
10,nabila.salsabila26@student.uisi.ac.id,Nabil Naura Salsabila,Perempuan,Gresik,82230100032
11,laily.fauziyah26@student.uisi.ac.id,Laily Fauziyah,Perempuan,Gresik,895633880376
12,mita122p@gmail.com,Mita,Perempuan,Gresik,85840915434
13,naasywasalsabila@gmail.com,nasywa aulia salsabila,Perempuan,Gresik,89518415547
14,berliyyan.maulana26@student.uisi.ac.id,Berliyyan Putri Maulana,Perempuan,mojokerto,85600552443
15,khoirotul.mahfazah26@student.uisi.ac.id,Khoirotul mahfazah,Perempuan,Gresik,85730419677
16,,Pristivia Amelia Putri,Perempuan,gresik,85746913673
17,nur.izzatin26@student.uisi.ac.id,Nur Ummu' Izzatin,Perempuan,gresik,85732175879
18,dhitasyafanur@gmail.com,Dhita Syafa Nurlaili,Perempuan,Gresik,81259526843
19,lutfika.natasya26@student.uisi.ac.id,Lutfika Amin Natasya,Perempuan,Gresik,85784649895
20,achafshoh@gmail.com,Enjelina Zanuba Arifah C,Perempuan,Gresik,82131609724
21,azza.azmi25@student.uisi.ac.id,Azza Laili Azmi,Perempuan,Gresik,81554190226
22,febiola.atmanagari26@student.uisi.ac.id,Febiola Nuzula Atmanagari,Perempuan,Gresik,82330709312
23,novianasyahfitri6@gmail.com,Noviana Syahfitri,Perempuan,Gresik,82335946989
24,ditaazzahro22@gmai.com,Dita Revina Azzahro,Perempuan,Gresik,81250111687
25,shobrinahaniifah26@gmail.com,Shobrina Ziyadatul Haniifah,Perempuan,Sidoarjo,881026381973
26,icanarysha@gmail.com,Narysha Citra Aulia Choiri,Perempuan,Sidoarjo,82225280076
27,imeldaseptyanto@gmail.com,veryscha Imelda septyanto,Perempuan,Gresik,85604638048
28,25010714267@mhs.unesa.ac.id,Zerlinda Amelia Saputri,Perempuan,Bojonegoro,85806588314
29,thegracefulsyaa.erikha@gmail.com,Syaifudin Al Ansori,Laki-Laki,Surabaya,85808410924
30,revaniasaputri339@gmail.com,revania yusuf saputri,Perempuan,Gresik,85791218712
31,penikmatcoffe@30gmail.com,Nur Amalina,Perempuan,Mojokerto,87816477625
32,arinihassisaljannah@gmail.com,Arini Hassisal Jannah,Perempuan,gresik,82338064759
33,wardatulhanifah572@gmail.com,Wardatul Hanifah,Perempuan,Gresik,88991472157
34,izzatuntuntun@gmail.com,Izzatun nisa,Perempuan,jawa Timur,8813138915
35,tsaninajwa4@gmail.com,Najwa Tsani,Perempuan,Gresik,85876491499
36,nakhlasusan@gmail.com,Nakhla Susanti,Perempuan,Gresik,82234564680
37,endahrahayu0303@gmail.com,ENDAH TRIRAHAYU,Perempuan,Gresik,81336418535
38,anggilistiyanursuci@gmail.com,ANGGI LISTIYA NURSUCI,Perempuan,Tulungagung,85815327995
39,iinfajarhidayah02@gmail.com,IIN FAJAR HIDAYAH,Perempuan,TULUNGAGUNG,88805144383
40,nabilawafrotul@gmail.com,Nabila Wafrotul Fathiyyah,Perempuan,Sugio,81359226393
41,tyasalivia.n.shofa@gmail.com,Tyas Alivia Nailis Shofa,Perempuan,Surabaya,85151845883
42,soeeekhibbb@gmail.com,Cantika Aura Putri Sakinah,Perempuan,Malang,85707554900
43,anandanoftafariska@gmail.com,Ananda Nofta Fariska,Perempuan,Surabaya,85733693754
44,savinaarrahmah998@gmail.com,Savina Ar Rahmah,Perempuan,Gresik,85790211625
45,26080554069@mhs.unesa.ac.id,Herin Yuliawati,Perempuan,Sidoarjo,85745880472
46,Aisyprr@gmail.com,AISYAH PUTRI RIZQI RAMADHANI,Perempuan,Surabaya,85747002278
47,abdilahsf02@gmail.com,Abdiilah Sulfany,Perempuan,GRESIK,89671849478
48,afifahnurul2602@gmail.com,AFIFAH NURUL ZUHROH,Perempuan,Surabaya,82131946902
49,febiauliya761@gmail.com,Febi Auliya Azzahra,Perempuan,Surabaya,83843232982
50,zarstoryza@gmail.com,Adriyani Candraningtyas,Perempuan,Gresik,85745284657
51,nabilashakib91@gmail.com,Amirah Nabilah Zakiyyah Munir,Perempuan,surabaya,81233542894
52,zee.hikmah14@gmail.com,Ziyadatul Hikmah,Perempuan,Gresik,85706406564
53,yufikasinta@gmail.com,Yufika Yasinta,Perempuan,Gresik,81217337067
54,yulitaaf28@gmail.com,YULITA DWI NOR AFIFAH,Perempuan,Gresik,85732982402
55,griskatara@gmail.com,Griska Tara Aprilia,Perempuan,Gresik,85771738927
56,yuliot403@gmail.com,Reza septyn Vergiana,Perempuan,Magelang,81358438180
57,alvirapira016@gmail.com,Alvira Ni'matus S,Perempuan,Sidoarjo,85732545906
58,mustafidatulilmyh@gmail.com,Mustafidatul Ilmiyah,Perempuan,Gresik,89624516464
59,khotima.alhusna@gmail.com,Siti Khotimatul Khusnah,Perempuan,Gresik,85648437848
60,dinamaulana995@gmail.com,Dina Silvia Maulana,Perempuan,Lamongan,81772833954
61,dzakiyfaruq2@gmail.com,Muhammad Dzakiy Faruq Al Asyam,Laki-Laki,GRESIK,82142091963
62,muhammadivansyah2@gmail.com,Muhammad Ivansyah,Laki-Laki,Gresik,82142565953
63,melisclarisa@gmail.com,Melisa Clarisa,Perempuan,Lamongan,83872271836
64,navyaulung@gmail.com,navya ulung azizah,Perempuan,gresik,89515679788
65,ptrifatimaa@gmail.com,putri fatima,Perempuan,Gresik,88216921985
66,vika.aryani26@student.uisi.ac.id,Vika Aryani,Perempuan,Gresik,85746913451
67,dnadhifatussilmi@gmail.com,Daffi’ Nadhifatussilmi Pramodya,Perempuan,Gresik,85813384061
68,auliaekarahayu1722@gmail.com,AULIA EKA RAHAYU,Perempuan,Mojokerto,87756871148
69,fdsucc1@gmail.com,fidia suci pratiwi,Perempuan,Jombang,85708616537
70,intansalsa737@gmail.com,Intan Salsabila Al Faradisa,Perempuan,gresik,85936122158
71,salsabilafara1803@gmail.com,Anindya Salma Ayu Hafizah,Perempuan,Gresik.,85169762016
72,felisha.sumbayak24@student.uisi.ac.id,Felisha Nurmarsya Sumbayak,Perempuan,Gresik,
73,isnanda.saputra24@student.uisi.ac.id,Isnanda Saputra,Laki-Laki,Gresik,`;

const ACTIVITY_ID = "ac-narassa-hijau-2026";
const ACTIVITY_TITLE = "NARASSA HIJAU: Penanaman Mangrove & Edukasi Lingkungan";

function formatWhatsapp(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return digits;
  if (digits.startsWith("62")) return "0" + digits.slice(2);
  return "0" + digits;
}

function formatCity(raw: string): string {
  const clean = raw.trim().replace(/\.$/, "");
  if (!clean) return "";
  return clean
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

async function main() {
  const passwordHash = await bcrypt.hash("Narassa26#", 10);
  const lines = RAW_CSV.trim().split(/\r?\n/).slice(1);

  const dbPath = path.join(process.cwd(), "data", "db.json");
  let db: {
    users: any[];
    activities: any[];
    applications: any[];
    [key: string]: any[];
  } = fs.existsSync(dbPath)
    ? JSON.parse(fs.readFileSync(dbPath, "utf-8"))
    : { users: [], activities: [], applications: [] };

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const supabase =
    supabaseUrl && supabaseKey
      ? createClient(supabaseUrl, supabaseKey, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        })
      : null;

  if (supabase) {
    for (const table of ["users", "activities", "applications"] as const) {
      const { data, error } = await supabase.from(table).select("*");
      if (!error && Array.isArray(data)) {
        db[table] = data;
      }
    }
  }

  let act =
    db.activities.find((a) => a.id === ACTIVITY_ID) ||
    db.activities.find((a) =>
      String(a.title || "").toLowerCase().includes("narassa hijau")
    );
  const targetActivityId = act ? act.id : ACTIVITY_ID;
  if (!act) {
    act = {
      id: ACTIVITY_ID,
      title: ACTIVITY_TITLE,
      category: "Lingkungan",
      location: "Mangrove Kalimireng, Gresik",
      type: "On-site",
      organizer: "NARASSA Indonesia x Duta Lingkungan Gresik",
      verified: true,
      urgent: false,
      date: "2026-12-20",
      deadline: "2026-12-19",
      quota: 100,
      registered: 0,
      fee: 15000,
      image:
        "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80",
      requirements: [
        "Membawa botol minum pribadi (Tumblr)",
        "Mengenakan pakaian lapangan yang nyaman",
      ],
      perks: [
        "E-Sertifikat Resmi NARASSA",
        "Bibit Mangrove & Edukasi Lingkungan",
        "Relasi Komunitas Hijau",
      ],
      description:
        "Kegiatan NARASSA HIJAU berkolaborasi dengan Duta Lingkungan Gresik bertema \"Penanaman Mangrove, serta Edukasi Lingkungan\" pada 20 Desember 2026 di Mangrove Kalimireng, Gresik.",
      createdAt: "2026-12-01",
    };
    db.activities.unshift(act);
  }

  let usersCreated = 0;
  let usersUpdated = 0;
  let appsCreated = 0;

  for (const line of lines) {
    const [noStr, rawEmail, rawName, rawGender, rawCity, rawPhone] = line.split(",");
    const no = Number(noStr.trim());
    const name = rawName.trim();
    const gender = rawGender.trim();
    const city = formatCity(rawCity);
    const phone = formatWhatsapp(rawPhone || "");
    const cleanedEmail = rawEmail.replace(/[`\s]/g, "").toLowerCase();
    const email = cleanedEmail || `peserta.hijau.${no}@narassa.local`;

    let user = db.users.find(
      (u) =>
        u.email.toLowerCase() === email ||
        (phone && u.phone && formatWhatsapp(u.phone) === phone)
    );

    if (!user) {
      user = {
        id: `u-nh-${String(no).padStart(3, "0")}`,
        name,
        email,
        phone,
        passwordHash,
        role: "user",
        gender,
        city,
        bio: "Peserta Relawan NARASSA HIJAU — Mangrove Kalimireng, Gresik.",
        volunteerId: `NRS-NH-${String(no).padStart(4, "0")}`,
        createdAt: "2026-12-19",
      };
      db.users.push(user);
      usersCreated++;
    } else {
      user.name = user.name || name;
      if (phone && !user.phone) user.phone = phone;
      if (city && !user.city) user.city = city;
      if (gender && !user.gender) user.gender = gender;
      usersUpdated++;
    }

    const existingApp = db.applications.find(
      (a) => a.activityId === ACTIVITY_ID && a.userId === user!.id
    );
    if (!existingApp) {
      db.applications.push({
        id: `ap-nh-${String(no).padStart(3, "0")}`,
        activityId: ACTIVITY_ID,
        activityTitle: act.title,
        userId: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        motivation: "Berpartisipasi dalam aksi penanaman mangrove & edukasi lingkungan NARASSA HIJAU.",
        status: "Diterima",
        appliedDate: "2026-12-19",
      });
      appsCreated++;
    }
  }

  const totalAccepted = db.applications.filter(
    (a) => a.activityId === targetActivityId && a.status === "Diterima"
  ).length;
  act.fee = 15000;
  act.registered = totalAccepted;
  if (act.quota < totalAccepted) act.quota = totalAccepted;

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  fs.writeFileSync(dbPath, JSON.stringify(db));

  let cloudSynced = false;
  if (supabase) {
    for (const table of ["activities", "users", "applications"] as const) {
      const { error } = await supabase.rpc("sync_collection", {
        p_table: table,
        p_rows: db[table],
      });
      if (error) {
        console.warn(`[Supabase] Gagal sync tabel ${table}: ${error.message}`);
      } else {
        cloudSynced = true;
      }
    }
  }

  console.log("Injeksi NARASSA HIJAU selesai:", {
    totalParsed: lines.length,
    usersCreated,
    usersUpdated,
    appsCreated,
    registeredInNarassaHijau: act.registered,
    cloudSynced,
  });
}

main().catch((err) => {
  console.error("Gagal menjalankan injeksi:", err);
  process.exit(1);
});
