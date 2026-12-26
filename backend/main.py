
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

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
