import { rateLimit } from 'express-rate-limit';
/**
 * Pembatas Percobaan Login (Anti Brute-Force):
 * - Membatasi maksimal 10 percobaan login yang gagal dalam rentang waktu 15 menit per IP.
 * - Jika login berhasil (skipSuccessfulRequests: true), kuota percobaan tidak berkurang.
 * - Memberikan respon penolakan ramah dalam Bahasa Indonesia jika ambang batas terlampaui.
 */
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 menit
    max: 10, // Maksimal 10 percobaan gagal
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Terlalu banyak percobaan login yang gagal. Demi keamanan akun Anda, silakan coba lagi setelah 15 menit.',
    },
});
/**
 * Pembatas Akses API Umum (Anti DDoS / Scraping):
 * - Membatasi maksimal 1200 request per 15 menit per IP agar sistem tetap stabil dan responsif.
 */
export const apiGeneralLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1200,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Lalu lintas permintaan ke server terlalu padat. Silakan tunggu beberapa saat.',
    },
});
