
"use client";

import Link from "next/link";

import {
  LayoutDashboard,
  CalendarDays,
  Tags,
  BrainCircuit,
  ChartNoAxesCombined,
  FileSpreadsheet,
  NotebookPen,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Egg,
  Wheat,
  Wallet,
  Users,
  ChevronDown,
  Leaf,
  CircleCheck,
  Clock,
  MoreHorizontal,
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

const menu = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Data Harian", icon: CalendarDays },
  { label: "Data Harga", icon: Tags },
  { label: "Proses Fuzzy", icon: BrainCircuit },
  { label: "Hasil Evaluasi", icon: ChartNoAxesCombined },
  { label: "Catatan", icon: NotebookPen },
  { label: "Laporan Excel", icon: FileSpreadsheet },
];

const trendData = [
  { day: "01", score: 48 },
  { day: "05", score: 56 },
  { day: "10", score: 52 },
  { day: "15", score: 65 },
  { day: "20", score: 61 },
  { day: "25", score: 74 },
  { day: "30", score: 82 },
];

const categoryData = [
  { name: "Kritis / Rawan Rugi", value: 20, color: "#E9A23B" },
  { name: "Impas s.d. Untung Normal", value: 50, color: "#45A879" },
  { name: "Untung Tinggi / Optimal", value: 30, color: "#176B45" },
];

const recentData = [
  { date: "26 Des 2026", harvest: "48,5 kg", score: "78,45", category: "Untung Normal", status: "Normal" },
  { date: "25 Des 2026", harvest: "49,2 kg", score: "82,16", category: "Untung Tinggi", status: "Optimal" },
  { date: "24 Des 2026", harvest: "45,8 kg", score: "36,85", category: "Rawan Rugi", status: "Kritis" },
  { date: "23 Des 2026", harvest: "50,1 kg", score: "68,20", category: "Untung Normal", status: "Normal" },
];

