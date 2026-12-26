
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


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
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
    hasil = hitung_fuzzy(
        data.panen,
        data.pakan,
        data.jual
    )

    return {
        "status": "success",
        "input": {
            "panen": data.panen,
            "pakan": data.pakan,
            "jual": data.jual
        },
        "hasil": hasil
    }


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
