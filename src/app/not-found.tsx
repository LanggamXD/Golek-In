import Image from "next/image";
import Link from "next/link";
import { Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-surface border border-outline shadow-sm p-6 sm:p-8 flex flex-col items-center text-center gap-5">
        <Image
          src="/logo.png"
          alt="Logo Golek-In"
          width={48}
          height={48}
          className="object-contain"
          priority
        />

        <div className="w-14 h-14 rounded-2xl bg-primary-soft text-primary flex items-center justify-center">
          <SearchX className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-display text-xs leading-4 font-bold uppercase tracking-wider text-primary">
            404 • Halaman Tidak Ditemukan
          </span>
          <h1 className="font-display text-xl leading-7 tracking-[-0.2px] font-bold text-foreground">
            Laporan atau Halaman Tidak Ada
          </h1>
          <p className="text-sm leading-5 text-on-surface-muted text-pretty">
            Halaman yang kamu cari mungkin sudah dihapus, dipindahkan, atau tautannya keliru.
          </p>
        </div>

        <Link
          href="/"
          className="w-full sm:w-auto sm:min-w-[220px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary font-display text-sm leading-5 font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </div>
  );
}
