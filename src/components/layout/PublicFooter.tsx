import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-white/60 py-12 transition-colors duration-500 dark:border-slate-800 dark:bg-[#0b131e]/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
        <div>
          <Link
            href="/"
            className="text-lg font-extrabold tracking-tight text-[#002654] dark:text-white"
          >
            HealthDastaan
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-[#737781] dark:text-[#94A3B8]">
            A trusted workspace for the people and organizations delivering connected
            care.
          </p>
        </div>
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#00A896] uppercase">
            Explore
          </p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[#434750] dark:text-[#CBD5E1]">
            <Link href="/" className="transition-colors hover:text-[#00A896]">
              Home
            </Link>
            <Link href="/about" className="transition-colors hover:text-[#00A896]">
              About
            </Link>
            <Link href="/services" className="transition-colors hover:text-[#00A896]">
              For care teams
            </Link>
            <Link href="/mobile-app" className="transition-colors hover:text-[#00A896]">
              Mobile app
            </Link>
            <Link href="/contact" className="transition-colors hover:text-[#00A896]">
              Contact
            </Link>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#00A896] uppercase">
            Professional access
          </p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[#434750] dark:text-[#CBD5E1]">
            <Link href="/login" className="transition-colors hover:text-[#00A896]">
              Sign in
            </Link>
            <Link href="/signup" className="transition-colors hover:text-[#00A896]">
              Join as a practitioner
            </Link>
            <Link
              href="/organization/register"
              className="transition-colors hover:text-[#00A896]"
            >
              Register a facility
            </Link>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#00A896] uppercase">
            Follow HealthDastaan
          </p>
          <p className="mt-4 text-sm font-semibold text-[#002654] dark:text-white">
            @healthdastaan
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#434750] dark:text-[#CBD5E1]">
            {[
              ["Facebook", "https://www.facebook.com/healthdastaan"],
              ["Instagram", "https://www.instagram.com/healthdastaan"],
              ["Threads", "https://www.threads.net/@healthdastaan"],
              ["TikTok", "https://www.tiktok.com/@healthdastaan"],
              ["LinkedIn", "https://www.linkedin.com/company/healthdastaan"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-[#00A896]"
              >
                {label}
              </a>
            ))}
          </div>
          <a
            href="https://healthdastaan.com"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block text-sm font-semibold text-[#006b5f] transition-colors hover:text-[#00A896] dark:text-[#0ED2B0]"
          >
            healthdastaan.com
          </a>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-2 border-t border-slate-200/80 px-4 pt-5 text-xs text-[#737781] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 dark:border-slate-800 dark:text-[#94A3B8]">
        <span>© 2026 HealthDastaan. Built for safer connected care.</span>
        <div className="flex items-center gap-4">
          <Link href="/status" className="transition-colors hover:text-[#00A896]">
            System Status
          </Link>
          <span>•</span>
          <span>Professional access only</span>
        </div>
      </div>
    </footer>
  );
}
