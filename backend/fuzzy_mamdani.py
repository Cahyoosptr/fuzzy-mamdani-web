
import numpy as np
import skfuzzy as fuzz
from itertools import product


# ==========================================
# 1. SEMESTA PEMBICARAAN
# ==========================================

PANEN = np.arange(40, 55, 1)
PAKAN = np.arange(7500, 8801, 1)
JUAL = np.arange(18000, 25001, 1)
OUTPUT = np.arange(0, 101, 1)


# ==========================================
# 2. FUNGSI KEANGGOTAAN INPUT
# ==========================================

# Hasil Panen
panen_rendah = fuzz.trapmf(PANEN, [40, 40, 44, 48])
panen_normal = fuzz.trimf(PANEN, [46, 48, 50])
panen_tinggi = fuzz.trapmf(PANEN, [48, 52, 54, 54])

# Harga Pakan
pakan_murah = fuzz.trapmf(PAKAN, [7500, 7500, 7800, 8200])
pakan_normal = fuzz.trapmf(PAKAN, [7900, 8000, 8400, 8600])
pakan_mahal = fuzz.trapmf(PAKAN, [8400, 8500, 8800, 8800])

# Harga Jual
jual_rendah = fuzz.trapmf(JUAL, [18000, 18000, 19000, 20000])
jual_normal = fuzz.trapmf(JUAL, [19000, 19500, 21900, 23000])
jual_tinggi = fuzz.trapmf(JUAL, [21900, 22500, 25000, 25000])


# ==========================================
# 3. FUNGSI KEANGGOTAAN OUTPUT
# ==========================================

output_rendah = fuzz.trapmf(OUTPUT, [0, 0, 40, 50])
output_normal = fuzz.trapmf(OUTPUT, [40, 45, 70, 75])
output_tinggi = fuzz.trapmf(OUTPUT, [70, 75, 100, 100])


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

def hitung_fuzzy(nilai_panen, nilai_pakan, nilai_jual):

    # --------------------------------------
    # Validasi input
    # --------------------------------------

    nilai_panen = float(nilai_panen)
    nilai_pakan = float(nilai_pakan)
    nilai_jual = float(nilai_jual)

    if not all(np.isfinite(v) for v in [
        nilai_panen,
        nilai_pakan,
        nilai_jual
    ]):
        raise ValueError("Semua input harus berupa angka yang valid.")

    # --------------------------------------
    # Penyesuaian nilai di luar rentang
    # Menggunakan metode CLAMPING
    # --------------------------------------

    panen_proses = np.clip(
        nilai_panen, PANEN[0], PANEN[-1]
    )

    pakan_proses = np.clip(
        nilai_pakan, PAKAN[0], PAKAN[-1]
    )

    jual_proses = np.clip(
        nilai_jual, JUAL[0], JUAL[-1]
    )

    # --------------------------------------
    # Fuzzifikasi
    # --------------------------------------

    derajat_panen = {
        "Rendah": fuzz.interp_membership(
            PANEN, panen_rendah, panen_proses
        ),
        "Normal": fuzz.interp_membership(
            PANEN, panen_normal, panen_proses
        ),
        "Tinggi": fuzz.interp_membership(
            PANEN, panen_tinggi, panen_proses
        )
    }

    derajat_pakan = {
        "Murah": fuzz.interp_membership(
            PAKAN, pakan_murah, pakan_proses
        ),
        "Normal": fuzz.interp_membership(
            PAKAN, pakan_normal, pakan_proses
        ),
        "Mahal": fuzz.interp_membership(
            PAKAN, pakan_mahal, pakan_proses
        )
    }

    derajat_jual = {
        "Rendah": fuzz.interp_membership(
            JUAL, jual_rendah, jual_proses
        ),
        "Normal": fuzz.interp_membership(
            JUAL, jual_normal, jual_proses
        ),
        "Tinggi": fuzz.interp_membership(
            JUAL, jual_tinggi, jual_proses
        )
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

        # Operator AND menggunakan MIN
        alpha = min(
            derajat_panen[aturan["panen"]],
            derajat_pakan[aturan["pakan"]],
            derajat_jual[aturan["jual"]]
        )

        # Implikasi MIN
        hasil_implikasi = np.fmin(
            alpha,
            fungsi_output[aturan["output"]]
        )

        # Agregasi MAX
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
