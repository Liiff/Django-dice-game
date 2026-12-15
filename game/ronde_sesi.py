class RondeSesi:
    """Membungkus pengelolaan state ronde permainan pada request.session."""

    KUNCI_RONDE = (
        "tahap",
        "jumlah_dadu",
        "hasil_dadu",
        "tebakan_jenis",
        "tebakan_total",
        "status",
        "pesan_error",
    )

    def __init__(self, session):
        self.session = session

    def get_tahap(self) -> int:
        """Mengembalikan tahap permainan saat ini (default 1)."""
        return self.session.get("tahap", 1)

    def get(self, key: str, default=None):
        """Mengambil nilai dari sesi berdasarkan kunci."""
        return self.session.get(key, default)

    def simpan(self, **data) -> None:
        """Menyimpan satu atau lebih pasangan kunci-nilai ke dalam sesi."""
        for key, value in data.items():
            self.session[key] = value
        self.session.modified = True

    def reset(self) -> None:
        """Menghapus seluruh data ronde dari sesi."""
        for key in self.KUNCI_RONDE:
            self.session.pop(key, None)
        self.session.modified = True