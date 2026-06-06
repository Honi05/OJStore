import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Us — Ojas Collection',
  description: 'Learn the story behind Ojas Collection, created in loving memory of Ojasvi.',
}

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="mb-4 text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.7)]">Ojas Collection</p>
        <h1 className="font-serif text-5xl font-light text-[#fff8e7] sm:text-6xl">Our Story</h1>
        <div className="mx-auto mt-8 h-px w-16 bg-gold-gradient" />
        <div className="mt-8 space-y-5 text-sm leading-relaxed text-[rgba(255,248,231,0.72)]">
          <p>
            Ojas Collection, a unit of ARM Agritrade LLP, was created in loving memory of our daughter, Ojasvi.
            Although she is no longer with us, her name, spirit, and memories continue to inspire us every day.
            To keep her memory alive, we created Ojas Collection.
          </p>
          <p>
            Our products are crafted using brass, copper, and other quality materials, combining traditional
            craftsmanship with modern techniques. Every piece reflects creativity, care, and attention to detail.
          </p>
          <p>
            More than a business, Ojas Collection is a tribute to love, remembrance, and the joy of creating
            beautiful things for homes and families.
          </p>
        </div>
      </section>

      {/* Our Mission */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="mb-8 text-center text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">Our Mission</p>
          <div className="mx-auto max-w-2xl rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-8 text-center">
            <p className="font-serif text-2xl font-light leading-relaxed text-[#fff8e7]">
              To bring handcrafted, meaningful pieces into Indian homes — honouring the memory of Ojasvi
              through every creation we make.
            </p>
          </div>
        </div>
      </section>

      {/* Quality & Craftsmanship */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="mb-8 text-center text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">
            Quality &amp; Craftsmanship
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                title: 'Materials',
                body: 'Brass, copper, and quality alloys — selected for durability, beauty, and their resonance with Indian tradition.',
              },
              {
                title: 'Traditional Techniques',
                body: 'Rooted in centuries of Indian artisan craftsmanship, each piece is shaped by skilled hands and time-honoured methods.',
              },
              {
                title: 'Modern Design',
                body: 'Contemporary aesthetics blended with heritage — pieces that feel timeless in any modern Indian home.',
              },
            ].map(({ title, body }) => (
              <div
                key={title}
                className="flex flex-col gap-3 rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-6"
              >
                <span className="text-lg text-[#ffd700]">✦</span>
                <h3 className="font-serif text-xl text-[#fff8e7]">{title}</h3>
                <p className="text-sm leading-relaxed text-[rgba(255,248,231,0.65)]">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Handmade Heritage */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <div className="mx-auto mb-6 h-px w-16 bg-gold-gradient" />
          <p className="mb-4 text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">Handmade Heritage</p>
          <p className="text-sm leading-relaxed text-[rgba(255,248,231,0.65)]">
            Every object made by hand carries a piece of the maker within it. At Ojas Collection, we celebrate
            that connection — the hours of patience, the skill passed down through generations, and the intention
            behind each stroke and mould. When you bring one of our pieces home, you bring with it a story.
          </p>
          <div className="mx-auto mt-6 h-px w-16 bg-gold-gradient" />
        </div>
      </section>

      {/* Why Choose Ojas */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="mb-8 text-center text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">
            Why Choose Ojas Collection
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Handcrafted Quality', desc: 'Every piece made with care and precision' },
              { label: 'Meaningful Story', desc: 'A brand born from love and remembrance' },
              { label: 'Premium Materials', desc: 'Brass, copper, and quality alloys' },
              { label: 'Trusted by Families', desc: 'Gifted across India for every occasion' },
            ].map(({ label, desc }) => (
              <div
                key={label}
                className="flex flex-col gap-2 rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-5"
              >
                <span className="text-[#ffd700]">✓</span>
                <h4 className="font-serif text-lg text-[#fff8e7]">{label}</h4>
                <p className="text-xs leading-relaxed text-[rgba(255,248,231,0.55)]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
