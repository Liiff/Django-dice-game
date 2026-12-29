# Tebak Dadu

Game web berbasis Django bergaya tebak dadu. Pemain memilih 1-3 dadu, lalu menebak dalam 2 tahap: **ganjil/genap** terlebih dahulu, kemudian **total angka dadu**.

> Project UAS mata kuliah **Pemrograman Berorientasi Objek**

## Anggota Kelompok

| No | Nama | NIM |
|----|------|-----|
| 1 | Mukhalif Safra Aditya | C030325034 |
| 2 | Muhammad Haikal Al Musyafar | C030325077 |
| 3 | Muhammad Badali Al Amin | C030325072 |
| 4 | Muhammad Rayhan Noor | C030325087 |
| 5 | Muhammad Irfan | C030325026 |
| 6 | Ryan Ramadhan Putra | C030325100 |

## Fitur

- Pilihan 1, 2, atau 3 dadu (tiap dadu menghasilkan angka acak 1-6)
- Permainan 2 tahap dengan hasil akhir: Kalah di Tahap 1, Menang Sebagian, atau Menang Sempurna
- Hasil dadu disimpan di sisi server (session), sehingga tidak bisa dicurangi lewat browser
- Validasi input di sisi server dan proteksi CSRF pada semua form
- Animasi tampilan dadu, dan konfeti saat Menang Sempurna
- Halaman menu, panduan bermain, aturan permainan, dan anggota kelompok
- Mode debug opsional untuk menampilkan hasil dadu saat pengujian

## Aturan Bermain

1. Pilih jumlah dadu: **1, 2, atau 3**. Setiap dadu menghasilkan angka acak **1-6**.
2. **Tahap 1:** tebak apakah total seluruh dadu **Ganjil** atau **Genap**.
3. Jika tebakan salah, ronde **langsung berakhir** (Kalah di Tahap 1).
4. **Tahap 2:** jika benar, tebak **total nilai semua dadu** (rentang `n` sampai `6n`, dengan `n` = jumlah dadu).
5. Total tepat berarti **Menang Sempurna**, total meleset berarti **Menang Sebagian**.
6. Klik **Main Lagi** untuk memulai ronde baru.

### Hasil Akhir

| Ganjil/Genap | Total | Status Akhir |
|--------------|-------|--------------|
| Salah | - | Kalah di Tahap 1 |
| Benar | Salah | Menang Sebagian |
| Benar | Benar | Menang Sempurna |

## Teknologi

| Komponen | Keterangan |
|----------|------------|
| Bahasa | Python 3 |
| Framework | Django 6.1.4 |
| Penyimpanan state | Session berbasis file (tanpa database) |
| Tampilan | Django Template + CSS murni |

## Cara Menjalankan

```bash
# 1. Buat dan aktifkan virtual environment (opsional)
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Linux / macOS

# 2. Pasang dependensi
pip install -r requirements.txt

# 3. Jalankan server
python manage.py runserver
```

Buka `http://127.0.0.1:8000/` di browser. Proyek ini tidak memakai database, jadi `migrate` tidak diperlukan.

### Mode Debug

Untuk menampilkan hasil dadu pada Tahap 2 saat pengujian, ubah `DEBUG_GAME = True` di `game/views.py`. Kembalikan ke `False` sebelum dikumpulkan.

## Daftar Halaman

| URL | Nama | Keterangan |
|-----|------|------------|
| `/` | menu | Menu utama |
| `/panduan/` | panduan | Panduan bermain |
| `/aturan/` | aturan | Aturan permainan |
| `/anggota/` | anggota | Anggota kelompok |
| `/main/` | main | Halaman permainan (menyesuaikan tahap) |
| `/main/tahap-1/` | tahap_1 | Proses tebakan ganjil/genap (POST) |
| `/main/tahap-2/` | tahap_2 | Proses tebakan total (POST) |
| `/main/reset/` | main_lagi | Reset ronde (POST) |

## Struktur Project

```
.
├── manage.py
├── requirements.txt
├── config/
│   ├── settings.py       # konfigurasi proyek
│   ├── urls.py           # routing utama
│   ├── wsgi.py
│   └── asgi.py
└── game/
    ├── Game_logic.py     # kelas Dadu dan GameTebakDadu (logika permainan)
    ├── Ronde_sesi.py     # pengelolaan state ronde di session
    ├── Validator.py      # validasi input pemain
    ├── views.py          # alur permainan dan aksi POST
    ├── urls.py           # routing aplikasi game
    ├── templates/        # base, menu, game, panduan, aturan, anggota
    └── static/css/       # base, game, info
```

## Alur Program

```
Menu -> Tahap 1 (pilih dadu + tebak ganjil/genap)
          |-- salah -> Hasil: Kalah di Tahap 1
          '-- benar -> Tahap 2 (tebak total)
                         |-- tepat   -> Hasil: Menang Sempurna
                         '-- meleset -> Hasil: Menang Sebagian
```

Dadu dikocok satu kali pada Tahap 1 dan hasilnya disimpan di session, lalu dipakai kembali pada Tahap 2 tanpa dikocok ulang.

## Pemanfaatan AI

Project ini dikembangkan dengan bantuan AI:

| No | Tools AI |
|----|----------|
| 1 | Claude |
| 2 | Antigravity IDE|

## Repository

https://github.com/Liiff/Django-dice-game