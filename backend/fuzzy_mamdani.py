
import numpy as np
import skfuzzy as fuzz
from itertools import product


# ==========================================
# 1. SEMESTA PEMBICARAAN OUTPUT
# ==========================================

OUTPUT = np.arange(0, 101, 1)


# ==========================================
# 2. FUNGSI KEANGGOTAAN INPUT DINAMIS
# ==========================================

def buat_semesta(minimum, maksimum, jumlah=1001):
    """
    Membuat semesta pembicaraan berdasarkan
    nilai minimum dan maksimum dari Pengaturan.
    """
    minimum = float(minimum)
    maksimum = float(maksimum)

    if not np.isfinite(minimum) or not np.isfinite(maksimum):
        raise ValueError("Rentang harus berupa angka yang valid.")

    if minimum >= maksimum:
        raise ValueError("Nilai minimum harus lebih kecil dari maksimum.")

    return np.linspace(minimum, maksimum, jumlah)


def buat_fungsi_panen(semesta):
    minimum = semesta[0]
    maksimum = semesta[-1]
    rentang = maksimum - minimum

    return {
        "Rendah": fuzz.trapmf(
            semesta,
            [
                minimum,
                minimum,
                minimum + rentang * 0.27,
                minimum + rentang * 0.53
            ]
        ),
        "Normal": fuzz.trimf(
            semesta,
            [
                minimum + rentang * 0.40,
                minimum + rentang * 0.57,
                minimum + rentang * 0.73
            ]
        ),
        "Tinggi": fuzz.trapmf(
            semesta,
            [
                minimum + rentang * 0.53,
                minimum + rentang * 0.80,
                maksimum,
                maksimum
            ]
        )
    }


def buat_fungsi_pakan(semesta):
    minimum = semesta[0]
    maksimum = semesta[-1]
    rentang = maksimum - minimum

    return {
        "Murah": fuzz.trapmf(
            semesta,
            [
                minimum,
                minimum,
                minimum + rentang * 0.23,
                minimum + rentang * 0.54
            ]
        ),
        "Normal": fuzz.trapmf(
            semesta,
            [
                minimum + rentang * 0.31,
                minimum + rentang * 0.38,
                minimum + rentang * 0.69,
                minimum + rentang * 0.85
            ]
        ),
        "Mahal": fuzz.trapmf(
            semesta,
            [
                minimum + rentang * 0.69,
                minimum + rentang * 0.77,
                maksimum,
                maksimum
            ]
        )
    }


def buat_fungsi_jual(semesta):
    minimum = semesta[0]
    maksimum = semesta[-1]
    rentang = maksimum - minimum

    return {
        "Rendah": fuzz.trapmf(
            semesta,
            [
                minimum,
                minimum,
                minimum + rentang * 0.14,
                minimum + rentang * 0.29
            ]
        ),
        "Normal": fuzz.trapmf(
            semesta,
            [
                minimum + rentang * 0.14,
                minimum + rentang * 0.21,
                minimum + rentang * 0.56,
                minimum + rentang * 0.71
            ]
        ),
        "Tinggi": fuzz.trapmf(
            semesta,
            [
                minimum + rentang * 0.56,
                minimum + rentang * 0.64,
                maksimum,
                maksimum
            ]
        )
    }


# ==========================================
# 3. FUNGSI KEANGGOTAAN OUTPUT TETAP
# ==========================================

output_rendah = fuzz.trapmf(
    OUTPUT, [0, 0, 40, 50]
)

output_normal = fuzz.trapmf(
    OUTPUT, [40, 45, 70, 75]
)

output_tinggi = fuzz.trapmf(
    OUTPUT, [70, 75, 100, 100]
)


# ==========================================
# 4. BASIS ATURAN FUZZY (27 RULES)
# ==========================================

kategori = ["Rendah", "Normal", "Tinggi"]

bobot_panen = {
    "Rendah": 0,
    "Normal": 1,
    "Tinggi": 2
}

bobot_pakan = {
    "Mahal": 0,
    "Normal": 1,
    "Murah": 2
}

bobot_jual = {
    "Rendah": 0,
    "Normal": 1,
    "Tinggi": 2
}


def tentukan_output(panen, pakan, jual):
    total = (
        bobot_panen[panen]
        + bobot_pakan[pakan]
        + bobot_jual[jual]
    )

    if total <= 2:
        return "Rendah"
    elif total <= 4:
        return "Normal"
    else:
        return "Tinggi"


ATURAN = []

