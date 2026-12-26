
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
  Sprout,
  LogOut,
  X,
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
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // PEMERIKSAAN LOGIN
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

  // LOGOUT
  const handleLogout = () => {
    sessionStorage.removeItem("smartfarm_login");
    router.replace("/login");
  };

  const currentTitle =
    pageTitles[pathname] ?? "Smart Farm Analytics";

  // HALAMAN LOGIN
  if (pathname === "/login") {
    return <>{children}</>;
  }

  // PEMERIKSAAN SESI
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
          <div className="overflow-hidden rounded-xl bg-white/15 p-1.5">
            <Image
              src="/logo.jpeg"
              alt="Logo Smart Farm Analytics"
              width={48}
              height={48}
              priority
              className="h-11 w-11 rounded-lg object-cover"
            />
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
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setIsNotificationOpen((prev) => !prev)
                }
                className="rounded-xl border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-50"
                aria-label="Notifikasi"
                aria-expanded={isNotificationOpen}
                title="Notifikasi"
              >
                <Bell size={19} />
              </button>

              {isNotificationOpen && (
                <div className="absolute right-0 top-14 z-50 w-[320px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl sm:w-[360px]">

                  <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                    <div>
                      <h3 className="font-bold text-gray-800">
                        Notifikasi
                      </h3>

                      <p className="text-xs text-gray-400">
                        Informasi aktivitas peternakan
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsNotificationOpen(false)}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
                      aria-label="Tutup notifikasi"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="px-5 py-10 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
                      <Bell size={22} className="text-green-700" />
                    </div>

                    <p className="text-sm font-semibold text-gray-700">
                      Belum ada notifikasi
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-gray-400">
                      Informasi penyimpanan data, proses fuzzy,
                      dan hasil evaluasi akan muncul di sini.
                    </p>
                  </div>

                  <div className="border-t border-gray-100 bg-gray-50 px-5 py-3 text-center">
                    <p className="text-[11px] text-gray-400">
                      Smart Farm Analytics
                    </p>
                  </div>
                </div>
              )}
            </div>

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
