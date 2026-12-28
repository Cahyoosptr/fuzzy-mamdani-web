
"use client";

import { useEffect, useState, type ElementType } from "react";
import Link from "next/link";

import {
  BrainCircuit,
  ChartNoAxesCombined,
  FileSpreadsheet,
  Plus,
  Egg,
  Wheat,
  Wallet,
  Users,
  Leaf,
  CircleCheck,
  Clock,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const API_URL = "https://smartfarm-backend-one.vercel.app";

const WARNA_KATEGORI: Record<string, string> = {
  Rendah: "#E9A23B",
  Normal: "#45A879",
  Tinggi: "#176B45",
};

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April",
  "Mei", "Juni", "Juli", "Agustus",
  "September", "Oktober", "November", "Desember",
];

type ModeGrafik = "harian" | "mingguan" | "bulanan";

type DataHarian = {
  id: number;
  tanggal: string;
  panen: number;
  populasi: number;
  pakan: number;
  hargaPakan: number;
  hargaJual: number;
  catatan?: string;
};

type HasilEvaluasi = {
  id: number;
  data_harian_id?: number | null;
  tanggal: string;
  panen: number;
  harga_pakan: number;
  harga_jual: number;
  skor: number;
  kategori: string;
};

type Pengaturan = {
  nama_peternakan: string;
  populasi_awal: number;
};

type Statistik = {
  produksi: number;
  populasi: number | null;
  biayaPakan: number;
  penjualan: number;
};

function angka(value: unknown): number {
  const hasil = Number(value);
  return Number.isFinite(hasil) ? hasil : 0;
}

