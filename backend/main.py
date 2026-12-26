
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from fuzzy_mamdani import hitung_fuzzy

app = FastAPI(
    title="Fuzzy Telur API",
    description="API perhitungan Fuzzy Mamdani untuk Smart Farm",
    version="1.0.0"
)

# Mengizinkan Next.js mengakses API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DataFuzzy(BaseModel):
    panen: float
    pakan: float
    jual: float


@app.get("/")
def home():
    return {
        "status": "success",
        "message": "Fuzzy Telur API berhasil dijalankan"
    }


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
