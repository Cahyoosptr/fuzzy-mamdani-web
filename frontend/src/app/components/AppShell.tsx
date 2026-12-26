

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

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
  ChevronDown,
  Sprout,
  LogOut,
} from "lucide-react";

const menu = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Data Harian", href: "/data-harian", icon: CalendarDays },
  { label: "Data Harga", href: "/data-harga", icon: Tags },
  { label: "Proses Fuzzy", href: "/proses-fuzzy", icon: BrainCircuit },
  { label: "Hasil Evaluasi", href: "/hasil-evaluasi", icon: ChartNoAxesCombined },
  { label: "Catatan", href: "/catatan", icon: NotebookPen },
  { label: "Laporan Excel", href: "/laporan-excel", icon: FileSpreadsheet },
];

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/data-harian": "Data Harian",
  "/data-harga": "Data Harga",
  "/proses-fuzzy": "Proses Fuzzy",
  "/hasil-evaluasi": "Hasil Evaluasi",
  "/catatan": "Catatan",
  "/laporan-excel": "Laporan Excel",
  "/pengaturan": "Pengaturan",
};

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // =====================================
  // PEMERIKSAAN LOGIN
  // =====================================

  useEffect(() => {
    if (pathname === "/login") {
      setIsCheckingAuth(false);
      return;
    }

    setIsCheckingAuth(true);

    const isLoggedIn =
      sessionStorage.getItem("smartfarm_login") === "true";

    if (!isLoggedIn) {
      router.replace("/login");
      return;
    }

    setIsCheckingAuth(false);
  }, [pathname, router]);

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    sessionStorage.removeItem("smartfarm_login");
    router.replace("/login");
  };

  const currentTitle =
    pageTitles[pathname] ?? "Smart Farm Analytics";

  // Halaman login tidak menggunakan sidebar
  if (pathname === "/login") {
    return <>{children}</>;
  }

  // Tampilan sementara saat pemeriksaan login
  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F8F5]">
        <div className="text-center">
          <Sprout
            size={38}
            className="mx-auto mb-3 animate-pulse text-green-700"
          />
          <p className="text-sm font-medium text-gray-600">
            Memeriksa sesi login...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8F5] md:flex">

      {/* SIDEBAR */}
      <aside className="flex w-full flex-col bg-[#164B35] text-white md:fixed md:inset-y-0 md:w-[250px] md:overflow-y-auto">

        {/* LOGO */}
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
          <div className="rounded-xl bg-white/15 p-2.5">
            <Sprout size={27} className="text-green-200" />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-wide">
              Smart Farm
            </h1>
            <p className="text-[10px] font-semibold tracking-[2px] text-green-200">
              ANALYTICS
            </p>
          </div>
        </div>

        {/* MENU UTAMA */}
        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-green-300">
            Menu Utama
          </p>

          <nav className="space-y-1">
            {menu.map((item) => {
              const Icon = item.icon;

              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    active
                      ? "bg-white text-[#164B35] shadow-md"
                      : "text-green-100 hover:bg-white/10"
                  }`}
                >
                  <Icon size={19} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* PENGATURAN */}
        <div className="px-4 pt-8">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-green-300">
            Lainnya
          </p>

          <Link
            href="/pengaturan"
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
              pathname === "/pengaturan"
                ? "bg-white text-[#164B35] shadow-md"
                : "text-green-100 hover:bg-white/10"
            }`}
          >
            <Settings size={19} />
            <span className="font-medium">Pengaturan</span>
          </Link>
        </div>

        {/* INFORMASI APLIKASI */}
        <div className="mt-auto hidden p-4 md:block">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
            <Sprout size={25} className="mb-3 text-green-200" />

            <p className="text-sm font-semibold">
              Smart Farming
            </p>

            <p className="mt-1 text-xs leading-relaxed text-green-100">
              Kelola peternakan lebih cerdas dengan analisis Fuzzy Mamdani.
            </p>
          </div>

          <p className="mt-5 text-center text-[10px] text-green-300">
            © 2026 Smart Farm Analytics
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 md:ml-[250px]">

        {/* HEADER */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white/95 px-5 py-4 backdrop-blur md:px-8">

          <div>
            <p className="text-xs text-gray-400">
              Smart Farm Analytics / {currentTitle}
            </p>

            <h2 className="mt-1 text-lg font-bold text-gray-800">
              {currentTitle}
            </h2>
          </div>

          <div className="flex items-center gap-3">

            {/* NOTIFIKASI */}
            <button
              type="button"
              className="relative rounded-xl border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50"
              aria-label="Notifikasi"
              title="Notifikasi"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            {/* ADMINISTRATOR */}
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

              <ChevronDown
                size={15}
                className="hidden text-gray-400 sm:block"
              />

              <button
                type="button"
                onClick={handleLogout}
                className="ml-1 flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                title="Keluar dari aplikasi"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </header>

        {/* ISI HALAMAN */}
        {children}

      </main>
    </div>
  );
}

