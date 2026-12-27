import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from fuzzy_mamdani import hitung_fuzzy
from db import supabase


app = FastAPI(
    title="Fuzzy Telur API",
    description="API Fuzzy Mamdani dan Data Peternakan",
    version="1.0.0"
)


FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:3000"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        FRONTEND_URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# MODEL DATA
# ==========================================

class DataFuzzy(BaseModel):
    panen: float
    pakan: float
    jual: float


class DataHarianInput(BaseModel):
    tanggal: str
    panen: float
    populasi: int
    pakan: float
    hargaPakan: float
    hargaJual: float
    catatan: str = ""

class DataHargaInput(BaseModel):
    tanggal: str
    jenis: str
    nama: str
    harga: float
    catatan: str = ""

class HasilEvaluasiInput(BaseModel):
    tanggal: str
    panen: float
    harga_pakan: float
    harga_jual: float
    skor: float
    kategori: str
    data_harian_id: int | None = None

class CatatanInput(BaseModel):
    tanggal: str
    kategori: str
    judul: str
    isi: str

class PengaturanInput(BaseModel):
    nama_peternakan: str
    nama_pengelola: str = ""
    populasi_awal: int
    jenis_ayam: str = "Ayam Petelur"
    umur_ayam: str = ""
    satuan_panen: str = "kg"
    satuan_pakan: str = "kg"
    mata_uang: str = "Rupiah"
    nama_laporan: str = "Fuzzy Telur - Smart Farm Analytics"

    # Parameter Fuzzy: boleh kosong sebelum ditentukan pengguna
    panen_min: float | None = None
    panen_max: float | None = None

    harga_pakan_min: float | None = None
    harga_pakan_max: float | None = None

    harga_jual_min: float | None = None
    harga_jual_max: float | None = None
# ==========================================
# FUNGSI FORMAT DATA
# ==========================================

def format_data(row):
    return {
        "id": int(row["id"]),
        "tanggal": str(row["tanggal"]),
        "panen": float(row["panen"]),
        "populasi": int(row["populasi"]),
        "pakan": float(row["pakan"]),
        "hargaPakan": float(row["harga_pakan"]),
        "hargaJual": float(row["harga_jual"]),
        "catatan": row.get("catatan") or ""
    }


def ubah_ke_database(data):
    return {
        "tanggal": data.tanggal,
        "panen": data.panen,
        "populasi": data.populasi,
        "pakan": data.pakan,
        "harga_pakan": data.hargaPakan,
        "harga_jual": data.hargaJual,
        "catatan": data.catatan
    }

def format_data_harga(row):
    return {
        "id": int(row["id"]),
        "tanggal": str(row["tanggal"]),
        "jenis": row["jenis"],
        "nama": row["nama"],
        "harga": float(row["harga"]),
        "catatan": row.get("keterangan") or ""
    }


def ubah_ke_database_harga(data):
    return {
        "tanggal": data.tanggal,
        "jenis": data.jenis,
        "nama": data.nama,
        "harga": data.harga,
        "keterangan": data.catatan
    }

# ==========================================
# FORMAT HASIL EVALUASI
# ==========================================

def format_hasil_evaluasi(row):
    return {
        "id": int(row["id"]),
        "data_harian_id": row.get("data_harian_id"),
        "tanggal": str(row["tanggal"]),
        "panen": float(row["panen"]),
        "harga_pakan": float(row["harga_pakan"]),
        "harga_jual": float(row["harga_jual"]),
        "skor": float(row["skor"]),
        "kategori": row["kategori"]
    }


def ubah_ke_database_evaluasi(data):
    return {
        "data_harian_id": data.data_harian_id,
        "tanggal": data.tanggal,
        "panen": data.panen,
        "harga_pakan": data.harga_pakan,
        "harga_jual": data.harga_jual,
        "skor": data.skor,
        "kategori": data.kategori
    }

def format_catatan(row):
    return {
        "id": int(row["id"]),
        "tanggal": str(row["tanggal"]),
        "kategori": row["kategori"],
        "judul": row["judul"],
        "isi": row["isi"]
    }


