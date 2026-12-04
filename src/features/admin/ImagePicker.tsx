import { ImageOff, ImageUp, X } from 'lucide-react'
import { useId, useRef, useState, type DragEvent } from 'react'
import { fieldErrorClass, labelClass } from '@/components/form'
import { imageSrc } from '@/lib/images'

// The backend's limits (POST /admin/products/{id}/image), checked here first so a wrong file
// is refused at once instead of after uploading 10 MB
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxImageBytes = 2 * 1024 * 1024

/** Why this file can't be used, or null if it's fine */
function checkImage(file: File): string | null {
  if (!allowedTypes.includes(file.type)) return 'Use a JPEG, PNG or WebP image.'
  if (file.size > maxImageBytes)
    return `This photo is ${formatSize(file.size)}. Use one of 2 MB or less.`
  return null
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

type ImagePickerProps = {
  /** The photo the product has now (edit), shown until another one is picked */
  currentUrl: string | null
  /** The picked file, not uploaded yet: it goes up when the form is saved */
  file: File | null
  onFileChange: (file: File | null) => void
  /** A failed upload, from the server */
  uploadError?: string | null
}

/**
 * Choose or drop a photo, see it before saving. Nothing is sent here: the form uploads the
 * file after saving the product (the upload needs the product's id).
 */
export function ImagePicker({ currentUrl, file, onFileChange, uploadError }: ImagePickerProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [checkError, setCheckError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  // A picked file is shown from memory through a blob: URL, made when it's picked (or, on the
  // retry after a failed upload, when the picker opens) and freed when it's replaced
  const [previewUrl, setPreviewUrl] = useState(() => (file ? URL.createObjectURL(file) : null))
  const choose = (next: File | null) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(next ? URL.createObjectURL(next) : null)
    onFileChange(next)
  }

  const pick = (picked: File | undefined) => {
    if (!picked) return
    const problem = checkImage(picked)
    setCheckError(problem)
    if (!problem) choose(picked)
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    pick(event.dataTransfer.files[0])
  }

  const shown = previewUrl ?? imageSrc(currentUrl)
  const error = checkError ?? uploadError ?? null
  const noteId = `${id}-note`

  return (
    <div className="space-y-2">
      <p id={`${id}-label`} className={labelClass}>
        Photo
      </p>
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col gap-4 rounded-lg border-2 border-dashed p-3 sm:flex-row sm:items-center ${dragging ? 'border-primary bg-page' : 'border-line'}`}
      >
        {/* Photos have white backgrounds, so the frame stays white in both themes */}
        <div className="size-32 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
          {shown ? (
            <img
              src={shown}
              alt={file ? 'Preview of the new photo' : 'Current photo'}
              className="size-full object-contain p-1"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-1 text-sm text-muted">
              <ImageOff className="size-6" aria-hidden="true" />
              No photo
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept={allowedTypes.join(',')}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              pick(event.target.files?.[0])
              event.target.value = '' // picking the same file again still counts
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            aria-labelledby={`${id}-label ${id}-button`}
            aria-describedby={noteId}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary px-4 font-semibold text-primary hover:bg-page"
          >
            <ImageUp className="size-4" aria-hidden="true" />
            <span id={`${id}-button`}>{shown ? 'Choose another photo' : 'Choose a photo'}</span>
          </button>

          {file && (
            <p className="flex items-center gap-1 text-sm text-ink">
              <span className="truncate">
                {file.name} · {formatSize(file.size)} · uploads when you save
              </span>
              <button
                type="button"
                onClick={() => {
                  choose(null)
                  setCheckError(null)
                }}
                aria-label={`Don't use ${file.name}`}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-page hover:text-ink"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </p>
          )}

          {error ? (
            <p id={noteId} role="alert" className={fieldErrorClass}>
              {error}
            </p>
          ) : (
            <p id={noteId} className="text-sm text-muted">
              JPEG, PNG or WebP, up to 2 MB. You can also drop it here.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
