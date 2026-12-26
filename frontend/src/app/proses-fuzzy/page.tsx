
"use client";

import { useState } from "react";
import {
  BrainCircuit,
  Wheat,
  Egg,
  TrendingUp,
  Calculator,
  Play,
  RotateCcw,
  CheckCircle2,
  Info,
  Activity,
} from "lucide-react";

type Hasil = {
  skor: number;
  kategori: string;
  keterangan: string;
};

const formatRupiah = (angka: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);

export default function ProsesFuzzy() {
  const [panen, setPanen] = useState("47");
  const [hargaPakan, setHargaPakan] = useState("8000");
  const [hargaJual, setHargaJual] = useState("22000");
  const [hasil, setHasil] = useState<Hasil | null>(null);

  const prosesFuzzy = () => {
    const p = Number(panen);
    const hp = Number(hargaPakan);
    const hj = Number(hargaJual);

    if (
      !Number.isFinite(p) ||
      !Number.isFinite(hp) ||
      !Number.isFinite(hj) ||
      p < 40 || p > 54 ||
      hp < 7500 || hp > 8800 ||
      hj < 18000 || hj > 25000
    ) {
      alert(
        "Periksa kembali input. Nilai harus berada dalam rentang yang ditentukan."
      );
      return;
    }

    // Simulasi sementara, belum menggunakan mesin Fuzzy Mamdani.
    const nilaiPanen = ((p - 40) / 14) * 100;
    const nilaiPakan = ((8800 - hp) / 1300) * 100;
    const nilaiJual = ((hj - 18000) / 7000) * 100;

    const skor = Math.round(
      Math.max(0, Math.min(100,
        nilaiPanen * 0.4 +
        nilaiPakan * 0.3 +
        nilaiJual * 0.3
      ))
    );

    let kategori = "Rendah";
    let keterangan = "Kondisi usaha perlu mendapatkan perhatian.";

    if (skor >= 70) {
      kategori = "Tinggi";
      keterangan = "Kondisi usaha menunjukkan potensi keuntungan yang baik.";
    } else if (skor >= 40) {
      kategori = "Normal";
      keterangan = "Kondisi usaha berada pada tingkat normal.";
    }

    setHasil({ skor, kategori, keterangan });
  };

  const resetForm = () => {
    setPanen("47");
    setHargaPakan("8000");
    setHargaJual("22000");
    setHasil(null);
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
              {["27 Aturan Fuzzy", "Metode MIN-MAX", "Centroid"].map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Egg size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800">Hasil Panen</h3>
              <p className="text-xs text-gray-500">Variabel input pertama</p>
            </div>
          </div>

          <label className="mb-2 block text-sm font-medium text-gray-600">
            Jumlah hasil panen (kg)
          </label>
          <input
            type="number"
            min="40"
            max="54"
            value={panen}
            onChange={(e) => {
              setPanen(e.target.value);
              setHasil(null);
            }}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-lg font-semibold text-gray-800 outline-none focus:border-green-500"
          />
          <p className="mt-2 text-xs text-gray-400">
            Rentang input: 40–54 kg
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Wheat size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800">Harga Pakan</h3>
              <p className="text-xs text-gray-500">Variabel input kedua</p>
            </div>
          </div>

          <label className="mb-2 block text-sm font-medium text-gray-600">
            Harga pakan per kg (Rp)
          </label>
          <input
            type="number"
            min="7500"
            max="8800"
            value={hargaPakan}
            onChange={(e) => {
              setHargaPakan(e.target.value);
              setHasil(null);
            }}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-lg font-semibold text-gray-800 outline-none focus:border-green-500"
          />
          <p className="mt-2 text-xs text-gray-400">
            Rentang input: {formatRupiah(7500)}–{formatRupiah(8800)}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <TrendingUp size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800">Harga Jual</h3>
              <p className="text-xs text-gray-500">Variabel input ketiga</p>
            </div>
          </div>

          <label className="mb-2 block text-sm font-medium text-gray-600">
            Harga jual telur per kg (Rp)
          </label>
          <input
            type="number"
            min="18000"
            max="25000"
            value={hargaJual}
            onChange={(e) => {
              setHargaJual(e.target.value);
              setHasil(null);
            }}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-lg font-semibold text-gray-800 outline-none focus:border-green-500"
          />
          <p className="mt-2 text-xs text-gray-400">
            Rentang input: {formatRupiah(18000)}–{formatRupiah(25000)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={prosesFuzzy}
          className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
        >
          <Play size={17} />
          Proses Evaluasi
        </button>

        <button
          onClick={resetForm}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          <RotateCcw size={17} />
          Reset
        </button>
      </div>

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
                  Hasil simulasi sementara
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <p className="text-sm text-gray-500">Skor Evaluasi</p>
                <p className="mt-2 text-5xl font-bold text-green-700">
                  {hasil.skor}
                  <span className="text-lg text-gray-400"> / 100</span>
                </p>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all"
                    style={{ width: `${hasil.skor}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-green-50 p-5">
                <p className="text-sm text-gray-500">Kategori Evaluasi</p>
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
