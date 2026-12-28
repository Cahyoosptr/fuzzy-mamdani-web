
"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  Save,
  NotebookPen,
  RefreshCw,
  ClipboardList,
  AlertCircle,
} from "lucide-react";

type Catatan = {
  id: number;
  tanggal: string;
  kategori: string;
  judul: string;
  isi: string;
};

const API_URL = "https://smartfarm-backend-one.vercel.app";

const KATEGORI = [
  "Produksi",
  "Pakan",
  "Kesehatan",
  "Keuangan",
  "Perawatan",
  "Lainnya",
];

function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
}

function formatTanggal(tanggal: string) {
  return new Date(tanggal + "T00:00:00").toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatAngka(nilai: number) {
  return new Intl.NumberFormat("id-ID").format(nilai);
}

function warnaKategori(kategori: string) {
  switch (kategori) {
    case "Produksi":
      return "bg-green-100 text-green-700";
    case "Pakan":
      return "bg-amber-100 text-amber-700";
    case "Kesehatan":
      return "bg-red-100 text-red-700";
    case "Keuangan":
      return "bg-blue-100 text-blue-700";
    case "Perawatan":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function CatatanPage() {
  const [data, setData] = useState<Catatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pencarian, setPencarian] = useState("");

  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);

  const [hariIni, setHariIni] = useState("");

  const [form, setForm] = useState({
    tanggal: "",
    kategori: "Produksi",
    judul: "",
    isi: "",
  });

  async function ambilData() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/catatan`);

      if (!response.ok) {
        throw new Error("Gagal mengambil data catatan.");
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
    const tanggal = tanggalHariIni();

    setHariIni(tanggal);
    setForm((prev) => ({
      ...prev,
      tanggal,
    }));

    ambilData();
  }, []);

  function bukaTambah() {
    setEditId(null);

    setForm({
      tanggal: hariIni || tanggalHariIni(),
      kategori: "Produksi",
      judul: "",
      isi: "",
    });

    setModalTerbuka(true);
  }

  function bukaEdit(item: Catatan) {
    setEditId(item.id);

    setForm({
      tanggal: item.tanggal,
      kategori: item.kategori,
      judul: item.judul,
      isi: item.isi,
    });

    setModalTerbuka(true);
  }

  async function simpanCatatan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.judul.trim() || !form.isi.trim()) {
      setError("Judul dan isi catatan wajib diisi.");
      return;
    }

    try {
      setMenyimpan(true);
      setError("");

      const url = editId
        ? `${API_URL}/catatan/${editId}`
        : `${API_URL}/catatan`;

      const response = await fetch(url, {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.detail || "Gagal menyimpan catatan.");
      }

      setModalTerbuka(false);
      await ambilData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan catatan."
      );
    } finally {
      setMenyimpan(false);
    }
  }

  async function hapusCatatan(id: number) {
    const yakin = window.confirm(
      "Apakah kamu yakin ingin menghapus catatan ini?"
    );

    if (!yakin) return;

    try {
      setError("");

      const response = await fetch(`${API_URL}/catatan/${id}`, {
        method: "DELETE",
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.detail || "Gagal menghapus catatan.");
      }

      await ambilData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menghapus catatan."
      );
    }
  }

  const dataTampil = data.filter((item) => {
    const kata = pencarian.toLowerCase();

    return (
      item.judul.toLowerCase().includes(kata) ||
      item.isi.toLowerCase().includes(kata) ||
      item.kategori.toLowerCase().includes(kata) ||
      item.tanggal.toLowerCase().includes(kata)
    );
  });

  return (
    <div className="w-full space-y-6 px-4 pb-10 pt-4 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-green-700">
            <NotebookPen size={18} />
            Smart Farm Analytics
          </div>

          <h1 className="mt-2 text-2xl font-bold text-gray-900">
            Catatan Peternakan
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Catat aktivitas, perkembangan, dan kondisi peternakan setiap hari.
          </p>
        </div>

        <button
          onClick={bukaTambah}
          className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
        >
          <Plus size={18} />
          Tambah Catatan
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>

          <button onClick={() => setError("")}>
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Catatan</p>
            <ClipboardList size={22} className="text-green-700" />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {formatAngka(data.length)}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Catatan tersimpan di database
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Catatan Hari Ini</p>
            <CalendarDays size={22} className="text-blue-600" />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {formatAngka(
              data.filter((item) => item.tanggal === hariIni).length
            )}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Aktivitas tercatat hari ini
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">
              Riwayat Catatan
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Daftar aktivitas dan informasi peternakan.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Cari catatan..."
                value={pencarian}
                onChange={(e) => setPencarian(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <button
              onClick={ambilData}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {loading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Memuat catatan...
            </div>
          ) : dataTampil.length === 0 ? (
            <div className="p-12 text-center">
              <NotebookPen
                size={36}
                className="mx-auto text-gray-300"
              />

              <p className="mt-3 font-medium text-gray-700">
                {data.length === 0
                  ? "Belum ada catatan peternakan."
                  : "Catatan tidak ditemukan."}
              </p>

              <p className="mt-1 text-sm text-gray-400">
                Tambahkan catatan untuk mulai mendokumentasikan aktivitas.
              </p>
            </div>
          ) : (
            dataTampil.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 p-5 transition hover:bg-green-50/30 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${warnaKategori(item.kategori)}`}
                    >
                      {item.kategori}
                    </span>

                    <span className="flex items-center gap-1.5 text-xs text-gray-400">
                      <CalendarDays size={14} />
                      {formatTanggal(item.tanggal)}
                    </span>
                  </div>

                  <h3 className="mt-3 font-bold text-gray-900">
                    {item.judul}
                  </h3>

                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                    {item.isi}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => bukaEdit(item)}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    onClick={() => hapusCatatan(item.id)}
                    className="flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                    Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
          Menampilkan {dataTampil.length} dari {data.length} catatan
        </div>
      </div>

      {modalTerbuka && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editId ? "Edit Catatan" : "Tambah Catatan"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Lengkapi informasi aktivitas peternakan.
                </p>
              </div>

              <button
                onClick={() => setModalTerbuka(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={simpanCatatan} className="space-y-4 p-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tanggal
                </label>

                <input
                  type="date"
                  required
                  value={form.tanggal}
                  onChange={(e) =>
                    setForm({ ...form, tanggal: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Kategori
                </label>

                <select
                  value={form.kategori}
                  onChange={(e) =>
                    setForm({ ...form, kategori: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                >
                  {KATEGORI.map((kategori) => (
                    <option key={kategori} value={kategori}>
                      {kategori}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Judul Catatan
                </label>

                <input
                  type="text"
                  required
                  maxLength={150}
                  placeholder="Contoh: Pemeriksaan kondisi ayam"
                  value={form.judul}
                  onChange={(e) =>
                    setForm({ ...form, judul: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Isi Catatan
                </label>

                <textarea
                  required
                  rows={5}
                  placeholder="Tuliskan detail aktivitas atau informasi peternakan..."
                  value={form.isi}
                  onChange={(e) =>
                    setForm({ ...form, isi: e.target.value })
                  }
                  className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalTerbuka(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={menyimpan}
                  className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                >
                  <Save size={17} />
                  {menyimpan ? "Menyimpan..." : "Simpan Catatan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
