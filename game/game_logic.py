import random

class Dadu:
    """Merepresentasikan satu buah dadu dengan jumlah sisi tertentu"""
    def __init__(self, sisi:int = 6):
        self.sisi = sisi
        self.nilai = 1

    def kocok (self) -> int:
        self.nilai = random.randint(1, self.sisi)
        return self.nilai

class GameTebakDadu:
    """Mengelola logika permainan Tebak dadu 2 Tahap."""
    def __init__(self, jumlah_dadu:int, hasil_dadu:list[int] | None = None):
        self.jumlah_dadu = jumlah_dadu
        self.daftar_dadu = [Dadu()for _ in range (jumlah_dadu)]

        if hasil_dadu is not None:
            self.hasil_dadu = list(hasil_dadu)
            for dadu, nilai in zip(self.daftar_dadu,self.hasil_dadu):
                dadu.nilai = nilai
        else:
            self.hasil_dadu = []

    def kocok_semua(self) -> list[int]:
        """Mengocok seluruh dadu dan menyimpan hasilnya ke hasil_dadu"""
        self.hasil_dadu = [dadu.kocok() for dadu in self.daftar_dadu]
        return self.hasil_dadu
    
    def get_total(self) -> int:
        """Mengembalikan jumlah total dari seluruh angka hasil_dadu"""
        return sum(self.hasil_dadu)

    def get_jenis_total(self) -> str:
        """Mengembalikan 'genap' jika total habis dibagi 2, selain itu 'ganjil'."""
        return "genap" if self.get_total() % 2 == 0 else "ganjil"

    def cek_tahap_1(self, tebakan_jenis: str) -> bool:
        """Memeriksa apakah tebakan ganjil/genap pemain sesuai dengan total dadu"""
        return tebakan_jenis.strip().lower() == self.get_jenis_total()

    def cek_tahap_2(self, tebakkan_total: int) -> bool:
        """Memeriksa apakah tebakkan total sama dengan jumlah seluruh dadu."""
        return tebakkan_total == self.get_total()

    def menang_sempurna(self, tebakan_total: int) -> bool:
        """Mengembalikan True jika tebakan total tepat sama dengan total dadu."""
        return self.cek_tahap_2(tebakan_total)

    def menang_sebagian(self, tebakan_total: int) -> bool:
        """Mengembalikan True jika tebakan total pada Tahap 2 meleset dari total dadu."""
        return not self.cek_tahap_2(tebakan_total)