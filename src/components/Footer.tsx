import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-[rgba(255,215,0,0.1)] bg-surface py-10">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:grid-cols-3 sm:px-6">
        {/* Brand */}
        <div className="flex flex-col gap-2">
          <p className="font-serif text-xl text-gold-gradient">Ojas Collection</p>
          <p className="text-sm text-[rgba(255,248,231,0.45)]">Sacred Crafts of India</p>
          <p className="mt-2 text-xs text-[rgba(255,248,231,0.3)]">
            © {new Date().getFullYear()} Ojas Collection. All rights reserved.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-3">
          <p className="text-xs tracking-[0.2em] uppercase text-[rgba(255,215,0,0.6)]">Quick Links</p>
          {[
            { label: 'Home', href: '/' },
            { label: 'Shop', href: '/shop' },
            { label: 'About Us', href: '/about' },
            { label: 'Contact Us', href: '/contact' },
          ].map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="text-sm text-[rgba(255,248,231,0.6)] transition hover:text-[#ffd700]"
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Information */}
        <div className="flex flex-col gap-3">
          <p className="text-xs tracking-[0.2em] uppercase text-[rgba(255,215,0,0.6)]">Information</p>
          <Link href="/policies" className="text-sm text-[rgba(255,248,231,0.6)] transition hover:text-[#ffd700]">
            Policies &amp; Terms
          </Link>
          <a
            href="mailto:ojascollection123@gmail.com"
            className="text-sm text-[rgba(255,248,231,0.6)] transition hover:text-[#ffd700] break-all"
          >
            ojascollection123@gmail.com
          </a>
          <a href="tel:+919587025268" className="text-sm text-[rgba(255,248,231,0.6)] transition hover:text-[#ffd700]">
            +91 95870 25268
          </a>
          <a href="tel:+919352302829" className="text-sm text-[rgba(255,248,231,0.6)] transition hover:text-[#ffd700]">
            +91 93523 02829
          </a>
        </div>
      </div>
    </footer>
  )
}
