
"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  Tags,
  TrendingUp,
  TrendingDown,
  CalendarDays,
} from "lucide-react";

const API_URL = "https://smartfarm-backend-one.vercel.app";

type DataHarga = {
  id: number;
  tanggal: string;
  jenis: "Pakan" | "Telur";
  nama: string;
  harga: number;
  catatan: string;
};

const formatRupiah = (angka: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);

const formatTanggal = (tanggal: string) =>
  new Date(tanggal + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function DataHarga() {
  const [data, setData] = useState<DataHarga[]>([]);
  const [cari, setCari] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    tanggal: "",
    jenis: "Pakan" as "Pakan" | "Telur",
    nama: "",
    harga: "",
    catatan: "",
  });

  // ==========================================
  // AMBIL DATA DARI BACKEND
  // ==========================================

  const ambilData = async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/data-harga`);
      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.detail || "Gagal mengambil data harga.");
      }

      setData(hasil.data || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilData();
  }, []);

  // ==========================================
  // FORM
  // ==========================================

  const resetForm = () => {
    setForm({
      tanggal: new Date().toLocaleDateString("en-CA"),
      jenis: "Pakan",
      nama: "",
      harga: "",
      catatan: "",
    });

    setEditId(null);
  };

  const bukaTambah = () => {
    resetForm();
    setModal(true);
  };

  const bukaEdit = (item: DataHarga) => {
    setForm({
      tanggal: item.tanggal,
      jenis: item.jenis,
      nama: item.nama,
      harga: String(item.harga),
      catatan: item.catatan,
    });

    setEditId(item.id);
    setModal(true);
  };

  // ==========================================
  // SIMPAN DATA
  // ==========================================

  const simpanData = async () => {
    if (!form.tanggal || !form.nama.trim() || !form.harga) {
      alert("Mohon lengkapi tanggal, nama, dan harga.");
      return;
    }

    const harga = Number(form.harga);

    if (!Number.isFinite(harga) || harga <= 0) {
      alert("Harga harus lebih dari 0.");
      return;
    }

    try {
      setMenyimpan(true);

      const payload = {
        ...form,
        nama: form.nama.trim(),
        harga,
      };

      const url =
        editId !== null
          ? `${API_URL}/data-harga/${editId}`
          : `${API_URL}/data-harga`;

      const response = await fetch(url, {
        method: editId !== null ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.detail || "Gagal menyimpan data harga.");
      }

      await ambilData();

      setModal(false);
      resetForm();

      alert(
        editId !== null
          ? "Data harga berhasil diperbarui!"
          : "Data harga berhasil disimpan!"
      );
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan data."
      );
    } finally {
      setMenyimpan(false);
    }
  };

  // ==========================================
  // HAPUS DATA
  // ==========================================

  const hapusData = async (id: number) => {
    if (!confirm("Apakah kamu yakin ingin menghapus data harga ini?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/data-harga/${id}`, {
        method: "DELETE",
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.detail || "Gagal menghapus data harga.");
      }

      await ambilData();

      alert("Data harga berhasil dihapus!");
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghapus data."
      );
    }
  };

  // ==========================================
  // PENCARIAN DAN FILTER
  // ==========================================

  const dataTampil = data.filter((item) => {
    const cocokCari =
      item.nama.toLowerCase().includes(cari.toLowerCase());

    const cocokFilter =
      filter === "Semua" || item.jenis === filter;

    return cocokCari && cocokFilter;
  });

  const dataPakan = data.filter((item) => item.jenis === "Pakan");
  const dataTelur = data.filter((item) => item.jenis === "Telur");

  const hargaPakanTerakhir = dataPakan[0]?.harga ?? 0;
  const hargaTelurTerakhir = dataTelur[0]?.harga ?? 0;

  // ==========================================
  // TAMPILAN
  // ==========================================

  return (
    <div className="space-y-6 p-5 md:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Data Harga
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola riwayat perubahan harga pakan dan penjualan telur.
          </p>
        </div>

        <button
          onClick={bukaTambah}
          className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
        >
          <Plus size={18} />
          Tambah Harga
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
          <button
            onClick={ambilData}
            className="ml-2 font-semibold underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Summary
          title="Total Riwayat Harga"
          value={`${data.length} Data`}
          icon={<Tags size={22} />}
          color="blue"
        />

        <Summary
          title="Harga Pakan Terakhir"
          value={formatRupiah(hargaPakanTerakhir)}
          icon={<TrendingUp size={22} />}
          color="orange"
        />

        <Summary
          title="Harga Jual Telur Terakhir"
          value={formatRupiah(hargaTelurTerakhir)}
          icon={<TrendingDown size={22} />}
          color="green"
        />
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h2 className="font-bold text-gray-800">
              Riwayat Harga
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Daftar perubahan harga berdasarkan tanggal pencatatan.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-green-500 sm:w-48"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-500"
            >
              <option value="Semua">Semua Jenis</option>
              <option value="Pakan">Pakan</option>
              <option value="Telur">Telur</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead>
              <tr className="border-y border-gray-100 bg-gray-50 text-xs text-gray-500">
                <th className="px-4 py-3 font-semibold">Tanggal</th>
                <th className="px-4 py-3 font-semibold">Jenis</th>
                <th className="px-4 py-3 font-semibold">Nama</th>
                <th className="px-4 py-3 font-semibold">Harga</th>
                <th className="px-4 py-3 font-semibold">Catatan</th>
                <th className="px-4 py-3 text-center font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-gray-400">
                    Memuat data harga...
                  </td>
                </tr>
              ) : dataTampil.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <div className="flex flex-col items-center text-gray-400">
                      <CalendarDays size={35} className="mb-3" />
                      <p className="font-medium text-gray-600">
                        Belum ada data harga
                      </p>
                      <p className="mt-1 text-xs">
                        Klik Tambah Harga untuk memasukkan data baru.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                dataTampil.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-gray-50 transition hover:bg-gray-50"
                  >
                    <td className="px-4 py-4 text-gray-600">
                      {formatTanggal(item.tanggal)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                          item.jenis === "Pakan"
                            ? "bg-orange-50 text-orange-600"
                            : "bg-green-50 text-green-600"
                        }`}
                      >
                        {item.jenis}
                      </span>
                    </td>

                    <td className="px-4 py-4 font-medium text-gray-800">
                      {item.nama}
                    </td>

                    <td className="px-4 py-4 font-semibold text-gray-800">
                      {formatRupiah(item.harga)}
                    </td>

                    <td className="px-4 py-4 text-gray-500">
                      {item.catatan || "-"}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => bukaEdit(item)}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => hapusData(item.id)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          title="Hapus"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-xs text-gray-400">
          Menampilkan {dataTampil.length} dari {data.length} data.
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="font-bold text-gray-800">
                  {editId !== null ? "Edit Data Harga" : "Tambah Data Harga"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Masukkan informasi harga terbaru.
                </p>
              </div>

              <button
                onClick={() => {
                  setModal(false);
                  resetForm();
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <Field label="Tanggal">
                <input
                  type="date"
                  value={form.tanggal}
                  onChange={(e) =>
                    setForm({ ...form, tanggal: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-500"
                />
              </Field>

              <Field label="Jenis Harga">
                <select
                  value={form.jenis}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      jenis: e.target.value as "Pakan" | "Telur",
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-500"
                >
                  <option value="Pakan">Harga Pakan</option>
                  <option value="Telur">Harga Jual Telur</option>
                </select>
              </Field>

              <Field label="Nama Bahan / Produk">
                <input
                  value={form.nama}
                  onChange={(e) =>
                    setForm({ ...form, nama: e.target.value })
                  }
                  placeholder={
                    form.jenis === "Pakan"
                      ? "Contoh: Konsentrat Layer"
                      : "Contoh: Telur Ayam"
                  }
                  className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-500"
                />
              </Field>

              <Field label="Harga per Kg (Rp)">
                <input
                  type="number"
                  min="1"
                  value={form.harga}
                  onChange={(e) =>
                    setForm({ ...form, harga: e.target.value })
                  }
                  placeholder="Contoh: 8000"
                  className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-500"
                />
              </Field>

              <Field label="Catatan (Opsional)">
                <textarea
                  value={form.catatan}
                  onChange={(e) =>
                    setForm({ ...form, catatan: e.target.value })
                  }
                  rows={3}
                  placeholder="Tambahkan keterangan..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-500"
                />
              </Field>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-100 p-5">
              <button
                onClick={() => {
                  setModal(false);
                  resetForm();
                }}
                disabled={menyimpan}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Batal
              </button>

              <button
                onClick={simpanData}
                disabled={menyimpan}
                className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
              >
                <Save size={17} />
                {menyimpan ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// KOMPONEN FIELD
// ==========================================

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
    </div>
  );
}

// ==========================================
// KOMPONEN SUMMARY
// ==========================================

function Summary({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: "blue" | "orange" | "green";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          {icon}
        </div>
      </div>
      <p className="mt-4 text-xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
