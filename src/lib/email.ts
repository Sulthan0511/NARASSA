/**
 * ============================================================================
 *  src/lib/email.ts — LAYANAN PENGIRIMAN EMAIL RESMI NARASSA
 * ============================================================================
 * 
 *  Fitur:
 *  - Mengirim email konfirmasi & terima kasih otomatis kepada:
 *    1. Donatur yang mengunggah bukti donasi
 *    2. Donatur saat donasinya disetujui/diverifikasi oleh admin
 *    3. Relawan yang berhasil mendaftar kegiatan
 * 
 *  Konfigurasi (.env.local opsional):
 *    SMTP_HOST (default: smtp.gmail.com)
 *    SMTP_PORT (default: 465 atau 587)
 *    SMTP_USER
 *    SMTP_PASS
 *    SMTP_FROM (default: "NARASSA Peduli <noreply@narassa.id>")
 * 
 *  Graceful Fallback:
 *    Jika SMTP belum dikonfigurasi, sistem mencatat pesan email di console
 *    tanpa melempar error, sehingga proses transaksi tetap 100% aman dan lancar.
 * ============================================================================
 */

import nodemailer, { type Transporter } from "nodemailer";

interface SmtpConfig {
  host?: string;
  port?: number;
  user?: string;
  pass?: string;
  from?: string;
}

function getSmtpConfig(): SmtpConfig {
  return {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 465,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || `"NARASSA Indonesia" <narassaindonesia@gmail.com>`,
  };
}

let transporter: Transporter | null = null;

function getTransporter() {
  const config = getSmtpConfig();
  if (!config.user || !config.pass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });
  }
  return transporter;
}

