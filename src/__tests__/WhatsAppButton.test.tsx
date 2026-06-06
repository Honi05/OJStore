import { render, screen } from '@testing-library/react'
import WhatsAppButton from '@/components/WhatsAppButton'

jest.mock('next/navigation', () => ({ usePathname: () => '/' }))

describe('WhatsAppButton', () => {
  it('renders WhatsApp link', () => {
    render(<WhatsAppButton />)
    const link = screen.getByRole('link', { name: /whatsapp/i })
    expect(link).toHaveAttribute('href', 'https://wa.me/919352302829')
  })
  it('is hidden on /checkout', () => {
    const { container } = render(<WhatsAppButton _pathname="/checkout" />)
    expect(container.firstChild).toBeNull()
  })
})
