'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Package, ShoppingBag, LogOut, X } from 'lucide-react'
import { signOutAction } from '@/actions/auth'
import { useTransition } from 'react'

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
]

interface Props {
  open?: boolean
  onClose?: () => void
}

export default function AdminSidebar({ open, onClose }: Props) {
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  const sidebarContent = (
    <aside className="flex h-full w-56 flex-col border-r border-[rgba(255,215,0,0.1)] bg-[rgba(20,8,30,0.95)] px-4 py-6">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="font-serif text-lg text-gold-gradient">Ojas CMS</p>
          <p className="text-xs text-[rgba(255,255,255,0.3)]">Admin Panel</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded p-1 text-[rgba(255,255,255,0.4)] hover:text-[#fff8e7] md:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
              pathname.startsWith(href)
                ? 'bg-[rgba(255,215,0,0.12)] text-[#ffd700]'
                : 'text-[rgba(255,255,255,0.5)] hover:bg-[rgba(255,255,255,0.05)] hover:text-[#fff8e7]'
            }`}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <button
        onClick={() => startTransition(() => signOutAction())}
        disabled={isPending}
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[rgba(255,255,255,0.4)] transition hover:text-red-400 disabled:opacity-50"
      >
        <LogOut className="h-4 w-4" />
        {isPending ? 'Signing out…' : 'Sign Out'}
      </button>
    </aside>
  )

  return (
    <>
      {/* Desktop: always visible */}
      <div className="hidden md:block h-full flex-shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile: floating overlay drawer */}
      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
          {/* Drawer */}
          <div className="fixed inset-y-0 left-0 z-50 md:hidden">
            {sidebarContent}
          </div>
        </>
      )}
    </>
  )
}