function formatAngka(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(value);
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function tanggalKey(tanggal: string): string {
  return String(tanggal).slice(0, 10);
}

function formatTanggal(tanggal: string): string {
  const bagian = tanggalKey(tanggal).split("-");
  if (bagian.length !== 3) return tanggal;

  const [tahun, bulan, hari] = bagian;
  const nomorBulan = Number(bulan);

  if (!tahun || !hari || nomorBulan < 1 || nomorBulan > 12) {
    return tanggal;
  }

  return `${hari} ${NAMA_BULAN[nomorBulan - 1].slice(0, 3)} ${tahun}`;
}

function StatCard({
  title,
  value,
  unit,
  icon: Icon,
  description,
}: {
  title: string;
  value: string;
  unit: string;
  icon: ElementType;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <div className="rounded-xl bg-green-50 p-3 text-green-700">
          <Icon size={21} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline gap-1">
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
        <span className="text-sm text-gray-400">{unit}</span>
      </div>

      <p className="mt-3 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function Dashboard() {
  const [dataHarian, setDataHarian] = useState<DataHarian[]>([]);
  const [hasilEvaluasi, setHasilEvaluasi] = useState<HasilEvaluasi[]>([]);
  const [pengaturan, setPengaturan] = useState<Pengaturan | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Periode bulan berjalan untuk kategori dan evaluasi terbaru
  const [periodeSekarang, setPeriodeSekarang] = useState<{
    bulan: string;
    tahun: string;
    nama: string;
  } | null>(null);

  // Filter Ringkasan Peternakan
  const [bulanRingkasan, setBulanRingkasan] = useState("");

  // Filter Grafik Fuzzy
  const [modeGrafik, setModeGrafik] = useState<ModeGrafik>("harian");
  const [bulanGrafik, setBulanGrafik] = useState("");
  const [tahunGrafik, setTahunGrafik] = useState("");

  useEffect(() => {
    const sekarang = new Date();

    const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
    const tahun = String(sekarang.getFullYear());
    const periode = `${tahun}-${bulan}`;

    setPeriodeSekarang({
      bulan,
      tahun,
      nama: `${NAMA_BULAN[sekarang.getMonth()]} ${tahun}`,
    });

    setBulanRingkasan(periode);
    setBulanGrafik(periode);
    setTahunGrafik(tahun);
  }, []);

  useEffect(() => {
    let aktif = true;

    async function ambilDataDashboard() {
      try {
        setLoading(true);
        setError("");

        const [resHarian, resEvaluasi, resPengaturan] =
          await Promise.all([
            fetch(`${API_URL}/data-harian`, { cache: "no-store" }),
            fetch(`${API_URL}/hasil-evaluasi`, { cache: "no-store" }),
            fetch(`${API_URL}/pengaturan`, { cache: "no-store" }),
          ]);

        if (!resHarian.ok || !resEvaluasi.ok || !resPengaturan.ok) {
          throw new Error("Gagal mengambil data Dashboard dari server.");
        }

        const [jsonHarian, jsonEvaluasi, jsonPengaturan] =
          await Promise.all([
            resHarian.json(),
            resEvaluasi.json(),
            resPengaturan.json(),
          ]);

        if (!aktif) return;

        setDataHarian(
          Array.isArray(jsonHarian.data) ? jsonHarian.data : []
        );

        setHasilEvaluasi(
          Array.isArray(jsonEvaluasi.data) ? jsonEvaluasi.data : []
        );

        setPengaturan(jsonPengaturan.data ?? null);
      } catch (err) {
        if (!aktif) return;

        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengambil data."
        );
      } finally {
        if (aktif) setLoading(false);
      }
    }

    ambilDataDashboard();

    return () => {
      aktif = false;
    };
  }, []);

  // Filter data berdasarkan periode YYYY-MM
  function dataPadaPeriode<T extends { tanggal: string }>(
    data: T[],
    periode: string
  ) {
    if (!periode) return [];

    return data.filter((item) =>
      tanggalKey(item.tanggal).startsWith(`${periode}-`)
    );
  }

  // Data untuk Ringkasan Peternakan
  const harianPeriodeRingkasan = dataPadaPeriode(
    dataHarian,
    bulanRingkasan
  );

  // Data bulan berjalan untuk bagian lainnya
  const evaluasiBulanIni = periodeSekarang
    ? dataPadaPeriode(
        hasilEvaluasi,
        `${periodeSekarang.tahun}-${periodeSekarang.bulan}`
      )
    : [];

  const namaBulanRingkasan = bulanRingkasan
    ? (() => {
        const [tahun, bulan] = bulanRingkasan.split("-");
        const nomorBulan = Number(bulan);

        if (!tahun || nomorBulan < 1 || nomorBulan > 12) {
          return "Pilih periode";
        }

        return `${NAMA_BULAN[nomorBulan - 1]} ${tahun}`;
      })()
    : "Pilih periode";

  // ==========================================
  // STATISTIK RINGKASAN PETERNAKAN
  // ==========================================

  // Ambil data harian terakhir pada bulan yang dipilih
  const dataPopulasiTerbaru = [...harianPeriodeRingkasan]
    .sort((a, b) =>
      tanggalKey(b.tanggal).localeCompare(tanggalKey(a.tanggal))
    )[0];

  // Populasi mengikuti data harian pada periode terpilih
  const populasiPeriode =
    dataPopulasiTerbaru &&
    dataPopulasiTerbaru.populasi !== null &&
    dataPopulasiTerbaru.populasi !== undefined
      ? angka(dataPopulasiTerbaru.populasi)
      : null;

  const statistik: Statistik = {
    produksi: harianPeriodeRingkasan.reduce(
      (total, item) => total + angka(item.panen),
      0
    ),

    populasi: populasiPeriode,

    biayaPakan: harianPeriodeRingkasan.reduce(
      (total, item) =>
        total + angka(item.pakan) * angka(item.hargaPakan),
      0
    ),

    penjualan: harianPeriodeRingkasan.reduce(
      (total, item) =>
        total + angka(item.panen) * angka(item.hargaJual),
      0
    ),
  };

  // ==========================================
  // GRAFIK PERKEMBANGAN SKOR FUZZY
  // ==========================================

  const evaluasiUntukGrafik = hasilEvaluasi.filter((item) => {
    const tanggal = tanggalKey(item.tanggal);
    const bagian = tanggal.split("-");

    if (bagian.length !== 3) return false;

    const tahun = bagian[0];

    if (modeGrafik === "bulanan") {
      return tahun === tahunGrafik;
    }

    return bulanGrafik !== "" && tanggal.startsWith(`${bulanGrafik}-`);
  });

  let trendData: {
    label: string;
    score: number;
    jumlah: number;
  }[] = [];

  if (modeGrafik === "harian") {
    const kelompok: Record<string, number[]> = {};

    evaluasiUntukGrafik.forEach((item) => {
      const tanggal = tanggalKey(item.tanggal);

      if (!kelompok[tanggal]) kelompok[tanggal] = [];

      kelompok[tanggal].push(angka(item.skor));
    });

    trendData = Object.entries(kelompok)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([tanggal, skor]) => ({
        label: tanggal.slice(8, 10),
        score:
          skor.reduce((total, nilai) => total + nilai, 0) /
          skor.length,
        jumlah: skor.length,
      }));
  }

  if (modeGrafik === "mingguan") {
    const kelompok: Record<string, number[]> = {};

    evaluasiUntukGrafik.forEach((item) => {
      const tanggal = Number(tanggalKey(item.tanggal).slice(8, 10));
      const minggu = Math.ceil(tanggal / 7);
      const label = `Minggu ${minggu}`;

      if (!kelompok[label]) kelompok[label] = [];

      kelompok[label].push(angka(item.skor));
    });

    trendData = Object.entries(kelompok)
      .sort((a, b) => {
        const angkaA = Number(a[0].replace("Minggu ", ""));
        const angkaB = Number(b[0].replace("Minggu ", ""));
        return angkaA - angkaB;
      })
      .map(([label, skor]) => ({
        label,
        score:
          skor.reduce((total, nilai) => total + nilai, 0) /
          skor.length,
        jumlah: skor.length,
      }));
  }

  if (modeGrafik === "bulanan") {
    const kelompok: Record<string, number[]> = {};

    evaluasiUntukGrafik.forEach((item) => {
      const bulan = Number(tanggalKey(item.tanggal).slice(5, 7));
      const label = NAMA_BULAN[bulan - 1];

      if (!kelompok[label]) kelompok[label] = [];

      kelompok[label].push(angka(item.skor));
    });

    trendData = NAMA_BULAN
      .filter((nama) => kelompok[nama])
      .map((label) => ({
        label,
        score:
          kelompok[label].reduce((total, nilai) => total + nilai, 0) /
          kelompok[label].length,
        jumlah: kelompok[label].length,
      }));
  }

  const periodeGrafik =
    modeGrafik === "bulanan"
      ? `Tahun ${tahunGrafik}`
      : bulanGrafik
        ? `${NAMA_BULAN[Number(bulanGrafik.slice(5, 7)) - 1]} ${bulanGrafik.slice(0, 4)}`
        : "Pilih periode";

  // Distribusi kategori evaluasi bulan berjalan
  const jumlahKategori = {
    Rendah: 0,
    Normal: 0,
    Tinggi: 0,
  };

  evaluasiBulanIni.forEach((item) => {
    const kategori = item.kategori.toLowerCase();

    if (kategori === "rendah") jumlahKategori.Rendah++;
    if (kategori === "normal") jumlahKategori.Normal++;
    if (kategori === "tinggi") jumlahKategori.Tinggi++;
  });

  const totalEvaluasi = evaluasiBulanIni.length;

  const categoryData = [
    { name: "Rendah", value: jumlahKategori.Rendah },
    { name: "Normal", value: jumlahKategori.Normal },
    { name: "Tinggi", value: jumlahKategori.Tinggi },
  ].map((item) => ({
    ...item,
    color: WARNA_KATEGORI[item.name],
    persentase:
      totalEvaluasi > 0
        ? (item.value / totalEvaluasi) * 100
        : 0,
  }));

  // Lima evaluasi terbaru bulan berjalan
  const recentData = [...evaluasiBulanIni]
    .sort((a, b) =>
      tanggalKey(b.tanggal).localeCompare(tanggalKey(a.tanggal))
    )
    .slice(0, 5);

  return (
    <div className="w-full space-y-6 px-4 pb-10 pt-4 sm:px-6 lg:px-8">

      {/* WELCOME */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#164B35] to-[#267A51] p-6 text-white shadow-lg md:p-8">
        <div className="relative z-[1] max-w-xl">
          <p className="text-sm text-green-100">
            Selamat datang kembali!
          </p>

          <h2 className="mt-2 text-2xl font-bold md:text-3xl">
            {pengaturan?.nama_peternakan || "Kelola Peternakan Lebih Cerdas"}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-green-100">
            Pantau produksi telur, biaya pakan, penjualan, dan hasil evaluasi
            keuntungan melalui sistem Fuzzy Mamdani.
          </p>

          <Link
            href="/data-harian"
            className="mt-5 flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#164B35] shadow transition hover:bg-green-50"
          >
            <Plus size={18} />
            Tambah Data Harian
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full border-[35px] border-white/10" />

        <Leaf className="absolute bottom-5 right-8 h-24 w-24 text-white/10 md:right-20 md:h-36 md:w-36" />
      </section>

      {/* STATISTICS */}
      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-bold text-gray-800">
              Ringkasan Peternakan
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Ikhtisar performa berdasarkan periode yang dipilih
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="periode-ringkasan"
              className="text-xs font-medium text-gray-500"
            >
              Periode:
            </label>

            <input
              id="periode-ringkasan"
              type="month"
              value={bulanRingkasan}
              onChange={(e) => setBulanRingkasan(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 outline-none focus:border-green-500"
            />
          </div>
        </div>

        <p className="mb-3 text-xs font-medium text-green-700">
          Menampilkan data {namaBulanRingkasan}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Produksi Telur"
            value={formatAngka(statistik.produksi)}
            unit="kg"
            icon={Egg}
            description={`Total hasil panen ${namaBulanRingkasan}`}
          />

          <StatCard
            title="Populasi Ayam"
            value={
              statistik.populasi === null
                ? "—"
                : formatAngka(statistik.populasi)
            }
            unit="ekor"
            icon={Users}
            description={
              statistik.populasi === null
                ? "Belum ada data populasi pada periode ini"
                : `Populasi terakhir tercatat pada ${formatTanggal(dataPopulasiTerbaru!.tanggal)}`
            }
          />

          <StatCard
            title="Total Biaya Pakan"
            value={formatRupiah(statistik.biayaPakan)}
            unit=""
            icon={Wheat}
            description={`Total penggunaan pakan ${namaBulanRingkasan}`}
          />

          <StatCard
            title="Total Penjualan"
            value={formatRupiah(statistik.penjualan)}
            unit=""
            icon={Wallet}
            description={`Estimasi nilai penjualan ${namaBulanRingkasan}`}
          />
        </div>
      </section>

      {/* CHARTS */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* TREND FUZZY */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="font-bold text-gray-800">
                Perkembangan Skor Fuzzy
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Grafik perkembangan hasil evaluasi berdasarkan periode pilihan
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={modeGrafik}
                onChange={(e) =>
                  setModeGrafik(e.target.value as ModeGrafik)
                }
                className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 outline-none focus:border-green-500"
              >
                <option value="harian">Harian</option>
                <option value="mingguan">Mingguan</option>
                <option value="bulanan">Bulanan</option>
              </select>

              {modeGrafik === "bulanan" ? (
                <input
                  type="number"
                  value={tahunGrafik}
                  onChange={(e) => setTahunGrafik(e.target.value)}
                  min="2000"
                  max="2100"
                  placeholder="Tahun"
                  className="w-24 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 outline-none focus:border-green-500"
                />
              ) : (
                <input
                  type="month"
                  value={bulanGrafik}
                  onChange={(e) => setBulanGrafik(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 outline-none focus:border-green-500"
                />
              )}
            </div>
          </div>

          <div className="mt-3 text-xs font-medium text-green-700">
            Periode: {periodeGrafik}
          </div>

          <div className="mt-5 h-[260px] w-full">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient
                      id="scoreGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#248052"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor="#248052"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#edf1ed"
                  />

                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#9ca3af", fontSize: 11 }}
                  />

                  <YAxis
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#9ca3af", fontSize: 12 }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      `${formatAngka(Number(value))}`,
                      "Skor Fuzzy",
                    ]}
                  />

                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Skor Fuzzy"
                    stroke="#248052"
                    strokeWidth={3}
                    fill="url(#scoreGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl bg-gray-50 px-4 text-center text-sm text-gray-400">
                Belum ada data evaluasi pada periode yang dipilih.
              </div>
            )}
          </div>

          {trendData.length > 0 && (
            <p className="mt-2 text-xs text-gray-400">
              Menampilkan {trendData.length} periode dari{" "}
              {evaluasiUntukGrafik.length} data evaluasi.
            </p>
          )}
        </div>

        {/* CATEGORY */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-gray-800">
            Kategori Evaluasi
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            Distribusi hasil Fuzzy Mamdani bulan ini
          </p>

          <div className="relative mt-3 h-[210px]">
            {totalEvaluasi > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData.filter((item) => item.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={85}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {categoryData
                        .filter((item) => item.value > 0)
                        .map((item) => (
                          <Cell
                            key={item.name}
                            fill={item.color}
                          />
                        ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-gray-800">
                    {totalEvaluasi}
                  </span>
                  <span className="text-xs text-gray-400">Data</span>
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl bg-gray-50 text-sm text-gray-400">
                Belum ada evaluasi
              </div>
            )}
          </div>

          <div className="space-y-3">
            {categoryData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 text-gray-500">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </div>

                <span className="font-bold text-gray-700">
                  {item.persentase.toFixed(1).replace(".", ",")}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATUS AND QUICK ACTION */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <BrainCircuit className="text-green-700" size={21} />

            <h3 className="font-bold text-gray-800">
              Status Sistem Fuzzy
            </h3>
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-xl bg-green-50 p-4">
            <CircleCheck className="text-green-600" size={25} />

            <div>
              <p className="text-sm font-semibold text-green-800">
                Sistem Siap
              </p>

              <p className="text-xs text-green-600">
                {totalEvaluasi > 0
                  ? `${totalEvaluasi} evaluasi bulan ini`
                  : "Menunggu data untuk diproses"}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Metode</span>
              <span className="font-medium text-gray-700">Mamdani</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Jumlah aturan</span>
              <span className="font-medium text-gray-700">27 aturan</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Defuzzifikasi</span>
              <span className="font-medium text-gray-700">Centroid</span>
            </div>
          </div>
        </div>

        {/* QUICK ACTION */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="font-bold text-gray-800">Akses Cepat</h3>

          <p className="mt-1 text-xs text-gray-400">
            Menu yang sering digunakan
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Input Harian",
                icon: Plus,
                href: "/data-harian",
              },
              {
                label: "Proses Fuzzy",
                icon: BrainCircuit,
                href: "/proses-fuzzy",
              },
              {
                label: "Hasil Evaluasi",
                icon: ChartNoAxesCombined,
                href: "/hasil-evaluasi",
              },
              {
                label: "Unduh Excel",
                icon: FileSpreadsheet,
                href: "/laporan-excel",
              },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex flex-col items-center gap-3 rounded-xl border border-gray-100 p-4 text-center transition hover:border-green-300 hover:bg-green-50"
              >
                <div className="rounded-xl bg-green-50 p-3 text-green-700">
                  <item.icon size={23} />
                </div>

                <span className="text-xs font-semibold text-gray-600">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* RECENT DATA */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between p-5">
          <div>
            <h3 className="font-bold text-gray-800">
              Data Evaluasi Terbaru
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Ringkasan hasil pengolahan data harian
            </p>
          </div>

          <Link
            href="/hasil-evaluasi"
            className="text-xs font-semibold text-green-700 hover:text-green-900"
          >
            Lihat Semua
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Tanggal</th>
                <th className="px-5 py-4 font-semibold">Hasil Panen</th>
                <th className="px-5 py-4 font-semibold">Skor Fuzzy</th>
                <th className="px-5 py-4 font-semibold">Kategori</th>
                <th className="px-5 py-4 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {recentData.length > 0 ? (
                recentData.map((row) => {
                  const kategori = row.kategori;
                  const warna =
                    WARNA_KATEGORI[kategori] || "#9CA3AF";

                  return (
                    <tr key={row.id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-4 font-medium text-gray-700">
                        {formatTanggal(row.tanggal)}
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {formatAngka(angka(row.panen))} kg
                      </td>

                      <td className="px-5 py-4 font-bold text-gray-800">
                        {formatAngka(angka(row.skor))}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {kategori}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className="rounded-full px-3 py-1 text-xs font-semibold"
                          style={{
                            color: warna,
                            backgroundColor: `${warna}18`,
                          }}
                        >
                          {kategori}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-gray-400"
                  >
                    Belum ada hasil evaluasi pada bulan ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 text-xs text-gray-400">
          <span>
            Menampilkan {recentData.length} dari {evaluasiBulanIni.length} evaluasi
          </span>

          <span className="flex items-center gap-1">
            <Clock size={13} />
            Data database
          </span>
        </div>
      </section>

      {/* LOADING AND ERROR */}
      {loading && (
        <p className="text-center text-sm text-gray-400">
          Memuat data Dashboard...
        </p>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error} Pastikan backend berjalan, kemudian muat ulang halaman.
        </div>
      )}

      <footer className="pb-3 text-center text-xs text-gray-400">
        Fuzzy Telur – Smart Farm Analytics © 2026
        <br />
        Sistem Evaluasi Keuntungan Penjualan Telur dengan Metode Fuzzy Mamdani
      </footer>
    </div>
  );
}
