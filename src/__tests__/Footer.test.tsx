import { render, screen } from '@testing-library/react'
import Footer from '@/components/Footer'

describe('Footer', () => {
  it('renders brand name', () => {
    render(<Footer />)
    expect(screen.getByText('Ojas Collection')).toBeInTheDocument()
  })
  it('renders quick links', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: /about/i })).toHaveAttribute('href', '/about')
    expect(screen.getByRole('link', { name: /contact/i })).toHaveAttribute('href', '/contact')
  })
  it('renders policies link', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: /policies/i })).toHaveAttribute('href', '/policies')
  })
})