def ubah_ke_database_catatan(data):
    return {
        "tanggal": data.tanggal,
        "kategori": data.kategori,
        "judul": data.judul,
        "isi": data.isi
    }

# ==========================================
# HALAMAN UTAMA
# ==========================================

@app.get("/")
def home():
    return {
        "status": "success",
        "message": "Fuzzy Telur API berhasil dijalankan"
    }


# ==========================================
# FUZZY MAMDANI
# ==========================================


@app.post("/hitung-fuzzy")
def proses_fuzzy(data: DataFuzzy):
    try:
        # Ambil pengaturan peternakan dari Supabase
        pengaturan = (
            supabase.table("pengaturan")
            .select("*")
            .order("id", desc=False)
            .limit(1)
            .execute()
        )

        if not pengaturan.data:
            raise HTTPException(
                status_code=400,
                detail="Pengaturan peternakan belum tersedia."
            )

        konfigurasi = pengaturan.data[0]

        # Ambil enam parameter Fuzzy
        panen_min = konfigurasi.get("panen_min")
        panen_max = konfigurasi.get("panen_max")

        harga_pakan_min = konfigurasi.get("harga_pakan_min")
        harga_pakan_max = konfigurasi.get("harga_pakan_max")

        harga_jual_min = konfigurasi.get("harga_jual_min")
        harga_jual_max = konfigurasi.get("harga_jual_max")

        # Pastikan semua parameter sudah diisi
        parameter = {
            "Panen": (panen_min, panen_max),
            "Harga pakan": (harga_pakan_min, harga_pakan_max),
            "Harga jual": (harga_jual_min, harga_jual_max)
        }

        for nama, rentang in parameter.items():
            minimum, maksimum = rentang

            if minimum is None or maksimum is None:
                raise HTTPException(
                    status_code=400,
                    detail=f"Rentang minimum dan maksimum {nama} belum diatur. Silakan lengkapi melalui halaman Pengaturan."
                )

            if float(minimum) >= float(maksimum):
                raise HTTPException(
                    status_code=400,
                    detail=f"Rentang {nama} tidak valid. Minimum harus lebih kecil dari maksimum."
                )

        # Jalankan perhitungan Fuzzy Mamdani
        hasil = hitung_fuzzy(
            data.panen,
            data.pakan,
            data.jual,
            panen_min=float(panen_min),
            panen_max=float(panen_max),
            harga_pakan_min=float(harga_pakan_min),
            harga_pakan_max=float(harga_pakan_max),
            harga_jual_min=float(harga_jual_min),
            harga_jual_max=float(harga_jual_max)
        )

        return {
            "status": "success",
            "input": {
                "panen": data.panen,
                "pakan": data.pakan,
                "jual": data.jual
            },
            "parameter_fuzzy": {
                "panen_min": panen_min,
                "panen_max": panen_max,
                "harga_pakan_min": harga_pakan_min,
                "harga_pakan_max": harga_pakan_max,
                "harga_jual_min": harga_jual_min,
                "harga_jual_max": harga_jual_max
            },
            "hasil": hasil
        }

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal melakukan perhitungan Fuzzy: {str(e)}"
        )



# ==========================================
# DATA HARIAN - AMBIL SEMUA DATA
# ==========================================

