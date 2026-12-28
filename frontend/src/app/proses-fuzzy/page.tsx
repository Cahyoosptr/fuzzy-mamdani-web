
"use client";

import { useState } from "react";
import {
  BrainCircuit,
  Wheat,
  Egg,
  TrendingUp,
  Play,
  RotateCcw,
  Info,
  Activity,
  CheckCircle2,
} from "lucide-react";

type Hasil = {
  skor: number;
  kategori: string;
  keterangan: string;
};

const API_URL = "https://smartfarm-backend-one.vercel.app";

function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
}

export default function ProsesFuzzy() {
  const [panen, setPanen] = useState("");
  const [hargaPakan, setHargaPakan] = useState("");
  const [hargaJual, setHargaJual] = useState("");

  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pesanSukses, setPesanSukses] = useState("");

  const prosesFuzzy = async () => {
    const p = Number(panen);
    const hp = Number(hargaPakan);
    const hj = Number(hargaJual);

    if (
      panen.trim() === "" ||
      hargaPakan.trim() === "" ||
      hargaJual.trim() === "" ||
      !Number.isFinite(p) ||
      !Number.isFinite(hp) ||
      !Number.isFinite(hj)
    ) {
      setError("Mohon isi semua input dengan angka yang valid.");
      setHasil(null);
      setPesanSukses("");
      return;
    }

    setLoading(true);
    setError("");
    setPesanSukses("");
    setHasil(null);

    try {
      // 1. PROSES PERHITUNGAN FUZZY
      const response = await fetch(`${API_URL}/hitung-fuzzy`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          panen: p,
          pakan: hp,
          jual: hj,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Gagal melakukan perhitungan Fuzzy Mamdani."
        );
      }

      const skor = Number(data.hasil.skor);
      const kategori = String(data.hasil.kategori);

      let keterangan =
        "Kondisi usaha perlu mendapatkan perhatian.";

      if (kategori === "Tinggi") {
        keterangan =
          "Hasil evaluasi menunjukkan kategori tinggi berdasarkan perhitungan Fuzzy Mamdani.";
      } else if (kategori === "Normal") {
        keterangan =
          "Hasil evaluasi menunjukkan kondisi usaha berada pada kategori normal.";
      }

      const hasilBaru = {
        skor,
        kategori,
        keterangan,
      };

      setHasil(hasilBaru);

      // 2. SIMPAN HASIL EVALUASI KE SUPABASE MELALUI FASTAPI
      const responseSimpan = await fetch(`${API_URL}/hasil-evaluasi`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tanggal: tanggalHariIni(),
          panen: p,
          harga_pakan: hp,
          harga_jual: hj,
          skor: skor,
          kategori: kategori,
          data_harian_id: null,
        }),
      });

      const dataSimpan = await responseSimpan.json();

      if (!responseSimpan.ok) {
        throw new Error(
          dataSimpan.detail || "Hasil dihitung, tetapi gagal disimpan."
        );
      }

      setPesanSukses(
        "Hasil evaluasi berhasil dihitung dan disimpan ke database."
      );
    } catch (err) {
      console.error("Kesalahan proses fuzzy:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke server FastAPI."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPanen("");
    setHargaPakan("");
    setHargaJual("");
    setHasil(null);
    setError("");
    setPesanSukses("");
  };

  return (
    <div className="space-y-6 p-5 md:p-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Proses Fuzzy Mamdani
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Analisis kondisi usaha peternakan menggunakan metode Fuzzy Mamdani.
        </p>
      </div>

      <div className="rounded-2xl bg-gradient-to-r from-green-700 to-emerald-600 p-6 text-white shadow-sm">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-white/15 p-3">
            <BrainCircuit size={30} />
          </div>

          <div>
            <h2 className="text-lg font-bold">
              Sistem Inferensi Fuzzy Mamdani
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-green-50">
              Sistem evaluasi menggunakan tiga variabel input, 27 aturan
              fuzzy, dan metode defuzzifikasi Centroid.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {["27 Aturan Fuzzy", "Metode MIN-MAX", "Centroid"].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium"
                  >
                    {item}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* HASIL PANEN */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Egg size={22} />
            </div>

            <div>
              <h3 className="font-bold text-gray-800">Hasil Panen</h3>
              <p className="text-xs text-gray-500">
                Variabel input pertama
              </p>
            </div>
          </div>

          <label className="mb-2 block text-sm font-medium text-gray-600">
            Jumlah hasil panen (kg)
          </label>

          <input
            type="number"
            step="any"
            value={panen}
            onChange={(e) => {
              setPanen(e.target.value);
              setHasil(null);
              setError("");
              setPesanSukses("");
            }}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-lg font-semibold text-gray-800 outline-none focus:border-green-500"
            placeholder="Masukkan hasil panen"
          />
        </div>

        {/* HARGA PAKAN */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Wheat size={22} />
            </div>

            <div>
              <h3 className="font-bold text-gray-800">Harga Pakan</h3>
              <p className="text-xs text-gray-500">
                Variabel input kedua
              </p>
            </div>
          </div>

          <label className="mb-2 block text-sm font-medium text-gray-600">
            Harga pakan per kg (Rp)
          </label>

          <input
            type="number"
            step="any"
            value={hargaPakan}
            onChange={(e) => {
              setHargaPakan(e.target.value);
              setHasil(null);
              setError("");
              setPesanSukses("");
            }}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-lg font-semibold text-gray-800 outline-none focus:border-green-500"
            placeholder="Masukkan harga pakan"
          />
        </div>

        {/* HARGA JUAL */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <TrendingUp size={22} />
            </div>

            <div>
              <h3 className="font-bold text-gray-800">Harga Jual</h3>
              <p className="text-xs text-gray-500">
                Variabel input ketiga
              </p>
            </div>
          </div>

          <label className="mb-2 block text-sm font-medium text-gray-600">
            Harga jual telur per kg (Rp)
          </label>

          <input
            type="number"
            step="any"
            value={hargaJual}
            onChange={(e) => {
              setHargaJual(e.target.value);
              setHasil(null);
              setError("");
              setPesanSukses("");
            }}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-lg font-semibold text-gray-800 outline-none focus:border-green-500"
            placeholder="Masukkan harga jual"
          />
        </div>
      </div>

      {/* TOMBOL */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={prosesFuzzy}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Play size={17} />
          {loading ? "Sedang Memproses..." : "Proses Evaluasi"}
        </button>

        <button
          onClick={resetForm}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          <RotateCcw size={17} />
          Reset
        </button>
      </div>

      {/* PESAN ERROR */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* PESAN SUKSES */}
      {pesanSukses && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={20} />
          {pesanSukses}
        </div>
      )}

      {/* HASIL EVALUASI */}
      {hasil && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Activity size={22} />
              </div>

              <div>
                <h2 className="font-bold text-gray-800">
                  Hasil Evaluasi
                </h2>
                <p className="text-xs text-gray-500">
                  Hasil perhitungan mesin Fuzzy Mamdani Python
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <p className="text-sm text-gray-500">
                  Skor Evaluasi
                </p>

                <p className="mt-2 text-5xl font-bold text-green-700">
                  {hasil.skor.toFixed(2)}
                  <span className="text-lg text-gray-400">
                    {" "} / 100
                  </span>
                </p>

                <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all"
                    style={{
                      width: `${Math.max(0, Math.min(100, hasil.skor))}%`,
                    }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-green-50 p-5">
                <p className="text-sm text-gray-500">
                  Kategori Evaluasi
                </p>

                <p className="mt-2 text-2xl font-bold text-green-700">
                  {hasil.kategori}
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  {hasil.keterangan}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INFORMASI METODE */}
      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex gap-3">
          <Info className="shrink-0 text-blue-600" size={21} />

          <div>
            <h3 className="font-semibold text-blue-900">
              Informasi Metode
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-blue-800">
              Tahapan metode Fuzzy Mamdani terdiri dari fuzzifikasi,
              pembentukan aturan IF-THEN, inferensi menggunakan MIN,
              agregasi menggunakan MAX, dan defuzzifikasi menggunakan
              Centroid. Populasi ayam dan total pakan digunakan untuk
              analisis ekonomi, bukan sebagai variabel input fuzzy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