function StatCard({
  title,
  value,
  unit,
  icon: Icon,
  change,
  positive,
}: {
  title: string;
  value: string;
  unit: string;
  icon: React.ElementType;
  change: string;
  positive: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className="rounded-xl bg-green-50 p-3 text-green-700">
          <Icon size={21} />
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-1">
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
        <span className="text-sm text-gray-400">{unit}</span>
      </div>

      <div className="mt-3 flex items-center gap-1 text-xs">
        {positive ? (
          <ArrowUpRight size={15} className="text-green-600" />
        ) : (
          <ArrowDownRight size={15} className="text-red-500" />
        )}

        <span
          className={
            positive
              ? "font-semibold text-green-600"
              : "font-semibold text-red-500"
          }
        >
          {change}
        </span>

        <span className="text-gray-400">dari periode sebelumnya</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-[#F5F8F5] md:flex">

      {/* SIDEBAR */}
      <aside className="flex w-full flex-col bg-[#164B35] text-white md:fixed md:inset-y-0 md:w-[250px]">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
          <div className="rounded-xl bg-white/15 p-2.5">
            <Egg size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide">Fuzzy Telur</h1>
            <p className="text-[10px] tracking-[2px] text-green-200">
              SMART FARM ANALYTICS
            </p>
          </div>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-green-300">
            Menu Utama
          </p>

          <nav className="space-y-1">
            {menu.map((item) => {
              const href =
                item.label === "Dashboard"
                  ? "/"
                  : item.label === "Data Harian"
                  ? "/data-harian"
                  : "#";

              return (
                <Link
                  key={item.label}
                  href={href}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                    item.active
                      ? "bg-white text-[#164B35] shadow-md"
                      : "text-green-100 hover:bg-white/10"
                  }`}
                >
                  <item.icon size={19} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="px-4 pt-8">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-green-300">
            Lainnya
          </p>

          <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-white/10">
            <Settings size={19} />
            Pengaturan
          </button>
        </div>

        <div className="mt-auto hidden p-4 md:block">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
            <Leaf size={23} className="mb-3 text-green-200" />

            <p className="text-sm font-semibold">Smart Farming</p>

            <p className="mt-1 text-xs leading-relaxed text-green-100">
              Kelola peternakan lebih cerdas dengan analisis Fuzzy Mamdani.
            </p>
          </div>

          <p className="mt-5 text-center text-[10px] text-green-300">
            © 2026 Fuzzy Telur
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 md:ml-[250px]">

        {/* HEADER */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white/95 px-5 py-4 backdrop-blur md:px-8">
          <div>
            <p className="text-xs text-gray-400">
              Smart Farm Analytics / Dashboard
            </p>

            <h2 className="mt-1 text-lg font-bold text-gray-800">
              Dashboard
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button className="hidden rounded-xl border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50 sm:block">
              <Search size={19} />
            </button>

            <button className="relative rounded-xl border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="flex items-center gap-2 border-l border-gray-200 pl-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                A
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-700">
                  Administrator
                </p>
                <p className="text-[11px] text-gray-400">
                  Pengelola Peternakan
                </p>
              </div>

              <ChevronDown size={15} className="hidden text-gray-400 sm:block" />
            </div>
          </div>
        </header>

        <div className="space-y-6 p-5 md:p-8">

          {/* WELCOME */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#164B35] to-[#267A51] p-6 text-white shadow-lg md:p-8">
            <div className="relative z-[1] max-w-xl">
              <p className="text-sm text-green-100">
                Selamat datang kembali!
              </p>

              <h2 className="mt-2 text-2xl font-bold md:text-3xl">
                Kelola Peternakan Lebih Cerdas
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
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-800">
                  Ringkasan Peternakan
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Ikhtisar performa periode berjalan
                </p>
              </div>

              <span className="rounded-lg bg-white px-3 py-2 text-xs text-gray-500 shadow-sm">
                Desember 2026
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard title="Total Produksi Telur" value="1.425" unit="kg" icon={Egg} change="8,5%" positive />
              <StatCard title="Populasi Ayam" value="1.000" unit="ekor" icon={Users} change="Data terakhir" positive />
              <StatCard title="Total Biaya Pakan" value="Rp 25,4" unit="juta" icon={Wheat} change="3,2%" positive={false} />
              <StatCard title="Total Penjualan" value="Rp 34,8" unit="juta" icon={Wallet} change="12,4%" positive />
            </div>
          </section>

          {/* CHARTS */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800">
                    Perkembangan Skor Fuzzy
                  </h3>
                  <p className="mt-1 text-xs text-gray-400">
                    Grafik evaluasi harian
                  </p>
                </div>

                <button className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-500">
                  Bulanan <ChevronDown className="ml-1 inline" size={13} />
                </button>
              </div>

              <div className="mt-6 h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#248052" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#248052" stopOpacity={0} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1ed" />

                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#9ca3af", fontSize: 12 }}
                    />

                    <YAxis
                      domain={[0, 100]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#9ca3af", fontSize: 12 }}
                    />

                    <Tooltip />

                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#248052"
                      strokeWidth={3}
                      fill="url(#scoreGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-gray-800">
                Kategori Evaluasi
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Distribusi hasil Fuzzy Mamdani
              </p>

              <div className="relative mt-3 h-[210px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={85}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {categoryData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-gray-800">
                    30
                  </span>
                  <span className="text-xs text-gray-400">Data</span>
                </div>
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
                      {item.value}%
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
                    Menunggu data untuk diproses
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

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
              <h3 className="font-bold text-gray-800">Akses Cepat</h3>
              <p className="mt-1 text-xs text-gray-400">
                Menu yang sering digunakan
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Input Harian", icon: Plus },
                  { label: "Proses Fuzzy", icon: BrainCircuit },
                  { label: "Hasil Evaluasi", icon: ChartNoAxesCombined },
                  { label: "Unduh Excel", icon: FileSpreadsheet },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={
                      item.label === "Input Harian"
                        ? "/data-harian"
                        : "#"
                    }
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
                href="/data-harian"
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
                    <th className="px-5 py-4 font-semibold">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {recentData.map((row) => (
                    <tr key={row.date} className="hover:bg-gray-50/70">
                      <td className="px-5 py-4 font-medium text-gray-700">
                        {row.date}
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {row.harvest}
                      </td>

                      <td className="px-5 py-4 font-bold text-gray-800">
                        {row.score}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {row.category}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            row.status === "Kritis"
                              ? "bg-amber-50 text-amber-700"
                              : row.status === "Optimal"
                              ? "bg-green-100 text-green-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button className="rounded-lg p-2 text-gray-400 hover:bg-gray-100">
                          <MoreHorizontal size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 text-xs text-gray-400">
              <span>Menampilkan 4 data ilustrasi</span>
              <span className="flex items-center gap-1">
                <Clock size={13} /> Data contoh
              </span>
            </div>
          </section>

          <footer className="pb-3 text-center text-xs text-gray-400">
            Fuzzy Telur – Smart Farm Analytics © 2026
            <br />
            Sistem Evaluasi Keuntungan Penjualan Telur dengan Metode Fuzzy Mamdani
          </footer>

        </div>
      </main>
    </div>
  );
}
