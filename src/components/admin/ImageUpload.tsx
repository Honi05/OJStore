'use client'
import Image from 'next/image'
import { useState, useTransition } from 'react'
import { Upload } from 'lucide-react'
import { uploadProductImageAction } from '@/actions/products'

interface Props {
  currentUrl: string
  onUploaded: (url: string) => void
}

export default function ImageUpload({ currentUrl, onUploaded }: Props) {
  const [preview, setPreview] = useState(currentUrl)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setPreview(URL.createObjectURL(file))
    setError('')

    const formData = new FormData()
    formData.set('file', file)

    startTransition(async () => {
      const result = await uploadProductImageAction(formData)
      if (result.error) {
        setError(result.error)
        setPreview(currentUrl)
      } else if (result.url) {
        setPreview(result.url)
        onUploaded(result.url)
      }
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs tracking-wider uppercase text-[rgba(255,215,0,0.6)]">
        Product Image
      </label>
      <div className="relative flex aspect-square w-40 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-[rgba(255,215,0,0.25)] bg-[rgba(255,255,255,0.03)]">
        {preview ? (
          <Image src={preview} alt="Product preview" fill className="object-contain p-2" sizes="160px" unoptimized={preview.startsWith('blob:')} />
        ) : (
          <Upload className="h-8 w-8 text-[rgba(255,215,0,0.3)]" />
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFile}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>
      {isPending && <p className="text-xs text-[rgba(255,255,255,0.4)]">Uploading…</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
