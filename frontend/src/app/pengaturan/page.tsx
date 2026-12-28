
"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  Building2,
  Users,
  Egg,
  Scale,
  FileSpreadsheet,
  BrainCircuit,
  Info,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Lock,
} from "lucide-react";

const API_URL = "https://smartfarm-backend-one.vercel.app";

type Pengaturan = {
  nama_peternakan: string;
  nama_pengelola: string;
  populasi_awal: number;
  jenis_ayam: string;
  umur_ayam: string;
  satuan_panen: string;
  satuan_pakan: string;
  mata_uang: string;
  nama_laporan: string;

  panen_min: number | null;
  panen_max: number | null;
  harga_pakan_min: number | null;
  harga_pakan_max: number | null;
  harga_jual_min: number | null;
  harga_jual_max: number | null;
};

const pengaturanAwal: Pengaturan = {
  nama_peternakan: "",
  nama_pengelola: "",
  populasi_awal: 1000,
  jenis_ayam: "Ayam Petelur",
  umur_ayam: "",
  satuan_panen: "kg",
  satuan_pakan: "kg",
  mata_uang: "Rupiah",
  nama_laporan: "Fuzzy Telur - Smart Farm Analytics",

  panen_min: null,
  panen_max: null,
  harga_pakan_min: null,
  harga_pakan_max: null,
  harga_jual_min: null,
  harga_jual_max: null,
};

