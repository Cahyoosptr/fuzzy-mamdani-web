
"use client";

import { useState, useEffect } from "react";

import {
  Plus,
  Search,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  Save,
  Egg,
  Wallet,
  FileSpreadsheet,
} from "lucide-react";

const API_URL = "https://smartfarm-backend-one.vercel.app";

type DataHarian = {
  id: number;
  tanggal: string;
  panen: number;
  populasi: number;
  pakan: number;
  hargaPakan: number;
  hargaJual: number;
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
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export default function DataHarianPage() {
  const [data, setData] = useState<DataHarian[]>([]);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [cari, setCari] = useState("");
  const [loading, setLoading] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    tanggal: "",
    panen: "",
    populasi: "",
    pakan: "",
    hargaPakan: "",
    hargaJual: "",
    catatan: "",
  });

  // ==========================================
  // AMBIL DATA DARI DATABASE
  // ==========================================

  async function ambilData() {
    try {
      setError("");

      const response = await fetch(`${API_URL}/data-harian`);

      if (!response.ok) {
        throw new Error("Gagal mengambil data dari server.");
      }

      const hasil = await response.json();

      setData(hasil.data || []);
    } catch (err) {
      console.error(err);
      setError(
        "Tidak dapat mengambil data. Pastikan backend FastAPI sedang berjalan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    ambilData();
  }, []);

  // ==========================================
  // PERHITUNGAN EKONOMI
  // ==========================================

  const biayaPakan =
    Number(form.pakan || 0) * Number(form.hargaPakan || 0);

  const nilaiPenjualan =
    Number(form.panen || 0) * Number(form.hargaJual || 0);

  const selisih = nilaiPenjualan - biayaPakan;

  // ==========================================
  // MODAL TAMBAH DATA
  // ==========================================

  function bukaTambah() {
    setEditId(null);
    setForm({
      tanggal: new Date().toLocaleDateString("en-CA"),
      panen: "",
      populasi: "",
      pakan: "",
      hargaPakan: "",
      hargaJual: "",
      catatan: "",
    });
    setModal(true);
  }

  // ==========================================
  // MODAL EDIT DATA
  // ==========================================

  function bukaEdit(item: DataHarian) {
    setEditId(item.id);
    setForm({
      tanggal: item.tanggal,
      panen: String(item.panen),
      populasi: String(item.populasi),
      pakan: String(item.pakan),
      hargaPakan: String(item.hargaPakan),
      hargaJual: String(item.hargaJual),
      catatan: item.catatan,
    });
    setModal(true);
  }

  // ==========================================
  // SIMPAN DAN UPDATE DATA KE DATABASE
  // ==========================================

  async function simpanData(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const panen = Number(form.panen);
    const populasi = Number(form.populasi);
    const pakan = Number(form.pakan);
    const hargaPakan = Number(form.hargaPakan);
    const hargaJual = Number(form.hargaJual);

    if (
      !form.tanggal ||
      !form.panen ||
      !form.populasi ||
      !form.pakan ||
      !form.hargaPakan ||
      !form.hargaJual
    ) {
      alert("Mohon lengkapi semua kolom wajib.");
      return;
    }

    if (
      !Number.isFinite(panen) ||
      !Number.isFinite(populasi) ||
      !Number.isFinite(pakan) ||
      !Number.isFinite(hargaPakan) ||
      !Number.isFinite(hargaJual)
    ) {
      alert("Pastikan semua angka diisi dengan benar.");
      return;
    }

    if (panen < 40 || panen > 54) {
      alert(
        "Hasil panen harus antara 40 sampai 54 kg sesuai batas sistem Fuzzy Mamdani."
      );
      return;
    }

    if (hargaPakan < 7500 || hargaPakan > 8800) {
      alert("Harga pakan harus antara Rp7.500 sampai Rp8.800.");
      return;
    }

    if (hargaJual < 18000 || hargaJual > 25000) {
      alert("Harga jual harus antara Rp18.000 sampai Rp25.000.");
      return;
    }

    if (populasi <= 0 || pakan <= 0) {
      alert("Populasi dan penggunaan pakan harus lebih dari nol.");
      return;
    }

    const payload = {
      tanggal: form.tanggal,
      panen,
      populasi,
      pakan,
      hargaPakan,
      hargaJual,
      catatan: form.catatan,
    };

    try {
      setMenyimpan(true);

      const url =
        editId !== null
          ? `${API_URL}/data-harian/${editId}`
          : `${API_URL}/data-harian`;

      const response = await fetch(url, {
        method: editId !== null ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(
          hasil.detail || "Gagal menyimpan data harian."
        );
      }

      await ambilData();

      setModal(false);
      alert(
        editId !== null
          ? "Data harian berhasil diperbarui."
          : "Data harian berhasil disimpan."
      );
    } catch (err) {
      console.error(err);

      alert(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan data."
      );
    } finally {
      setMenyimpan(false);
    }
  }

  // ==========================================
  // HAPUS DATA DARI DATABASE
  // ==========================================

  async function hapusData(id: number) {
    if (!confirm("Apakah kamu yakin ingin menghapus data ini?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/data-harian/${id}`, {
        method: "DELETE",
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.detail || "Gagal menghapus data.");
      }

      await ambilData();

      alert("Data harian berhasil dihapus.");
    } catch (err) {
      console.error(err);

      alert(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghapus data."
      );
    }
  }

  // ==========================================
  // PENCARIAN DATA
  // ==========================================

  const hasilFilter = data.filter(
    (item) =>
      item.tanggal.includes(cari) ||
      formatTanggal(item.tanggal)
        .toLowerCase()
        .includes(cari.toLowerCase())
  );

  return (
    <div className="space-y-6 p-5 md:p-8">
      {/* PESAN ERROR */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={ambilData}
            className="ml-2 font-semibold underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* RINGKASAN DATA */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500">
            <CalendarDays className="text-green-700" />
            <span className="text-sm">Total Data</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-800">
            {data.length}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Catatan harian tersimpan di database
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500">
            <Egg className="text-green-700" />
            <span className="text-sm">Total Hasil Panen</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-800">
            {data
              .reduce((sum, row) => sum + row.panen, 0)
              .toLocaleString("id-ID")}{" "}
            kg
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Akumulasi seluruh data
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500">
            <Wallet className="text-green-700" />
            <span className="text-sm">Total Selisih Ekonomi</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-800">
            {formatRupiah(
              data.reduce(
                (sum, row) =>
                  sum +
                  (row.panen * row.hargaJual -
                    row.pakan * row.hargaPakan),
                0
              )
            )}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Penjualan dikurangi biaya pakan
          </p>
        </div>
      </section>

      {/* RIWAYAT DATA */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-800">
              Riwayat Data Peternakan
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Daftar input produksi harian.
            </p>
          </div>

          <button
            onClick={bukaTambah}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#176B45] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#125638]"
          >
            <Plus size={18} />
            Tambah Data
          </button>
        </div>

        {/* PENCARIAN */}
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3">
          <Search size={18} className="text-gray-400" />
          <input
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari berdasarkan tanggal..."
            className="w-full bg-transparent text-sm text-gray-700 outline-none"
          />
        </div>

        {/* TABEL */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-4">Tanggal</th>
                <th className="px-4 py-4">Hasil Panen</th>
                <th className="px-4 py-4">Populasi</th>
                <th className="px-4 py-4">Pakan Terpakai</th>
                <th className="px-4 py-4">Biaya Pakan</th>
                <th className="px-4 py-4">Nilai Penjualan</th>
                <th className="px-4 py-4">Selisih</th>
                <th className="px-4 py-4">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-14 text-center text-gray-500">
                    Memuat data dari database...
                  </td>
                </tr>
              ) : (
                <>
                  {hasilFilter.map((item) => {
                    const biaya = item.pakan * item.hargaPakan;
                    const penjualan = item.panen * item.hargaJual;
                    const keuntungan = penjualan - biaya;

                    return (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4 font-medium text-gray-700">
                          {formatTanggal(item.tanggal)}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {item.panen} kg
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {item.populasi.toLocaleString("id-ID")} ekor
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {item.pakan} kg
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {formatRupiah(biaya)}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {formatRupiah(penjualan)}
                        </td>

                        <td
                          className={`px-4 py-4 font-semibold ${
                            keuntungan >= 0
                              ? "text-green-700"
                              : "text-red-600"
                          }`}
                        >
                          {formatRupiah(keuntungan)}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => bukaEdit(item)}
                              className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                              title="Edit"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => hapusData(item.id)}
                              className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                              title="Hapus"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {hasilFilter.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-14 text-center">
                        <FileSpreadsheet
                          className="mx-auto mb-3 text-gray-300"
                          size={35}
                        />
                        <p className="font-medium text-gray-500">
                          Belum ada data harian
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          Klik Tambah Data untuk mulai mengisi data.
                        </p>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* MODAL TAMBAH DAN EDIT */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#164B35] px-6 py-5 text-white">
              <div>
                <h2 className="text-lg font-bold">
                  {editId !== null
                    ? "Edit Data Harian"
                    : "Tambah Data Harian"}
                </h2>
                <p className="mt-1 text-xs text-green-100">
                  Masukkan informasi produksi peternakan.
                </p>
              </div>

              <button
                onClick={() => setModal(false)}
                className="rounded-lg p-2 hover:bg-white/10"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={simpanData} className="space-y-5 p-6">
              {/* INFORMASI PRODUKSI */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-gray-800">
                  Informasi Produksi
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    label="Tanggal"
                    type="date"
                    value={form.tanggal}
                    onChange={(v) => setForm({ ...form, tanggal: v })}
                  />

                  <Field
                    label="Hasil Panen (kg)"
                    value={form.panen}
                    onChange={(v) => setForm({ ...form, panen: v })}
                    placeholder="Contoh: 48.5"
                  />

                  <Field
                    label="Populasi Ayam (ekor)"
                    value={form.populasi}
                    onChange={(v) => setForm({ ...form, populasi: v })}
                    placeholder="Contoh: 1000"
                  />

                  <Field
                    label="Total Pakan Terpakai (kg)"
                    value={form.pakan}
                    onChange={(v) => setForm({ ...form, pakan: v })}
                    placeholder="Contoh: 45"
                  />
                </div>
              </div>

              {/* INFORMASI HARGA */}
              <div className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 text-sm font-bold text-gray-800">
                  Informasi Harga
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    label="Harga Pakan (Rp/kg)"
                    value={form.hargaPakan}
                    onChange={(v) => setForm({ ...form, hargaPakan: v })}
                    placeholder="Contoh: 8200"
                  />

                  <Field
                    label="Harga Jual Telur (Rp/kg)"
                    value={form.hargaJual}
                    onChange={(v) => setForm({ ...form, hargaJual: v })}
                    placeholder="Contoh: 22000"
                  />
                </div>
              </div>

              {/* RINGKASAN EKONOMI */}
              <div className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 text-sm font-bold text-gray-800">
                  Ringkasan Ekonomi Otomatis
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <Summary
                    label="Biaya Pakan"
                    value={formatRupiah(biayaPakan)}
                  />
                  <Summary
                    label="Nilai Penjualan"
                    value={formatRupiah(nilaiPenjualan)}
                  />
                  <Summary
                    label="Selisih"
                    value={formatRupiah(selisih)}
                  />
                </div>
              </div>

              {/* CATATAN */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Catatan Harian (Opsional)
                </label>

                <textarea
                  value={form.catatan}
                  onChange={(e) =>
                    setForm({ ...form, catatan: e.target.value })
                  }
                  rows={3}
                  placeholder="Tuliskan catatan kegiatan peternakan..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              {/* TOMBOL */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  disabled={menyimpan}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={menyimpan}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#176B45] px-6 py-3 text-sm font-semibold text-white hover:bg-[#125638] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={17} />
                  {menyimpan ? "Menyimpan..." : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "number",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <input
        required
        type={type}
        min={type === "number" ? "0" : undefined}
        step={type === "number" ? "any" : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
      />
    </div>
  );
}

function Summary({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-green-50 p-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-2 break-words text-sm font-bold text-green-800">
        {value}
      </p>
    </div>
  );
}
