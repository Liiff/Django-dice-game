def jumlah_dadu(nilai) -> int | None:
    """Memvalidasi jumlah dadu harus berupa bilangan bulat 1 hingga 3."""
    try:
        jumlah = int(nilai)
    except (TypeError, ValueError):
        return None

    if jumlah >= 1 and jumlah <= 3:
        return jumlah
    return None


def tebakan_jenis(nilai) -> str | None:
    """Memvalidasi tebakan paritas harus 'ganjil' atau 'genap'."""
    if not isinstance(nilai, str):
        return None
    
    tebakan = nilai.strip().lower()
    
    if tebakan in ("ganjil", "genap"):
        return tebakan
    return None


def tebakan_total(nilai, jumlah_dadu: int) -> int | None:
    """Memvalidasi tebakan total harus antara jumlah_dadu hingga 6 * jumlah_dadu."""
    try:
        total = int(nilai)
    except (TypeError, ValueError):
        return None

    if total >= jumlah_dadu and total <= 6 * jumlah_dadu:
        return total
    else:
        return None