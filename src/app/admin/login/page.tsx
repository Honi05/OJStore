'use client'
import { useState, useTransition } from 'react'
import { signInAction } from '@/actions/auth'

export default function AdminLoginPage() {
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await signInAction(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-[rgba(255,215,0,0.15)] bg-[rgba(255,255,255,0.03)] p-8">
        <p className="mb-1 text-center text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">
          Admin
        </p>
        <h1 className="mb-8 text-center font-serif text-3xl font-light text-[#fff8e7]">
          Sign In
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input type="hidden" name="redirectTo" value="/admin/dashboard" />

          <div>
            <label className="mb-1 block text-xs tracking-wider uppercase text-[rgba(255,215,0,0.6)]">
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full rounded-lg border border-[rgba(255,215,0,0.2)] bg-[rgba(255,255,255,0.04)] px-4 py-2.5 text-sm text-[#fff8e7] placeholder-[rgba(255,255,255,0.25)] outline-none focus:border-[rgba(255,215,0,0.5)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs tracking-wider uppercase text-[rgba(255,215,0,0.6)]">
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-[rgba(255,215,0,0.2)] bg-[rgba(255,255,255,0.04)] px-4 py-2.5 text-sm text-[#fff8e7] placeholder-[rgba(255,255,255,0.25)] outline-none focus:border-[rgba(255,215,0,0.5)]"
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 rounded-lg bg-gold-gradient py-3 text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90 disabled:opacity-60"
          >
            {isPending ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
