import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact Us — Ojas Collection',
  description: 'Get in touch with Ojas Collection via phone, email, or WhatsApp.',
}

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="mb-4 text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.7)]">
          We&apos;d Love to Hear from You
        </p>
        <h1 className="font-serif text-5xl font-light text-[#fff8e7] sm:text-6xl">Contact Us</h1>
        <div className="mx-auto mt-8 h-px w-16 bg-gold-gradient" />
        <p className="mt-6 text-sm text-[rgba(255,248,231,0.65)]">
          We typically respond within 24–48 hours.
        </p>
      </section>

      {/* Contact Cards */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { icon: '📞', label: 'Phone', value: '+91 95870 25268', href: 'tel:+919587025268' },
              { icon: '📞', label: 'Phone', value: '+91 93523 02829', href: 'tel:+919352302829' },
              {
                icon: '✉',
                label: 'Email',
                value: 'ojascollection123@gmail.com',
                href: 'mailto:ojascollection123@gmail.com',
              },
            ].map(({ icon, label, value, href }) => (
              <a
                key={href}
                href={href}
                className="flex flex-col items-center gap-3 rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-6 text-center transition hover:border-[rgba(255,215,0,0.4)]"
              >
                <span className="text-2xl">{icon}</span>
                <span className="text-xs tracking-[0.2em] uppercase text-[rgba(255,215,0,0.6)]">{label}</span>
                <span className="text-sm text-[#fff8e7] break-all">{value}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* WhatsApp CTA */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16 text-center">
        <p className="mb-3 text-xs tracking-[0.2em] uppercase text-[rgba(255,215,0,0.6)]">
          Quickest way to reach us
        </p>
        <a
          href="https://wa.me/919352302829"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 rounded-full px-8 py-3 text-sm font-semibold tracking-wide text-white transition hover:opacity-90 bg-[#25D366]"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          Chat on WhatsApp
        </a>
      </section>

      {/* Wholesale & Bulk */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-8">
            <h2 className="font-serif text-2xl text-[#fff8e7]">Wholesale &amp; Bulk Orders</h2>
            <div className="mt-4 h-px bg-[rgba(255,215,0,0.1)]" />
            <p className="mt-4 text-sm leading-relaxed text-[rgba(255,248,231,0.65)]">
              We welcome wholesale and bulk order enquiries from retailers, event planners, and corporate gifting
              partners. Reach out via WhatsApp or email with your product requirements, quantities, and delivery
              location — we&apos;ll get back to you with pricing and lead times within 48 hours.
            </p>
            <a
              href="https://wa.me/919352302829"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block rounded border border-[rgba(255,215,0,0.4)] px-6 py-2 text-sm tracking-widest uppercase text-[#ffd700] transition hover:bg-[rgba(255,215,0,0.08)]"
            >
              Enquire on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