for panen, pakan, jual in product(
    kategori,
    ["Murah", "Normal", "Mahal"],
    kategori
):
    hasil = tentukan_output(panen, pakan, jual)

    ATURAN.append({
        "panen": panen,
        "pakan": pakan,
        "jual": jual,
        "output": hasil
    })


# ==========================================
# 5. PROSES FUZZY MAMDANI
# ==========================================

def hitung_fuzzy(
    nilai_panen,
    nilai_pakan,
    nilai_jual,
    panen_min,
    panen_max,
    harga_pakan_min,
    harga_pakan_max,
    harga_jual_min,
    harga_jual_max
):

    # --------------------------------------
    # Validasi input
    # --------------------------------------

    nilai_panen = float(nilai_panen)
    nilai_pakan = float(nilai_pakan)
    nilai_jual = float(nilai_jual)

    nilai_input = [
        nilai_panen,
        nilai_pakan,
        nilai_jual
    ]

    if not all(np.isfinite(v) for v in nilai_input):
        raise ValueError("Semua input harus berupa angka yang valid.")

    # --------------------------------------
    # Membuat semesta berdasarkan Pengaturan
    # --------------------------------------

    PANEN = buat_semesta(panen_min, panen_max)
    PAKAN = buat_semesta(harga_pakan_min, harga_pakan_max)
    JUAL = buat_semesta(harga_jual_min, harga_jual_max)

    # --------------------------------------
    # Validasi batas input
    # --------------------------------------

    if not panen_min <= nilai_panen <= panen_max:
        raise ValueError(
            f"Nilai panen harus berada antara {panen_min} dan {panen_max}."
        )

    if not harga_pakan_min <= nilai_pakan <= harga_pakan_max:
        raise ValueError(
            f"Harga pakan harus berada antara {harga_pakan_min} dan {harga_pakan_max}."
        )

    if not harga_jual_min <= nilai_jual <= harga_jual_max:
        raise ValueError(
            f"Harga jual harus berada antara {harga_jual_min} dan {harga_jual_max}."
        )

    # --------------------------------------
    # Membuat fungsi keanggotaan dinamis
    # --------------------------------------

    fungsi_panen = buat_fungsi_panen(PANEN)
    fungsi_pakan = buat_fungsi_pakan(PAKAN)
    fungsi_jual = buat_fungsi_jual(JUAL)

    # --------------------------------------
    # Fuzzifikasi
    # --------------------------------------

    derajat_panen = {
        nama: fuzz.interp_membership(
            PANEN,
            fungsi,
            nilai_panen
        )
        for nama, fungsi in fungsi_panen.items()
    }

    derajat_pakan = {
        nama: fuzz.interp_membership(
            PAKAN,
            fungsi,
            nilai_pakan
        )
        for nama, fungsi in fungsi_pakan.items()
    }

    derajat_jual = {
        nama: fuzz.interp_membership(
            JUAL,
            fungsi,
            nilai_jual
        )
        for nama, fungsi in fungsi_jual.items()
    }

    # --------------------------------------
    # Inferensi dan agregasi
    # --------------------------------------

    agregasi = np.zeros_like(OUTPUT, dtype=float)

    fungsi_output = {
        "Rendah": output_rendah,
        "Normal": output_normal,
        "Tinggi": output_tinggi
    }

    for aturan in ATURAN:

        alpha = min(
            derajat_panen[aturan["panen"]],
            derajat_pakan[aturan["pakan"]],
            derajat_jual[aturan["jual"]]
        )

        hasil_implikasi = np.fmin(
            alpha,
            fungsi_output[aturan["output"]]
        )

        agregasi = np.fmax(
            agregasi,
            hasil_implikasi
        )

    # --------------------------------------
    # Defuzzifikasi Centroid
    # --------------------------------------

    if np.max(agregasi) == 0:
        raise ValueError("Tidak ada aturan fuzzy yang aktif.")

    skor = fuzz.defuzz(
        OUTPUT,
        agregasi,
        "centroid"
    )

    # --------------------------------------
    # Penentuan kategori output
    # --------------------------------------

    derajat_output = {
        "Rendah": fuzz.interp_membership(
            OUTPUT, output_rendah, skor
        ),
        "Normal": fuzz.interp_membership(
            OUTPUT, output_normal, skor
        ),
        "Tinggi": fuzz.interp_membership(
            OUTPUT, output_tinggi, skor
        )
    }

    kategori_hasil = max(
        derajat_output,
        key=derajat_output.get
    )

    return {
        "skor": round(float(skor), 2),
        "kategori": kategori_hasil
    }
