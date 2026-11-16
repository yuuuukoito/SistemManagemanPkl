/**
 * Utilitas Kompresi Foto Otomatis di Sisi Browser (Client-Side)
 * - Mencegah upload foto mentah berukuran raksasa (5MB - 10MB) dari kamera HP
 * - Mengubah dimensi maksimum foto ke 1280px secara proporsional
 * - Mengompresi kualitas JPEG ke 80% (menghemat ukuran hingga 90% - 95%)
 * - Mempercepat waktu upload dari hitungan belasan detik menjadi sekejap mata
 */
export async function compressImageClient(
  file: File,
  maxWidth = 1280,
  maxHeight = 1280,
  quality = 0.8
): Promise<File> {
  // Hanya proses jika file adalah gambar (jangan proses dokumen PDF atau file non-gambar)
  if (!file || !file.type.startsWith('image/')) {
    return file;
  }

  // Jika ukuran file sudah sangat kecil (<= 250 KB), tidak perlu dikompresi lagi
  if (file.size <= 250 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    // Pastikan berjalan di lingkungan browser
    if (typeof window === 'undefined') {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;

        // Hitung skala rasio agar aspek proporsi foto tidak gepeng/terdistorsi
        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file); // Fallback ke file asli jika canvas gagal diinisialisasi
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }

            const cleanBaseName = file.name.replace(/\.[^/.]+$/, '');
            const compressedFile = new File([blob], `${cleanBaseName}.jpg`, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });

            console.log(
              `[Auto-Compress HP] ${file.name}: ${(file.size / 1024).toFixed(1)} KB -> ${(compressedFile.size / 1024).toFixed(1)} KB (${Math.round((1 - compressedFile.size / file.size) * 100)}% lebih hemat)`
            );
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };

      img.onerror = () => {
        resolve(file); // Fallback aman
      };

      img.src = event.target?.result as string;
    };

    reader.onerror = () => {
      resolve(file);
    };

    reader.readAsDataURL(file);
  });
}