/** Helper pengiriman email dengan fallback aman */
async function sendMailSafe(options: { to: string; subject: string; html: string; text?: string }) {
  const config = getSmtpConfig();
  const mailer = getTransporter();

  if (!mailer || !options.to || !options.to.includes("@")) {
    console.log(
      `\n📧 [EMAIL SIMULASI / LOG] ${new Date().toLocaleTimeString()} -> To: ${options.to}\nSubject: ${options.subject}\n(SMTP_USER / SMTP_PASS belum diset di .env.local, email dicatat dengan aman)\n`
    );
    return { ok: true, simulated: true };
  }

  try {
    const info = await mailer.sendMail({
      from: config.from,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    console.log(`✅ [EMAIL TERKIRIM] ID: ${info.messageId} -> ${options.to}`);
    return { ok: true, messageId: info.messageId };
  } catch (err: any) {
    console.error(`⚠️ [EMAIL GAGAL TERKIRIM] To: ${options.to} - Error:`, err?.message || err);
    // Jangan lempar error agar tidak memutus flow transaksi pengguna
    return { ok: false, error: err?.message };
  }
}

/* -------------------------------------------------------------------------- */
/* 1. Email: Bukti Donasi Diterima & Menunggu Verifikasi                      */
/* -------------------------------------------------------------------------- */
export async function sendDonationSubmittedEmail(params: {
  to: string;
  donorName: string;
  campaignTitle: string;
  amount: string;
  txId: string;
  method: string;
  reference?: string;
}) {
  const subject = `Terima Kasih Atas Donasi Anda untuk "${params.campaignTitle}"`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f6f8f5; color: #1e293b; margin: 0; padding: 24px;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden;">
    <tr>
      <td style="background: linear-gradient(135deg, #142818, #1E7F3B); background-color: #142818; padding: 30px 28px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">NARASSA Indonesia</h1>
        <p style="margin: 8px 0 0; font-size: 14px; color: #dcf0e3;">Gerakan Kebaikan dan Solidaritas Sosial</p>
      </td>
    </tr>
    <tr>
      <td style="padding: 28px;">
        <p style="font-size: 15px; line-height: 1.6; color: #334155; margin: 0 0 12px;">Halo <strong>${params.donorName}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.6; color: #334155; margin: 0 0 20px;">
          Terima kasih yang sebesar-besarnya atas kebaikan dan kepedulian Anda. Bukti donasi yang Anda kirimkan telah berhasil kami terima dan saat ini sedang dalam proses verifikasi oleh tim administrasi NARASSA.
        </p>

        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #f2f8f4; border: 1px solid #dcf0e3; border-radius: 12px; padding: 16px 20px; margin: 0 0 20px;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px; width: 42%;">Program Donasi</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #0f172a; font-size: 13px; font-weight: 700; text-align: right;">${params.campaignTitle}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px;">Nominal Donasi</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #1E7F3B; font-size: 18px; font-weight: 800; text-align: right;">${params.amount}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px;">Metode Pembayaran</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #0f172a; font-size: 13px; font-weight: 700; text-align: right;">${params.method}</td>
          </tr>
          ${params.reference ? `
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px;">No. Referensi</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #0f172a; font-size: 13px; font-weight: 700; text-align: right;">${params.reference}</td>
          </tr>
          ` : ""}
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px;">ID Transaksi</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #0f172a; font-size: 13px; font-weight: 700; font-family: monospace; text-align: right;">${params.txId}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64748b; font-size: 13px;">Status</td>
            <td style="padding: 10px 0 10px 12px; text-align: right;">
              <span style="display: inline-block; background: #fef3c7; color: #92400e; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px;">Menunggu Verifikasi Admin</span>
            </td>
          </tr>
        </table>

        <p style="font-size: 13px; line-height: 1.6; color: #64748b; margin: 0;">
          Setelah diverifikasi oleh staf admin kami, Anda akan menerima email konfirmasi bahwa dana donasi telah resmi disalurkan ke dalam program terkait.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 18px 28px; background: #f8fafc; border-top: 1px solid #f1f5f9; text-align: center; font-size: 12px; color: #94a3b8;">
        <p style="margin: 0 0 6px;">© ${new Date().getFullYear()} NARASSA Indonesia. Membina Generasi, Mengukir Kebaikan.</p>
        <p style="margin: 0;">Pertanyaan atau kendala? Hubungi tim kami di <a href="mailto:narassaindonesia@gmail.com" style="color: #1E7F3B; text-decoration: none; font-weight: 600;">narassaindonesia@gmail.com</a></p>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  return sendMailSafe({ to: params.to, subject, html });
}

/* -------------------------------------------------------------------------- */
/* 2. Email: Donasi Dikonfirmasi / Disetujui Admin                            */
/* -------------------------------------------------------------------------- */
export async function sendDonationConfirmedEmail(params: {
  to: string;
  donorName: string;
  campaignTitle: string;
  amount: string;
  txId: string;
}) {
  const subject = `Donasi Anda Telah Terverifikasi – Terima Kasih! (${params.campaignTitle})`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f6f8f5; color: #1e293b; margin: 0; padding: 24px;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden;">
    <tr>
      <td style="background: linear-gradient(135deg, #142818, #1E7F3B); background-color: #1E7F3B; padding: 30px 28px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800;">✓ Donasi Dikonfirmasi</h1>
        <p style="margin: 8px 0 0; font-size: 14px; color: #dcf0e3;">NARASSA Indonesia</p>
      </td>
    </tr>
    <tr>
      <td style="padding: 28px;">
        <p style="font-size: 15px; line-height: 1.6; color: #334155; margin: 0 0 12px;">Halo <strong>${params.donorName}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.6; color: #334155; margin: 0 0 20px;">
          Kabar baik! Donasi Anda telah berhasil <strong>diverifikasi dan disetujui</strong> oleh tim kami. Bantuan Anda kini telah masuk ke dalam dana terkumpul program dan siap disalurkan kepada mereka yang membutuhkan.
        </p>

        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #f2f8f4; border: 1px solid #a7f3d0; border-radius: 12px; padding: 16px 20px; margin: 0 0 20px;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px; width: 42%;">Program Tujuan</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #0f172a; font-size: 13px; font-weight: 700; text-align: right;">${params.campaignTitle}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px;">Dana Diterima</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #1E7F3B; font-size: 18px; font-weight: 800; text-align: right;">${params.amount}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px;">ID Transaksi</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #0f172a; font-size: 13px; font-weight: 700; font-family: monospace; text-align: right;">${params.txId}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64748b; font-size: 13px;">Status</td>
            <td style="padding: 10px 0 10px 12px; text-align: right;">
              <span style="display: inline-block; background: #d1fae5; color: #065f46; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px;">✓ Terkonfirmasi</span>
            </td>
          </tr>
        </table>

        <p style="font-size: 14px; line-height: 1.6; color: #334155; margin: 0;">
          Setiap rupiah yang Anda titipkan sangat berarti dalam mewujudkan harapan bagi saudara-saudara kita. Semoga kebaikan Anda dibalas dengan keberkahan berlipat ganda.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 18px 28px; background: #f8fafc; border-top: 1px solid #f1f5f9; text-align: center; font-size: 12px; color: #94a3b8;">
        <p style="margin: 0;">© ${new Date().getFullYear()} NARASSA Indonesia. Terima kasih atas ketulusan Anda.</p>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  return sendMailSafe({ to: params.to, subject, html });
}

/* -------------------------------------------------------------------------- */
/* 3. Email: Pendaftaran Relawan (Volunteer) Berhasil                         */
/* -------------------------------------------------------------------------- */
export async function sendVolunteerRegisteredEmail(params: {
  to: string;
  volunteerName: string;
  activityTitle: string;
  category: string;
  date: string;
  location: string;
  volunteerId: string;
}) {
  const subject = `Pendaftaran Relawan Berhasil: ${params.activityTitle} – NARASSA`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f6f8f5; color: #1e293b; margin: 0; padding: 24px;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden;">
    <tr>
      <td style="background: linear-gradient(135deg, #142818, #1E7F3B); background-color: #142818; padding: 30px 28px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800;">Selamat Bergabung!</h1>
        <p style="margin: 8px 0 0; font-size: 14px; color: #dcf0e3;">Komunitas Relawan NARASSA Indonesia</p>
      </td>
    </tr>
    <tr>
      <td style="padding: 28px;">
        <p style="font-size: 15px; line-height: 1.6; color: #334155; margin: 0 0 12px;">Halo <strong>${params.volunteerName}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.6; color: #334155; margin: 0 0 20px;">
          Terima kasih telah bersedia meluangkan waktu dan energi untuk sesama. Pendaftaran Anda untuk kegiatan kerelawanan <strong>"${params.activityTitle}"</strong> telah kami terima!
        </p>

        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #f2f8f4; border: 1px solid #dcf0e3; border-radius: 12px; padding: 16px 20px; margin: 0 0 20px;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px; width: 42%;">Nama Kegiatan</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #0f172a; font-size: 13px; font-weight: 700; text-align: right;">${params.activityTitle}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px;">Kategori</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; text-align: right;">
              <span style="display: inline-block; background: #dcf0e3; color: #142818; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 6px;">${params.category}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px;">Waktu / Tanggal</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #0f172a; font-size: 13px; font-weight: 700; text-align: right;">${params.date}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px;">Lokasi</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #0f172a; font-size: 13px; font-weight: 700; text-align: right;">${params.location}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px dashed #cbd5e1; color: #64748b; font-size: 13px;">ID Relawan</td>
            <td style="padding: 10px 0 10px 12px; border-bottom: 1px dashed #cbd5e1; color: #0f172a; font-size: 13px; font-weight: 700; font-family: monospace; text-align: right;">${params.volunteerId}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64748b; font-size: 13px;">Status Pendaftaran</td>
            <td style="padding: 10px 0 10px 12px; text-align: right; color: #b45309; font-size: 13px; font-weight: 700;">Menunggu Seleksi Admin</td>
          </tr>
        </table>

        <p style="font-size: 13px; line-height: 1.6; color: #64748b; margin: 0;">
          Tim panitia akan meninjau motivasi pendaftaran Anda. Informasi teknis pelaksanaan dan grup koordinasi akan diperbarui melalui dashboard akun NARASSA Anda.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 18px 28px; background: #f8fafc; border-top: 1px solid #f1f5f9; text-align: center; font-size: 12px; color: #94a3b8;">
        <p style="margin: 0 0 6px;">© ${new Date().getFullYear()} NARASSA Indonesia. Bergerak Bersama Memberi Makna.</p>
        <p style="margin: 0;">Pertanyaan? Hubungi koordinator di <a href="mailto:narassaindonesia@gmail.com" style="color: #1E7F3B; text-decoration: none; font-weight: 600;">narassaindonesia@gmail.com</a></p>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  return sendMailSafe({ to: params.to, subject, html });
}
