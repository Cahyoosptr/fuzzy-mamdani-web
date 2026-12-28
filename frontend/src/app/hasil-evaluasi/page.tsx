
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BrainCircuit,
  Search,
  RefreshCw,
  ClipboardCheck,
  TrendingUp,
  CalendarDays,
  Egg,
  Wallet,
  AlertCircle,
} from "lucide-react";

type HasilEvaluasi = {
  id: number;
  data_harian_id: number | null;
  tanggal: string;
  panen: number;
  harga_pakan: number;
  harga_jual: number;
  skor: number;
  kategori: string;
};

const API_URL = "https://smartfarm-backend-one.vercel.app";

function formatTanggal(tanggal: string) {
  return new Date(tanggal + "T00:00:00").toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatAngka(nilai: number) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(nilai);
}

function formatRupiah(nilai: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

function warnaKategori(kategori: string) {
  const nama = kategori.toLowerCase();

  if (nama.includes("tinggi")) {
    return "bg-green-100 text-green-700";
  }

  if (nama.includes("rendah")) {
    return "bg-red-100 text-red-700";
  }

  return "bg-blue-100 text-blue-700";
}

export default function HasilEvaluasiPage() {
  const [data, setData] = useState<HasilEvaluasi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pencarian, setPencarian] = useState("");

  async function ambilData() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/hasil-evaluasi`);

      if (!response.ok) {
        throw new Error("Gagal mengambil data hasil evaluasi.");
      }

      const hasil = await response.json();
      setData(hasil.data || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengambil data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    ambilData();
  }, []);

  const dataTampil = useMemo(() => {
    const kata = pencarian.toLowerCase();

    return data.filter((item) => {
      return (
        item.tanggal.toLowerCase().includes(kata) ||
        item.kategori.toLowerCase().includes(kata)
      );
    });
  }, [data, pencarian]);

  const rataRata =
    data.length > 0
      ? data.reduce((total, item) => total + item.skor, 0) / data.length
      : 0;

  const skorTertinggi =
    data.length > 0
      ? Math.max(...data.map((item) => item.skor))
      : 0;

  return (
    <div className="w-full space-y-6 px-4 pb-10 pt-4 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-green-700">
            <BrainCircuit size={18} />
            Smart Farm Analytics
          </div>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">
            Hasil Evaluasi
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Riwayat hasil perhitungan menggunakan metode Fuzzy Mamdani.
          </p>
        </div>

        <button
          onClick={ambilData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Muat Ulang
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Evaluasi</p>
            <ClipboardCheck className="text-green-700" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold text-gray-900">
            {data.length}
          </p>
          <p className="mt-1 text-xs text-gray-400">Data tersimpan</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Rata-rata Skor</p>
            <BrainCircuit className="text-blue-600" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold text-gray-900">
            {formatAngka(rataRata)}
          </p>
          <p className="mt-1 text-xs text-gray-400">Skor seluruh evaluasi</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Skor Tertinggi</p>
            <TrendingUp className="text-emerald-600" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold text-gray-900">
            {formatAngka(skorTertinggi)}
          </p>
          <p className="mt-1 text-xs text-gray-400">Nilai maksimum</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Kategori Normal</p>
            <Egg className="text-amber-600" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold text-gray-900">
            {data.filter((item) => item.kategori.toLowerCase() === "normal").length}
          </p>
          <p className="mt-1 text-xs text-gray-400">Jumlah hasil normal</p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">Riwayat Evaluasi</h2>
            <p className="mt-1 text-sm text-gray-500">
              Seluruh hasil perhitungan yang tersimpan di database.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Cari tanggal atau kategori..."
              value={pencarian}
              onChange={(e) => setPencarian(e.target.value)}
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Tanggal</th>
                <th className="px-5 py-4">Panen</th>
                <th className="px-5 py-4">Harga Pakan</th>
                <th className="px-5 py-4">Harga Jual</th>
                <th className="px-5 py-4">Skor Fuzzy</th>
                <th className="px-5 py-4">Kategori</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-500">
                    Memuat data evaluasi...
                  </td>
                </tr>
              ) : dataTampil.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-500">
                    {data.length === 0
                      ? "Belum ada hasil evaluasi."
                      : "Data yang dicari tidak ditemukan."}
                  </td>
                </tr>
              ) : (
                dataTampil.map((item) => (
                  <tr key={item.id} className="transition hover:bg-green-50/40">
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={16} className="text-gray-400" />
                        {formatTanggal(item.tanggal)}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {formatAngka(item.panen)} kg
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                      {formatRupiah(item.harga_pakan)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                      {formatRupiah(item.harga_jual)}
                    </td>

                    <td className="px-5 py-4 font-bold text-gray-900">
                      {formatAngka(item.skor)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${warnaKategori(item.kategori)}`}
                      >
                        {item.kategori}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
          <span>Menampilkan {dataTampil.length} dari {data.length} data</span>
          <span className="flex items-center gap-1">
            <Wallet size={14} />
            Tersimpan di Supabase
          </span>
        </div>
      </div>
    </div>
  );
}