@app.get("/data-harian")
def ambil_data_harian():
    try:
        hasil = (
            supabase.table("data_harian")
            .select("*")
            .order("tanggal", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "data": [format_data(row) for row in hasil.data]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal mengambil data: {str(e)}"
        )


# ==========================================
# DATA HARIAN - TAMBAH DATA
# ==========================================

@app.post("/data-harian")
def tambah_data_harian(data: DataHarianInput):
    try:
        payload = ubah_ke_database(data)

        hasil = (
            supabase.table("data_harian")
            .insert(payload)
            .execute()
        )

        return {
            "status": "success",
            "message": "Data harian berhasil disimpan",
            "data": format_data(hasil.data[0])
        }

    except Exception as e:
        pesan = str(e)

        if "23505" in pesan or "duplicate key" in pesan.lower():
            raise HTTPException(
                status_code=409,
                detail="Tanggal tersebut sudah memiliki data."
            )

        raise HTTPException(
            status_code=500,
            detail=f"Gagal menyimpan data: {pesan}"
        )


# ==========================================
# DATA HARIAN - EDIT DATA
# ==========================================

@app.put("/data-harian/{data_id}")
def edit_data_harian(data_id: int, data: DataHarianInput):
    try:
        payload = ubah_ke_database(data)

        hasil = (
            supabase.table("data_harian")
            .update(payload)
            .eq("id", data_id)
            .execute()
        )

        if not hasil.data:
            raise HTTPException(
                status_code=404,
                detail="Data harian tidak ditemukan."
            )

        return {
            "status": "success",
            "message": "Data harian berhasil diperbarui",
            "data": format_data(hasil.data[0])
        }

    except HTTPException:
        raise

    except Exception as e:
        pesan = str(e)

        if "23505" in pesan or "duplicate key" in pesan.lower():
            raise HTTPException(
                status_code=409,
                detail="Tanggal tersebut sudah digunakan oleh data lain."
            )

        raise HTTPException(
            status_code=500,
            detail=f"Gagal memperbarui data: {pesan}"
        )


# ==========================================
# DATA HARIAN - HAPUS DATA
# ==========================================

@app.delete("/data-harian/{data_id}")
def hapus_data_harian(data_id: int):
    try:
        hasil = (
            supabase.table("data_harian")
            .delete()
            .eq("id", data_id)
            .execute()
        )

        if not hasil.data:
            raise HTTPException(
                status_code=404,
                detail="Data harian tidak ditemukan."
            )

        return {
            "status": "success",
            "message": "Data harian berhasil dihapus"
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal menghapus data: {str(e)}"
        )

# ==========================================
# DATA HARGA - AMBIL SEMUA DATA
# ==========================================

@app.get("/data-harga")
def ambil_data_harga():
    try:
        hasil = (
            supabase.table("data_harga")
            .select("*")
            .order("tanggal", desc=True)
            .order("id", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "data": [
                format_data_harga(row)
                for row in hasil.data
            ]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal mengambil data harga: {str(e)}"
        )


# ==========================================
# DATA HARGA - TAMBAH DATA
# ==========================================

@app.post("/data-harga")
def tambah_data_harga(data: DataHargaInput):
    try:
        if data.jenis not in ["Pakan", "Telur"]:
            raise HTTPException(
                status_code=400,
                detail="Jenis harga harus Pakan atau Telur."
            )

        if data.harga <= 0:
            raise HTTPException(
                status_code=400,
                detail="Harga harus lebih dari 0."
            )

        payload = ubah_ke_database_harga(data)

        hasil = (
            supabase.table("data_harga")
            .insert(payload)
            .execute()
        )

        return {
            "status": "success",
            "message": "Data harga berhasil disimpan",
            "data": format_data_harga(hasil.data[0])
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal menyimpan data harga: {str(e)}"
        )


# ==========================================
# DATA HARGA - EDIT DATA
# ==========================================

@app.put("/data-harga/{data_id}")
def edit_data_harga(data_id: int, data: DataHargaInput):
    try:
        if data.jenis not in ["Pakan", "Telur"]:
            raise HTTPException(
                status_code=400,
                detail="Jenis harga harus Pakan atau Telur."
            )

        if data.harga <= 0:
            raise HTTPException(
                status_code=400,
                detail="Harga harus lebih dari 0."
            )

        payload = ubah_ke_database_harga(data)

        hasil = (
            supabase.table("data_harga")
            .update(payload)
            .eq("id", data_id)
            .execute()
        )

        if not hasil.data:
            raise HTTPException(
                status_code=404,
                detail="Data harga tidak ditemukan."
            )

        return {
            "status": "success",
            "message": "Data harga berhasil diperbarui",
            "data": format_data_harga(hasil.data[0])
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal memperbarui data harga: {str(e)}"
        )


# ==========================================
# DATA HARGA - HAPUS DATA
# ==========================================

@app.delete("/data-harga/{data_id}")
def hapus_data_harga(data_id: int):
    try:
        hasil = (
            supabase.table("data_harga")
            .delete()
            .eq("id", data_id)
            .execute()
        )

        if not hasil.data:
            raise HTTPException(
                status_code=404,
                detail="Data harga tidak ditemukan."
            )

        return {
            "status": "success",
            "message": "Data harga berhasil dihapus"
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal menghapus data harga: {str(e)}"
        )
    
# ==========================================
# HASIL EVALUASI - SIMPAN DATA
# ==========================================

@app.post("/hasil-evaluasi")
def simpan_hasil_evaluasi(data: HasilEvaluasiInput):
    try:
        payload = ubah_ke_database_evaluasi(data)

        hasil = (
            supabase.table("hasil_evaluasi")
            .insert(payload)
            .execute()
        )

        return {
            "status": "success",
            "message": "Hasil evaluasi berhasil disimpan",
            "data": format_hasil_evaluasi(hasil.data[0])
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal menyimpan hasil evaluasi: {str(e)}"
        )

@app.get("/hasil-evaluasi")
def ambil_hasil_evaluasi():
    try:
        hasil = (
            supabase.table("hasil_evaluasi")
            .select("*")
            .order("tanggal", desc=True)
            .order("id", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "data": [
                format_hasil_evaluasi(row)
                for row in hasil.data
            ]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal mengambil hasil evaluasi: {str(e)}"
        )


# ==========================================
# API CATATAN PETERNAKAN
# ==========================================

@app.get("/catatan")
def ambil_catatan():
    try:
        hasil = (
            supabase.table("catatan")
            .select("*")
            .order("tanggal", desc=True)
            .order("id", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "data": [
                format_catatan(row)
                for row in hasil.data
            ]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal mengambil catatan: {str(e)}"
        )


@app.post("/catatan")
def tambah_catatan(data: CatatanInput):
    try:
        payload = ubah_ke_database_catatan(data)

        hasil = (
            supabase.table("catatan")
            .insert(payload)
            .execute()
        )

        return {
            "status": "success",
            "message": "Catatan berhasil ditambahkan",
            "data": format_catatan(hasil.data[0])
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal menambahkan catatan: {str(e)}"
        )


@app.put("/catatan/{catatan_id}")
def edit_catatan(catatan_id: int, data: CatatanInput):
    try:
        payload = ubah_ke_database_catatan(data)

        hasil = (
            supabase.table("catatan")
            .update(payload)
            .eq("id", catatan_id)
            .execute()
        )

        if not hasil.data:
            raise HTTPException(
                status_code=404,
                detail="Catatan tidak ditemukan"
            )

        return {
            "status": "success",
            "message": "Catatan berhasil diperbarui",
            "data": format_catatan(hasil.data[0])
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal memperbarui catatan: {str(e)}"
        )


@app.delete("/catatan/{catatan_id}")
def hapus_catatan(catatan_id: int):
    try:
        hasil = (
            supabase.table("catatan")
            .delete()
            .eq("id", catatan_id)
            .execute()
        )

        if not hasil.data:
            raise HTTPException(
                status_code=404,
                detail="Catatan tidak ditemukan"
            )

        return {
            "status": "success",
            "message": "Catatan berhasil dihapus"
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal menghapus catatan: {str(e)}"
        )



# ==========================================
# PENGATURAN PROFIL PETERNAKAN DAN FUZZY
# ==========================================

def format_pengaturan(row):
    return {
        "id": int(row["id"]),
        "nama_peternakan": row["nama_peternakan"],
        "nama_pengelola": row.get("nama_pengelola") or "",
        "populasi_awal": int(row["populasi_awal"]),
        "jenis_ayam": row.get("jenis_ayam") or "Ayam Petelur",
        "umur_ayam": row.get("umur_ayam") or "",
        "satuan_panen": row["satuan_panen"],
        "satuan_pakan": row["satuan_pakan"],
        "mata_uang": row.get("mata_uang") or "Rupiah",
        "nama_laporan": row.get("nama_laporan") or "Fuzzy Telur - Smart Farm Analytics",

        # Parameter Fuzzy
        "panen_min": row.get("panen_min"),
        "panen_max": row.get("panen_max"),
        "harga_pakan_min": row.get("harga_pakan_min"),
        "harga_pakan_max": row.get("harga_pakan_max"),
        "harga_jual_min": row.get("harga_jual_min"),
        "harga_jual_max": row.get("harga_jual_max")
    }


@app.get("/pengaturan")
def ambil_pengaturan():
    try:
        hasil = (
            supabase.table("pengaturan")
            .select("*")
            .order("id", desc=False)
            .limit(1)
            .execute()
        )

        if hasil.data:
            return {
                "status": "success",
                "data": format_pengaturan(hasil.data[0])
            }

        data_default = {
            "nama_peternakan": "Peternakan Ayam Petelur",
            "populasi_awal": 1000,
            "jenis_ayam": "Ayam Petelur",
            "satuan_panen": "kg",
            "satuan_pakan": "kg",
            "mata_uang": "Rupiah",
            "nama_laporan": "Fuzzy Telur - Smart Farm Analytics",

            # Parameter Fuzzy sengaja dikosongkan
            "panen_min": None,
            "panen_max": None,
            "harga_pakan_min": None,
            "harga_pakan_max": None,
            "harga_jual_min": None,
            "harga_jual_max": None
        }

        baru = (
            supabase.table("pengaturan")
            .insert(data_default)
            .execute()
        )

        return {
            "status": "success",
            "data": format_pengaturan(baru.data[0])
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal mengambil pengaturan: {str(e)}"
        )


@app.put("/pengaturan")
def simpan_pengaturan(data: PengaturanInput):
    try:
        if data.populasi_awal <= 0:
            raise HTTPException(
                status_code=400,
                detail="Populasi ayam harus lebih dari 0."
            )

        # Validasi rentang parameter Fuzzy
        pasangan_rentang = [
            ("Panen", data.panen_min, data.panen_max),
            ("Harga pakan", data.harga_pakan_min, data.harga_pakan_max),
            ("Harga jual", data.harga_jual_min, data.harga_jual_max)
        ]

        for nama, minimum, maksimum in pasangan_rentang:
            if (minimum is None) != (maksimum is None):
                raise HTTPException(
                    status_code=400,
                    detail=f"Minimum dan maksimum {nama} harus diisi berpasangan."
                )

            if minimum is not None and minimum >= maksimum:
                raise HTTPException(
                    status_code=400,
                    detail=f"Minimum {nama} harus lebih kecil dari maksimum."
                )

        hasil = (
            supabase.table("pengaturan")
            .select("id")
            .order("id", desc=False)
            .limit(1)
            .execute()
        )

        payload = {
            "nama_peternakan": data.nama_peternakan,
            "nama_pengelola": data.nama_pengelola,
            "populasi_awal": data.populasi_awal,
            "jenis_ayam": data.jenis_ayam,
            "umur_ayam": data.umur_ayam,
            "satuan_panen": data.satuan_panen,
            "satuan_pakan": data.satuan_pakan,
            "mata_uang": data.mata_uang,
            "nama_laporan": data.nama_laporan,

            # Simpan parameter Fuzzy
            "panen_min": data.panen_min,
            "panen_max": data.panen_max,
            "harga_pakan_min": data.harga_pakan_min,
            "harga_pakan_max": data.harga_pakan_max,
            "harga_jual_min": data.harga_jual_min,
            "harga_jual_max": data.harga_jual_max,

            "updated_at": tanggal_update_pengaturan()
        }

        if hasil.data:
            id_pengaturan = hasil.data[0]["id"]

            tersimpan = (
                supabase.table("pengaturan")
                .update(payload)
                .eq("id", id_pengaturan)
                .execute()
            )
        else:
            tersimpan = (
                supabase.table("pengaturan")
                .insert(payload)
                .execute()
            )

        if not tersimpan.data:
            raise HTTPException(
                status_code=500,
                detail="Pengaturan gagal disimpan."
            )

        return {
            "status": "success",
            "message": "Pengaturan berhasil disimpan.",
            "data": format_pengaturan(tersimpan.data[0])
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gagal menyimpan pengaturan: {str(e)}"
        )


def tanggal_update_pengaturan():
    from datetime import datetime, timezone
    return datetime.now(timezone.utc).isoformat()
