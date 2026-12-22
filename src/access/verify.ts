export async function verify(input: string, hex: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return (
    Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('') === hex &&
    input.length > 0
  )
}
