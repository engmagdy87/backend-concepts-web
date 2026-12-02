/**
 * Save a file the app already holds (a Blob) to the user's downloads. A request with an
 * `Authorization` header can't be a plain link, so the app fetches the file itself, then
 * clicks a temporary `<a download>` pointing at an in-memory URL.
 */
export function saveFile(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  // Give the browser a moment to start the download before freeing the memory
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