export default function PengaturanPage() {
  const [data, setData] = useState<Pengaturan>(pengaturanAwal);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    ambilPengaturan();
  }, []);

  async function ambilPengaturan() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/pengaturan`);

      if (!response.ok) {
        throw new Error("Gagal mengambil data pengaturan.");
      }

      const hasil = await response.json();

      if (hasil.data) {
        setData({
          ...pengaturanAwal,
          ...hasil.data,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengambil pengaturan."
      );
    } finally {
      setLoading(false);
    }
  }

  function ubahData(
    field: keyof Pengaturan,
    value: string | number | null
  ) {
    setData((sebelumnya) => ({
      ...sebelumnya,
      [field]: value,
    }));

    setPesan("");
    setError("");
  }

  function ubahRentang(
    field: keyof Pengaturan,
    value: string
  ) {
    ubahData(
      field,
      value === "" ? null : Number(value)
    );
  }

  async function simpanPengaturan(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!data.nama_peternakan.trim()) {
      setError("Nama peternakan wajib diisi.");
      return;
    }

    if (data.populasi_awal <= 0) {
      setError("Populasi ayam harus lebih dari 0.");
      return;
    }

    const pasanganRentang = [
      {
        nama: "Jumlah panen",
        min: data.panen_min,
        max: data.panen_max,
      },
      {
        nama: "Harga pakan",
        min: data.harga_pakan_min,
        max: data.harga_pakan_max,
      },
      {
        nama: "Harga jual",
        min: data.harga_jual_min,
        max: data.harga_jual_max,
      },
    ];

    for (const item of pasanganRentang) {
      if (
        (item.min === null) !==
        (item.max === null)
      ) {
        setError(
          `Minimum dan maksimum ${item.nama} harus diisi berpasangan.`
        );
        return;
      }

      if (
        item.min !== null &&
        item.max !== null &&
        item.min >= item.max
      ) {
        setError(
          `Minimum ${item.nama} harus lebih kecil dari maksimum.`
        );
        return;
      }
    }

    try {
      setSaving(true);
      setPesan("");
      setError("");

      const response = await fetch(`${API_URL}/pengaturan`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(
          hasil.detail || "Pengaturan gagal disimpan."
        );
      }

      if (hasil.data) {
        setData({
          ...pengaturanAwal,
          ...hasil.data,
        });
      }

      setPesan("Pengaturan berhasil disimpan ke database.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan pengaturan."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700";

  const parameterInputClass =
    "w-full rounded-xl border border-purple-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100";

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            className="mx-auto mb-3 animate-spin text-green-600"
            size={30}
          />
          <p className="text-sm text-gray-500">
            Memuat pengaturan peternakan...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 px-4 pb-10 pt-4 sm:px-6 lg:px-8">
      {/* HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-green-700">
            <Settings size={17} />
            <span>Konfigurasi Aplikasi</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
            Pengaturan
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Kelola profil peternakan dan konfigurasi aplikasi.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 px-4 py-3">
          <CheckCircle2 size={19} className="text-green-600" />
          <span className="text-sm font-medium text-green-700">
            Smart Farm Settings
          </span>
        </div>
      </div>

      {/* NOTIFIKASI */}
      {pesan && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={20} />
          {pesan}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <form onSubmit={simpanPengaturan} className="space-y-6">
        {/* PROFIL PETERNAKAN */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
            <div className="rounded-xl bg-green-100 p-3 text-green-700">
              <Building2 size={22} />
            </div>

            <div>
              <h2 className="font-bold text-gray-800">
                Profil Peternakan
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Informasi dasar peternakan ayam.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <label className={labelClass}>
                Nama Peternakan
              </label>
              <input
                className={inputClass}
                value={data.nama_peternakan}
                onChange={(e) =>
                  ubahData("nama_peternakan", e.target.value)
                }
                placeholder="Masukkan nama peternakan"
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Nama Pengelola
              </label>
              <input
                className={inputClass}
                value={data.nama_pengelola}
                onChange={(e) =>
                  ubahData("nama_pengelola", e.target.value)
                }
                placeholder="Masukkan nama pengelola"
              />
            </div>

            <div>
              <label className={labelClass}>
                Jumlah Populasi Ayam
              </label>
              <div className="relative">
                <Users
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="number"
                  min="1"
                  className={`${inputClass} pl-11`}
                  value={data.populasi_awal}
                  onChange={(e) =>
                    ubahData(
                      "populasi_awal",
                      Number(e.target.value)
                    )
                  }
                  required
                />
              </div>
              <p className="mt-2 text-xs text-gray-400">
                Digunakan sebagai populasi default pada Data Harian.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Jenis Ayam
              </label>
              <select
                className={inputClass}
                value={data.jenis_ayam}
                onChange={(e) =>
                  ubahData("jenis_ayam", e.target.value)
                }
              >
                <option value="Ayam Petelur">Ayam Petelur</option>
                <option value="Ayam Pedaging">Ayam Pedaging</option>
                <option value="Ayam Kampung">Ayam Kampung</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Umur Ayam
              </label>
              <input
                className={inputClass}
                value={data.umur_ayam}
                onChange={(e) =>
                  ubahData("umur_ayam", e.target.value)
                }
                placeholder="Contoh: 18–25 minggu"
              />
            </div>
          </div>
        </section>

        {/* PENGATURAN DATA */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <Scale size={22} />
            </div>

            <div>
              <h2 className="font-bold text-gray-800">
                Pengaturan Data
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Satuan yang digunakan dalam pencatatan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <label className={labelClass}>
                Satuan Panen
              </label>
              <select
                className={inputClass}
                value={data.satuan_panen}
                onChange={(e) =>
                  ubahData("satuan_panen", e.target.value)
                }
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="gram">Gram (g)</option>
                <option value="butir">Butir</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                Satuan Pakan
              </label>
              <select
                className={inputClass}
                value={data.satuan_pakan}
                onChange={(e) =>
                  ubahData("satuan_pakan", e.target.value)
                }
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="gram">Gram (g)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Mata Uang
              </label>
              <select
                className={inputClass}
                value={data.mata_uang}
                onChange={(e) =>
                  ubahData("mata_uang", e.target.value)
                }
              >
                <option value="Rupiah">Rupiah (Rp)</option>
              </select>
            </div>
          </div>
        </section>

        {/* PARAMETER FUZZY */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <BrainCircuit size={22} />
            </div>

            <div>
              <h2 className="font-bold text-gray-800">
                Parameter Fuzzy Mamdani
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Atur rentang minimum dan maksimum variabel input.
              </p>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            {/* PANEN */}
            <div className="rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <div className="rounded-lg bg-green-100 p-2 text-green-700">
                  <Egg size={19} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    Jumlah Panen
                  </h3>
                  <p className="text-xs text-gray-400">
                    Satuan: {data.satuan_panen}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Nilai Minimum
                  </label>
                  <input
                    type="number"
                    step="any"
                    className={parameterInputClass}
                    value={data.panen_min ?? ""}
                    onChange={(e) =>
                      ubahRentang("panen_min", e.target.value)
                    }
                    placeholder="Masukkan minimum panen"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Nilai Maksimum
                  </label>
                  <input
                    type="number"
                    step="any"
                    className={parameterInputClass}
                    value={data.panen_max ?? ""}
                    onChange={(e) =>
                      ubahRentang("panen_max", e.target.value)
                    }
                    placeholder="Masukkan maksimum panen"
                  />
                </div>
              </div>
            </div>

            {/* HARGA PAKAN */}
            <div className="rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
                  <Scale size={19} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    Harga Pakan
                  </h3>
                  <p className="text-xs text-gray-400">
                    Satuan: {data.mata_uang}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Nilai Minimum
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    className={parameterInputClass}
                    value={data.harga_pakan_min ?? ""}
                    onChange={(e) =>
                      ubahRentang("harga_pakan_min", e.target.value)
                    }
                    placeholder="Masukkan minimum harga pakan"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Nilai Maksimum
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    className={parameterInputClass}
                    value={data.harga_pakan_max ?? ""}
                    onChange={(e) =>
                      ubahRentang("harga_pakan_max", e.target.value)
                    }
                    placeholder="Masukkan maksimum harga pakan"
                  />
                </div>
              </div>
            </div>

            {/* HARGA JUAL */}
            <div className="rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <div className="rounded-lg bg-orange-100 p-2 text-orange-700">
                  <Scale size={19} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    Harga Jual Telur
                  </h3>
                  <p className="text-xs text-gray-400">
                    Satuan: {data.mata_uang}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Nilai Minimum
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    className={parameterInputClass}
                    value={data.harga_jual_min ?? ""}
                    onChange={(e) =>
                      ubahRentang("harga_jual_min", e.target.value)
                    }
                    placeholder="Masukkan minimum harga jual"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Nilai Maksimum
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    className={parameterInputClass}
                    value={data.harga_jual_max ?? ""}
                    onChange={(e) =>
                      ubahRentang("harga_jual_max", e.target.value)
                    }
                    placeholder="Masukkan maksimum harga jual"
                  />
                </div>
              </div>
            </div>

            {/* OUTPUT TETAP */}
            <div className="rounded-xl border border-purple-100 bg-purple-50 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-purple-100 p-2 text-purple-700">
                    <BrainCircuit size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      Output Hasil Fuzzy
                    </h3>
                    <p className="text-xs text-gray-500">
                      Rentang hasil perhitungan
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-purple-800">
                    0 – 100
                  </span>
                  <Lock size={16} className="text-purple-600" />
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-purple-800">
                Rentang output dan fungsi keanggotaan output tetap
                dipertahankan dalam algoritma penelitian.
              </p>
            </div>
          </div>

          <div className="mx-5 mb-5 rounded-xl border border-purple-100 bg-purple-50 p-4 sm:mx-6 sm:mb-6">
            <div className="flex items-start gap-3">
              <Info
                size={18}
                className="mt-0.5 shrink-0 text-purple-600"
              />
              <p className="text-xs leading-relaxed text-purple-800">
                Isi nilai minimum dan maksimum untuk setiap variabel.
                Kedua nilai dalam satu variabel harus diisi berpasangan.
                Rentang ini digunakan untuk membentuk fungsi keanggotaan
                input secara dinamis. Output tetap 0–100 dan basis aturan
                yang digunakan saat ini terdiri dari 27 aturan.
              </p>
            </div>
          </div>
        </section>

        {/* PENGATURAN LAPORAN */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
            <div className="rounded-xl bg-orange-100 p-3 text-orange-700">
              <FileSpreadsheet size={22} />
            </div>

            <div>
              <h2 className="font-bold text-gray-800">
                Pengaturan Laporan
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Identitas yang digunakan pada laporan Excel.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <label className={labelClass}>
              Nama Laporan
            </label>
            <input
              className={inputClass}
              value={data.nama_laporan}
              onChange={(e) =>
                ubahData("nama_laporan", e.target.value)
              }
              placeholder="Masukkan nama laporan"
            />
            <p className="mt-2 text-xs text-gray-400">
              Nama ini dapat digunakan sebagai identitas laporan
              yang diekspor.
            </p>
          </div>
        </section>

        {/* INFORMASI APLIKASI */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
            <div className="rounded-xl bg-sky-100 p-3 text-sky-700">
              <Info size={22} />
            </div>

            <div>
              <h2 className="font-bold text-gray-800">
                Informasi Aplikasi
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Informasi sistem yang sedang digunakan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-400">
                Nama Aplikasi
              </p>
              <p className="mt-2 font-semibold text-gray-800">
                Fuzzy Telur – Smart Farm Analytics
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-400">
                Metode
              </p>
              <p className="mt-2 font-semibold text-gray-800">
                Fuzzy Mamdani
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-400">
                Platform
              </p>
              <p className="mt-2 font-semibold text-gray-800">
                Next.js & FastAPI
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-400">
                Database
              </p>
              <p className="mt-2 font-semibold text-gray-800">
                Supabase PostgreSQL
              </p>
            </div>
          </div>
        </section>

        {/* TOMBOL SIMPAN */}
        <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-400">
            Pastikan perubahan sudah benar sebelum menyimpan.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save size={18} />
                Simpan Pengaturan
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
