from django.shortcuts import redirect, render
from django.views.decorators.http import require_POST

from .game_logic import GameTebakDadu
from .ronde_sesi import RondeSesi
from . import Validator

DEBUG_GAME = False


def menu(request):
    """Menampilkan menu utama dan menghapus sisa data ronde di sesi."""
    RondeSesi(request.session).reset()
    return render(request, "menu.html")


def panduan(request):
    """Menampilkan halaman Panduan Bermain."""
    return render(request, "panduan.html")


def aturan(request):
    """Menampilkan halaman Aturan Permainan."""
    return render(request, "aturan.html")


def anggota(request):
    """Menampilkan halaman Anggota Kelompok."""
    return render(request, "anggota.html")


def main(request):
    """Menampilkan halaman permainan sesuai tahap saat ini."""
    sesi = RondeSesi(request.session)
    tahap = sesi.get_tahap()
    jumlah_dadu = sesi.get("jumlah_dadu", 1)
    hasil_dadu_sesi = sesi.get("hasil_dadu")

    pesan_error = sesi.get("pesan_error")
    if pesan_error is not None:
        sesi.simpan(pesan_error=None)

    konteks = {
        "tahap": tahap,
        "jumlah_dadu": jumlah_dadu,
        "total_min": jumlah_dadu,
        "total_max": 6 * jumlah_dadu,
        "pilihan_total": range(jumlah_dadu, 6 * jumlah_dadu + 1),
        "tebakan_jenis": sesi.get("tebakan_jenis"),
        "tebakan_total": sesi.get("tebakan_total"),
        "status": sesi.get("status"),
        "hasil_dadu": hasil_dadu_sesi if tahap == 3 else None,
        "total": sum(hasil_dadu_sesi) if tahap == 3 and hasil_dadu_sesi else None,
        "contekan": hasil_dadu_sesi if (tahap == 2 and DEBUG_GAME) else None,
        "pesan_error": pesan_error,
    }
    return render(request, "game.html", konteks)


@require_POST
def tahap_1(request):
    """Memproses tebakan Ganjil/Genap pada Tahap 1."""
    sesi = RondeSesi(request.session)
    if sesi.get_tahap() != 1:
        return redirect("main")

    jumlah = Validator.jumlah_dadu(request.POST.get("jumlah_dadu"))
    if jumlah is None:
        sesi.simpan(pesan_error="Jumlah dadu harus berupa angka 1, 2, atau 3.")
        return redirect("main")

    tebakan_jenis = Validator.tebakan_jenis(request.POST.get("tebakan_jenis"))
    if tebakan_jenis is None:
        sesi.simpan(pesan_error="Tebakan harus bernilai Ganjil atau Genap.")
        return redirect("main")

    game = GameTebakDadu(jumlah)
    hasil_dadu = game.kocok_semua()

    if game.cek_tahap_1(tebakan_jenis):
        sesi.simpan(
            tahap=2,
            jumlah_dadu=jumlah,
            hasil_dadu=hasil_dadu,
            tebakan_jenis=tebakan_jenis,
            pesan_error=None,
        )
    else:
        sesi.simpan(
            tahap=3,
            jumlah_dadu=jumlah,
            hasil_dadu=hasil_dadu,
            tebakan_jenis=tebakan_jenis,
            tebakan_total=None,
            status="kalah_tahap_1",
            pesan_error=None,
        )
    return redirect("main")


@require_POST
def tahap_2(request):
    """Memproses tebakan total angka dadu pada Tahap 2."""
    sesi = RondeSesi(request.session)
    
    # Mengabaikan aksi apabila tahap != 2
    if sesi.get_tahap() != 2:
        return redirect("main")

    # Mengambil kembali jumlah_dadu dan hasil_dadu dari session
    jumlah = sesi.get("jumlah_dadu")
    hasil_dadu = sesi.get("hasil_dadu")
    
    if not jumlah or not hasil_dadu:
        sesi.reset()
        return redirect("main")

    # Memvalidasi tebakan_total
    tebakan_total = Validator.tebakan_total(
        request.POST.get("tebakan_total"), jumlah
    )
    if tebakan_total is None:
        sesi.simpan(
            pesan_error=f"Tebakan total harus berupa angka antara {jumlah} sampai {6 * jumlah}."
        )
        return redirect("main")

    # Membangun ulang objek GameTebakDadu tanpa mengocok ulang
    game = GameTebakDadu(jumlah, hasil_dadu=hasil_dadu)

    # Mengevaluasi hasil tebakan menggunakan menang_sempurna dan menang_sebagian
    # (Disesuaikan agar 100% match dengan kriteria issue UAS)
    if game.menang_sempurna(tebakan_total):
        status = "menang_sempurna"
    elif game.menang_sebagian(tebakan_total):
        status = "menang_sebagian"
    else:
        status = "kalah"

    # Menyimpan hasil permainan ke session
    sesi.simpan(
        tahap=3,
        tebakan_total=tebakan_total,
        status=status,
        pesan_error=None,
    )
    
    # Mengakhiri POST dengan redirect("main")
    return redirect("main")


@require_POST
def main_lagi(request):
    """Mereset data ronde di sesi untuk memulai permainan baru."""
    RondeSesi(request.session).reset()
    return redirect("main")