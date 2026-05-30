# Buku Kecil Tentang Kita 📖✨

Sebuah aplikasi web berbentuk **Buku Digital Interaktif** yang mengubah berkas ekspor percakapan WhatsApp (.txt) Anda menjadi lembaran kisah kenangan sentimental yang manis, lucu, tulus, dan penuh nostalgia.

Proyek ini dibuat khusus sebagai kado memori hangat yang manis untuk merayakan kebersamaan sebelum ia kembali ke pondok pesantren selama setahun penuh.

---

## 🎨 Konsep Utama & Desain Visual

Aplikasi ini didesain menyerupai **Buku Harian Fisik / Scrapbook**, dilengkapi dengan:
- **Tampilan Buku Terbuka yang Estetik**: Di desktop otomatis tampil dua halaman berdampingan (Left Page & Right Page) lengkap dengan bayangan lekukan buku (*book spine*), pembatas benang rajutan, dan ornamen stiker retro. Di perangkat seluler gawai tampil mengalir satu halaman penuh agar sangat nyaman dibaca.
- **Warna & Atmosfer Twilight Melankolis**: Latar belakang bernuansa malam romantis yang lembut bercampur warna gandum kertas kuno (*aged wheat paper background*) yang nyaman di mata.
- **Tipografi Buku**: Judul mengalir elegan dengan font serif `'Playfair Display'`, dipadu catatan pinggir bergaya coretan tangan `'Caveat'` dan kenyamanan obrolan geometris modern `'Plus Jakarta Sans'`.

---

## 💎 Fitur-Fitur Interaktif

1. **WhatsApp Chat Parser Lokal**: Mengubah berkas `.txt` WhatsApp Anda langsung di peramban secara 100% lokal demi menjaga privasi penuh tanpa mengunggah data ke server luar.
2. **Timeline Berjudul (8 Bab Narasi)**:
   - *Bab 1 — Awalnya Cuma Tanya-Tanya*: Momen awal bersapa yang kikuk (Februari 2023).
   - *Bab 2 — Masa-Masa Rahasia*: Ketika pertanyaan sering dijawab sandi "Rahasia".
   - *Bab 3 — Inisial, Clue, dan Kepo*: Fase detektif inisial A, F, R yang jenaka.
   - *Bab 4 — Salting Tapi Nggak Ngaku*: Rasa bersemi yang bersembunyi di balik ejekan konyol.
   - *Bab 5 — Jeda yang Diam-Diam Panjang*: Fase sunyi semenjak kesibukan dunia mengambil panggung.
   - *Bab 6 — Chat yang Ramai Lagi*: Kembalinya tawa diiringi panggilan "Ayah" dan "Bunda".
   - *Bab 7 — Mei yang Nggak Biasa*: Bulan paling tebal, emosional, penuh dengan tawa dan ungkapan sayang jujur.
   - *Bab 8 — Sebelum Kamu Balik Pondok*: Jaga diri baik-baik di pondok pesantren, kurangi minum es, jaga lambungmu!
3. **Statistik Receh Jenaka**: Menghitung total pesan terkirim, rasio keaktifan, jam teramai, sapaan kata terpopuler secara presisi.
4. **Alat Cari Kata Kunci**: Telusuri seberapa sering kata pilihan (seperti *rahasia, wkwk, kepo, sayang, pondok*) terucap dalam lembar kenangan Anda.
5. **Tombol Buka Rahasia**: Tekan kunci rahasia untuk melihat berbagai dialog penolakan lucu "Nice try, tetap rahasia!".
6. **Ambient Sound Synthesizer**: Menggunakan native browser Web Audio API untuk mensintesis dengung instrumen pad lembut yang damai agar menemani membaca dengan syahdu.
7. **Mode Privasi & Sensor Ketat**: Mengaburkan nomor telepon, email, serta mengganti nama pengirim menjadi "Aku" dan "Dia" dalam satu klik demi kenyamanan bersama.
8. **Arsip Surat Kenangan**: Barisan catatan diary pelengkap mengenai peristiwa monumental yang bersejarah (Soklin keminum, 20k THR DANA, sapaan sayang).

---

## 🛠️ Cara Menjalankan Proyek

1. **Instalasi Dependensi**:
   ```bash
   npm install
   ```

2. **Jalankan Mode Pengembangan**:
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan di `http://localhost:3000`.

3. **Gunakan Berkas Ekspor Chat**:
   - Jika belum mengunggah file apa pun, aplikasi otomatis memetakan isi transkrip real-life yang manis antara Gista dan Melfiano langsung dari prompt Anda sehingga Anda bisa langsung menjelajahinya seketika!
   - Untuk menguji dengan data Anda pribadi, klik tombol **"Unggah Chat (.txt)"** dan pilih berkas WhatsApp Anda.
