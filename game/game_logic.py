import random

class Dadu:
    """Merepresentasikan satu buah dadu dengan jumlah sisi tertentu"""

    def __init__(self, sisi:int = 6):
        self.sisi = sisi
        self.nilai = 1

    def kocok (self) -> int:
        self.nilai = random.randint(1, self.sisi)
        return self.sisi