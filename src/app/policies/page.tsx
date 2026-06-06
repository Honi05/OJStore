import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Policies & Terms — Ojas Collection',
  description: 'Shipping, returns, wholesale, privacy policy, and terms & conditions for Ojas Collection.',
}

const sections = [
  {
    id: 'shipping',
    title: 'Shipping Policy',
    content: `We deliver across India. Orders are dispatched within 1 business day of payment confirmation and typically arrive within 2–3 business days depending on your location. You will receive an order confirmation after purchase. For any shipping queries, please contact us via WhatsApp or email.`,
  },
  {
    id: 'returns',
    title: 'Return & Refund Policy',
    content: `We accept returns within 7 days of delivery for items that are damaged or defective. To initiate a return, please contact us on WhatsApp (+91 93523 02829) or email (ojascollection123@gmail.com) with your order details and a photograph of the item. Once verified, refunds are processed within 5–7 business days to the original payment method. Items must be unused and in original packaging.`,
  },
  {
    id: 'wholesale',
    title: 'Wholesale / Bulk Order Policy',
    content: `We offer special pricing for wholesale and bulk orders for retailers, corporate gifting, and event requirements. Please reach out via WhatsApp or email with your product requirements, quantities, and delivery details. Minimum order quantities and custom lead times apply — typically 7–14 business days depending on order size. Pricing is discussed on a case-by-case basis.`,
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    content: `We collect your name, delivery address, phone number, and email address solely for the purpose of processing and delivering your order. This information is not shared with third parties for marketing purposes. Payments are processed securely via Razorpay and we do not store card or banking details. By placing an order you consent to this use of your information.`,
  },
  {
    id: 'terms',
    title: 'Terms & Conditions',
    content: `All products are subject to availability. Prices are listed in Indian Rupees and may change without prior notice. Images are for illustrative purposes — slight variations in colour and finish may occur due to handcrafted nature of our products. By purchasing from Ojas Collection you agree to these terms. Any disputes are subject to Indian law and the jurisdiction of competent Indian courts. Ojas Collection is a unit of ARM Agritrade LLP.`,
  },
]

export default function PoliciesPage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="mb-4 text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.7)]">Legal &amp; Policies</p>
        <h1 className="font-serif text-5xl font-light text-[#fff8e7] sm:text-6xl">Policies &amp; Terms</h1>
        <div className="mx-auto mt-8 h-px w-16 bg-gold-gradient" />
      </section>

      {/* Sections */}
      <div className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        {sections.map(({ id, title, content }) => (
          <section
            key={id}
            id={id}
            className="border-t border-[rgba(255,215,0,0.1)] py-10"
          >
            <h2 className="font-serif text-2xl text-[#fff8e7]">{title}</h2>
            <p className="mt-4 text-sm leading-relaxed text-[rgba(255,248,231,0.7)]">{content}</p>
          </section>
        ))}
      </div>
    </>
  )
}
