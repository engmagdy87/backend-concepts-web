import { API_URL } from '@/lib/config'

/** The API sends image paths like "/images/abc.webp"; the files live on the API server. */
export function imageSrc(imageUrl: string | null): string | null {
  if (!imageUrl) return null
  return imageUrl.startsWith('http') ? imageUrl : `${API_URL}${imageUrl}`
}
