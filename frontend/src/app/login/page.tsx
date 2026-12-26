
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (
      email.trim().toLowerCase() === "admin@smartfarm.test" &&
      password === "12345678"
    ) {
      sessionStorage.setItem("smartfarm_login", "true");
      router.replace("/");
    } else {
      setError("Email atau password yang kamu masukkan salah.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F2F7F2] px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">

        {/* BAGIAN KIRI */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#164B35] p-8 text-white md:p-12">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full border-[35px] border-white/5" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="overflow-hidden rounded-xl bg-white/15 p-1.5">
              <Image
                src="/logo.jpeg"
                alt="Logo Smart Farm Analytics"
                width={60}
                height={60}
                priority
                className="h-14 w-14 rounded-lg object-cover"
              />
            </div>

            <div>
              <h1 className="text-xl font-bold">Smart Farm</h1>
              <p className="text-[10px] tracking-[3px] text-green-200">
                ANALYTICS
              </p>
            </div>
          </div>

          <div className="relative z-10 my-14">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[3px] text-green-300">
              Smart Farm Management
            </p>

            <h2 className="text-3xl font-bold leading-tight md:text-4xl">
              Kelola Peternakan Lebih Cerdas.
            </h2>

            <p className="mt-5 max-w-sm text-sm leading-7 text-green-100">
              Pantau produksi, kelola data peternakan, dan lakukan analisis
              menggunakan teknologi Fuzzy Mamdani.
            </p>
          </div>

          <div className="relative z-10 border-t border-white/15 pt-5">
            <p className="text-xs text-green-200">
              Smart Farm Analytics © 2026
            </p>
          </div>
        </div>

        {/* BAGIAN KANAN */}
        <div className="flex flex-col justify-center px-7 py-12 sm:px-12 md:px-14">
          <div className="mb-8">
            <div className="mb-4 inline-flex rounded-xl bg-green-50 p-3 text-green-700">
              <Lock size={25} />
            </div>

            <h2 className="text-2xl font-bold text-gray-800">
              Selamat Datang
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Silakan masuk untuk mengakses dashboard peternakan.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Email
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 transition focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100">
                <Mail size={18} className="text-gray-400" />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Masukkan email"
                  className="w-full bg-transparent py-3.5 text-sm text-gray-800 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 transition focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100">
                <Lock size={18} className="text-gray-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full bg-transparent py-3.5 text-sm text-gray-800 outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-green-700"
                  aria-label="Tampilkan atau sembunyikan password"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#164B35] py-3.5 text-sm font-semibold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#103D2B] active:scale-[0.99]"
            >
              Masuk ke Dashboard
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-gray-400">
            Smart Farm Analytics · Sistem Manajemen Peternakan
          </p>
        </div>
      </div>
    </main>
  );
}
