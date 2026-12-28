
"use client";

import { useState } from "react";
import {
  FileSpreadsheet,
  Download,
  RefreshCw,
  Database,
  Egg,
  TrendingUp,
  NotebookPen,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import * as XLSX from "xlsx-js-style";

const API_URL = "https://smartfarm-backend-one.vercel.app";

type DataLaporan = {
  dataHarian: any[];
  dataHarga: any[];
  hasilEvaluasi: any[];
  catatan: any[];
};

function ambilArray(respons: any): any[] {
  if (Array.isArray(respons)) return respons;
  if (Array.isArray(respons?.data)) return respons.data;
  return [];
}

function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const tanggal = String(sekarang.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${tanggal}`;
}

// Mengubah nama field database menjadi judul kolom yang mudah dibaca.
function namaKolom(key: string) {
  const daftarNama: Record<string, string> = {
    id: "ID",
    tanggal: "Tanggal",
    panen: "Panen (Kg)",
    populasi: "Populasi Ayam",
    pakan: "Pakan (Kg)",
    hargaPakan: "Harga Pakan",
    hargaJual: "Harga Jual",
    harga_pakan: "Harga Pakan",
    harga_jual: "Harga Jual",
    keterangan: "Keterangan",
    jenis: "Jenis",
    nama: "Nama",
    harga: "Harga",
    catatan: "Catatan",
    judul: "Judul",
    isi: "Isi Catatan",
    skor: "Skor Fuzzy",
    kategori: "Kategori",
    data_harian_id: "ID Data Harian",
    created_at: "Dibuat Pada",
    updated_at: "Diperbarui Pada",
    hasil_fuzzifikasi: "Hasil Fuzzifikasi",
  };

  if (daftarNama[key]) return daftarNama[key];

  return key
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (huruf) => huruf.toUpperCase());
}

function buatSheet(judul: string, data: any[]) {
  const worksheet = XLSX.utils.aoa_to_sheet([]);

  const kolom =
    data.length > 0
      ? Array.from(new Set(data.flatMap((item) => Object.keys(item))))
      : [];

  const headers = kolom.length > 0 ? kolom : ["Informasi"];

  const namaHeaders = headers.map(namaKolom);

  const isiData =
    data.length > 0
      ? data.map((item) =>
          headers.map((key) => {
            const nilai = item[key];

            if (nilai === null || nilai === undefined) return "-";

            if (typeof nilai === "object") {
              return JSON.stringify(nilai);
            }

            return nilai;
          })
        )
      : [["Belum ada data"]];

  const jumlahKolom = headers.length;
  const kolomTerakhir = XLSX.utils.encode_col(jumlahKolom - 1);
  const barisTerakhir = isiData.length + 5;

  const semuaBaris = [
    [judul],
    ["FUZZY TELUR - SMART FARM ANALYTICS"],
    [`Tanggal ekspor: ${tanggalHariIni()}`],
    [],
    namaHeaders,
    ...isiData,
  ];

  XLSX.utils.sheet_add_aoa(worksheet, semuaBaris, {
    origin: "A1",
  });

  // Gabungkan judul, subjudul, dan tanggal ekspor.
  if (jumlahKolom > 1) {
    worksheet["!merges"] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: jumlahKolom - 1 },
      },
      {
        s: { r: 1, c: 0 },
        e: { r: 1, c: jumlahKolom - 1 },
      },
      {
        s: { r: 2, c: 0 },
        e: { r: 2, c: jumlahKolom - 1 },
      },
    ];
  }

  worksheet["!rows"] = [
    { hpt: 35 },
    { hpt: 25 },
    { hpt: 25 },
    { hpt: 10 },
    { hpt: 32 },
  ];

  const border = {
    top: { style: "thin", color: { rgb: "D1D5DB" } },
    bottom: { style: "thin", color: { rgb: "D1D5DB" } },
    left: { style: "thin", color: { rgb: "D1D5DB" } },
    right: { style: "thin", color: { rgb: "D1D5DB" } },
  };

  // JUDUL LAPORAN
  worksheet["A1"].s = {
    font: {
      name: "Arial",
      sz: 18,
      bold: true,
      color: { rgb: "FFFFFF" },
    },
    fill: { fgColor: { rgb: "14532D" } },
    alignment: {
      horizontal: "center",
      vertical: "center",
    },
  };

  // SUBJUDUL
  worksheet["A2"].s = {
    font: {
      name: "Arial",
      sz: 11,
      bold: true,
      color: { rgb: "166534" },
    },
    fill: { fgColor: { rgb: "DCFCE7" } },
    alignment: {
      horizontal: "center",
      vertical: "center",
    },
  };

  // TANGGAL EKSPOR
  worksheet["A3"].s = {
    font: {
      name: "Arial",
      sz: 10,
      italic: true,
      color: { rgb: "64748B" },
    },
    alignment: {
      horizontal: "center",
      vertical: "center",
      wrapText: true,
    },
  };

  // HEADER TABEL
  namaHeaders.forEach((_, index) => {
    const alamat = XLSX.utils.encode_cell({
      r: 4,
      c: index,
    });

    worksheet[alamat].s = {
      font: {
        name: "Arial",
        sz: 10,
        bold: true,
        color: { rgb: "FFFFFF" },
      },
      fill: { fgColor: { rgb: "15803D" } },
      alignment: {
        horizontal: "center",
        vertical: "center",
        wrapText: true,
      },
      border,
    };
  });

  // ISI TABEL
  isiData.forEach((baris, indexBaris) => {
    baris.forEach((nilai, indexKolom) => {
      const alamat = XLSX.utils.encode_cell({
        r: indexBaris + 5,
        c: indexKolom,
      });

      const sel = worksheet[alamat];
      if (!sel) return;

      const warnaBaris =
        indexBaris % 2 === 0 ? "FFFFFF" : "F0FDF4";

      sel.s = {
        font: {
          name: "Arial",
          sz: 10,
          color: { rgb: "334155" },
        },
        fill: { fgColor: { rgb: warnaBaris } },
        alignment: {
          horizontal: "center",
          vertical: "center",
          wrapText: true,
        },
        border,
      };

      if (typeof nilai === "number") {
        sel.s.numFmt = "#,##0.##";
      }
    });
  });

  // LEBAR KOLOM
  worksheet["!cols"] = headers.map((header, index) => {
    const panjangIsi = Math.max(
      String(namaKolom(header)).length,
      ...isiData.map((baris) =>
        String(baris[index] ?? "").length
      )
    );

    return {
      wch: Math.min(Math.max(panjangIsi + 5, 15), 40),
    };
  });

  // FILTER TABEL
  if (data.length > 0) {
    worksheet["!autofilter"] = {
      ref: `A5:${kolomTerakhir}${barisTerakhir}`,
    };
  }

  // FREEZE HEADER
  worksheet["!freeze"] = {
    xSplit: 0,
    ySplit: 5,
    topLeftCell: "A6",
    activePane: "bottomLeft",
    state: "frozen",
  };

  return worksheet;
}

// Menambahkan kategori hasil fuzzy ke setiap catatan berdasarkan tanggal.
function tambahHasilFuzzifikasi(
  catatan: any[],
  hasilEvaluasi: any[]
) {
  const kategoriPerTanggal = new Map<string, string>();

  hasilEvaluasi.forEach((item) => {
    const tanggal = String(item.tanggal ?? "").slice(0, 10);

    if (tanggal && !kategoriPerTanggal.has(tanggal)) {
      kategoriPerTanggal.set(
        tanggal,
        item.kategori ?? "Belum dievaluasi"
      );
    }
  });

  return catatan.map((item) => {
    const tanggal = String(item.tanggal ?? "").slice(0, 10);

    return {
      ...item,
      hasil_fuzzifikasi:
        kategoriPerTanggal.get(tanggal) ?? "Belum dievaluasi",
    };
  });
}

export default function LaporanExcelPage() {
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState(false);
  const [sudahDimuat, setSudahDimuat] = useState(false);

  const [data, setData] = useState<DataLaporan>({
    dataHarian: [],
    dataHarga: [],
    hasilEvaluasi: [],
    catatan: [],
  });

  const ambilData = async () => {
    setLoading(true);
    setPesan("");
    setError(false);

    try {
      const [harian, harga, evaluasi, catatan] = await Promise.all([
        fetch(`${API_URL}/data-harian`),
        fetch(`${API_URL}/data-harga`),
        fetch(`${API_URL}/hasil-evaluasi`),
        fetch(`${API_URL}/catatan`),
      ]);

      if (!harian.ok || !harga.ok || !evaluasi.ok || !catatan.ok) {
        throw new Error("Gagal mengambil data dari server.");
      }

      const [resHarian, resHarga, resEvaluasi, resCatatan] =
        await Promise.all([
          harian.json(),
          harga.json(),
          evaluasi.json(),
          catatan.json(),
        ]);

      const hasil = {
        dataHarian: ambilArray(resHarian),
        dataHarga: ambilArray(resHarga),
        hasilEvaluasi: ambilArray(resEvaluasi),
        catatan: ambilArray(resCatatan),
      };

      setData(hasil);
      setSudahDimuat(true);

      const total =
        hasil.dataHarian.length +
        hasil.dataHarga.length +
        hasil.hasilEvaluasi.length +
        hasil.catatan.length;

      setPesan(
        `Data berhasil dimuat. Total ${total} baris dari database.`
      );
    } catch (err) {
      setError(true);
      setSudahDimuat(false);
      setPesan(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengambil data."
      );
    } finally {
      setLoading(false);
    }
  };

  const eksporExcel = () => {
    try {
      setPesan("");
      setError(false);

      const total =
        data.dataHarian.length +
        data.dataHarga.length +
        data.hasilEvaluasi.length +
        data.catatan.length;

      if (total === 0) {
        setError(true);
        setPesan("Belum ada data untuk diekspor.");
        return;
      }

      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(
        workbook,
        buatSheet("LAPORAN DATA HARIAN", data.dataHarian),
        "Data Harian"
      );

      XLSX.utils.book_append_sheet(
        workbook,
        buatSheet("LAPORAN DATA HARGA", data.dataHarga),
        "Data Harga"
      );

      XLSX.utils.book_append_sheet(
        workbook,
        buatSheet("HASIL EVALUASI FUZZY MAMDANI", data.hasilEvaluasi),
        "Hasil Evaluasi"
      );

      const catatanDenganFuzzy = tambahHasilFuzzifikasi(
        data.catatan,
        data.hasilEvaluasi
      );

      XLSX.utils.book_append_sheet(
        workbook,
        buatSheet("CATATAN PETERNAKAN", catatanDenganFuzzy),
        "Catatan"
      );

      XLSX.writeFile(
        workbook,
        `Laporan_Fuzzy_Telur_${tanggalHariIni()}.xlsx`
      );

      setPesan("Laporan Excel berhasil dibuat dan diunduh.");
    } catch (err) {
      console.error(err);
      setError(true);
      setPesan("Gagal membuat file Excel.");
    }
  };

  const totalData =
    data.dataHarian.length +
    data.dataHarga.length +
    data.hasilEvaluasi.length +
    data.catatan.length;

  const daftar = [
    { label: "Data Harian", jumlah: data.dataHarian.length, icon: Egg },
    { label: "Data Harga", jumlah: data.dataHarga.length, icon: TrendingUp },
    {
      label: "Hasil Evaluasi",
      jumlah: data.hasilEvaluasi.length,
      icon: FileSpreadsheet,
    },
    {
      label: "Catatan",
      jumlah: data.catatan.length,
      icon: NotebookPen,
    },
  ];

  return (
    <main className="w-full space-y-6 px-4 pb-10 pt-4 sm:px-6 lg:px-8">
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-green-700">
          <FileSpreadsheet size={18} />
          Pusat Laporan
        </div>

        <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
          Laporan Excel
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Unduh laporan peternakan dengan format Excel profesional.
        </p>
      </div>

      {pesan && (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {error ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
          <p className="text-sm">{pesan}</p>
        </div>
      )}

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-3 text-green-700">
            <Database size={24} />
          </div>

          <div>
            <h2 className="font-bold text-gray-900">Data dari Database</h2>
            <p className="text-sm text-gray-500">
              Ambil data terbaru sebelum membuat laporan.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {daftar.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-gray-100 bg-gray-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">{item.label}</span>
                  <Icon size={19} className="text-green-700" />
                </div>

                <p className="mt-3 text-2xl font-bold text-gray-900">
                  {item.jumlah}
                </p>
                <p className="text-xs text-gray-400">Jumlah data</p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={ambilData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            {loading ? "Mengambil Data..." : "Ambil Data Terbaru"}
          </button>

          <button
            onClick={eksporExcel}
            disabled={loading || !sudahDimuat || totalData === 0}
            className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={18} />
            Download Laporan Excel
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-bold text-gray-900">Isi Laporan Excel</h2>
        <p className="mt-1 text-sm text-gray-500">
          Satu file berisi empat lembar kerja.
        </p>

        <div className="mt-5 space-y-4">
          {[
            ["01", "Data Harian", "Rekap produksi, populasi ayam, pakan, dan penjualan."],
            ["02", "Data Harga", "Riwayat harga pakan dan harga jual telur."],
            ["03", "Hasil Evaluasi", "Rekap skor dan kategori Fuzzy Mamdani."],
            ["04", "Catatan Peternakan", "Dokumentasi kegiatan dan kondisi peternakan."],
          ].map(([nomor, judul, deskripsi]) => (
            <div
              key={nomor}
              className="flex items-start gap-4 rounded-xl border border-gray-100 p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-sm font-bold text-green-700">
                {nomor}
              </div>

              <div>
                <h3 className="font-semibold text-gray-800">{judul}</h3>
                <p className="mt-1 text-sm text-gray-500">{deskripsi}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
