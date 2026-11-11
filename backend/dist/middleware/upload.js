import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    },
});
const fileFilter = (_req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'application/pdf'];
    if (allowedMimes.includes(file.mimetype.toLowerCase())) {
        cb(null, true);
    }
    else {
        cb(new Error('Tipe file tidak didukung. Hanya file JPG, PNG, WEBP, dan PDF yang diizinkan.'));
    }
};
export const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // Mengizinkan foto mentah kamera HP hingga 10MB
    fileFilter,
});
/**
 * Otomatis kompresi gambar foto dari kamera HP:
 * - Mengoreksi orientasi foto secara otomatis berdasarkan tag EXIF (agar foto tidak terbalik/miring)
 * - Me-resize resolusi maksimum ke 1280px (sangat tajam & ideal untuk layar laptop & HP)
 * - Mengonversi ke format modern WebP kualitas 80% (menghemat memori hingga ~95%)
 * - Menghapus file mentah awal agar tidak memenuhi harddisk
 * - Memperbarui metadata file multer (filename, path, mimetype, size)
 */
async function processCompressFile(file) {
    if (!file || !file.path)
        return;
    const imageMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!imageMimes.includes(file.mimetype.toLowerCase())) {
        return; // Dokumen PDF tidak perlu dikompresi gambar
    }
    const originalPath = file.path;
    const parsed = path.parse(originalPath);
    const compressedFilename = `${parsed.name}-opt.webp`;
    const compressedPath = path.join(parsed.dir, compressedFilename);
    try {
        const info = await sharp(originalPath)
            .rotate() // Auto-orient berdasarkan sensor kemiringan kamera HP
            .resize({
            width: 1280,
            height: 1280,
            fit: 'inside',
            withoutEnlargement: true,
        })
            .webp({
            quality: 80,
            effort: 4,
        })
            .toFile(compressedPath);
        // Hapus file mentah awal yang berukuran besar
        if (fs.existsSync(originalPath)) {
            try {
                fs.unlinkSync(originalPath);
            }
            catch (err) {
                console.warn('[Auto-Compress] Gagal menghapus file mentah:', err);
            }
        }
        // Perbarui metadata file agar controller otomatis menggunakan file WebP terkompresi
        file.filename = compressedFilename;
        file.path = compressedPath;
        file.mimetype = 'image/webp';
        file.size = info.size;
        console.log(`[Auto-Compress] Berhasil mengompresi ${file.originalname} -> ${info.size} bytes (${compressedFilename})`);
    }
    catch (err) {
        console.warn(`[Auto-Compress] Gagal mengompres ${file.originalname}, menggunakan file asli:`, err);
    }
}
/**
 * Express Middleware untuk memproses seluruh file upload (single / array)
 */
export const compressImages = async (req, _res, next) => {
    try {
        if (req.file) {
            await processCompressFile(req.file);
        }
        if (req.files && Array.isArray(req.files)) {
            await Promise.all(req.files.map((f) => processCompressFile(f)));
        }
        next();
    }
    catch (err) {
        next(err);
    }
};
