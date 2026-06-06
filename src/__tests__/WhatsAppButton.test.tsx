import { render, screen } from '@testing-library/react'

const mockUsePathname = jest.fn()
jest.mock('next/navigation', () => ({ usePathname: () => mockUsePathname() }))

import WhatsAppButton from '@/components/WhatsAppButton'

describe('WhatsAppButton', () => {
  it('renders WhatsApp link', () => {
    mockUsePathname.mockReturnValue('/')
    render(<WhatsAppButton />)
    const link = screen.getByRole('link', { name: /whatsapp/i })
    expect(link).toHaveAttribute('href', 'https://wa.me/919352302829')
  })
  it('is hidden on /checkout', () => {
    mockUsePathname.mockReturnValue('/checkout')
    const { container } = render(<WhatsAppButton />)
    expect(container.firstChild).toBeNull()
  })
})
