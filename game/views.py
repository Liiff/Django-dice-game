from django.shortcuts import redirect, render
from django.views.decorators.http import require_POST

from .game_logic import GameTebakDadu
from .ronde_sesi import RondeSesi
from . import validator


def anggota(request):
    """Menampilkan halaman Anggota Kelompok."""
    return render(request, "anggota.html")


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
    tebakan_total = validator.tebakan_total(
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