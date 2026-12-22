export function config(raw: string) {
  const error = new Error('Invalid or missing WONGPAI_ACCESS contract')
  let value
  try {
    value = JSON.parse(raw)
  } catch {
    throw error
  }
  if (
    value?.version !== 1 ||
    value.algorithm !== 'SHA-256' ||
    value.encoding !== 'UTF-8' ||
    value.unlockKey !== 'wongpai.access.v1' ||
    typeof value.hex !== 'string' ||
    !/^[a-f0-9]{64}$/.test(value.hex) ||
    Object.keys(value).length !== 5
  )
    throw error
  return {
    version: 1,
    algorithm: 'SHA-256',
    encoding: 'UTF-8',
    hex: value.hex as string,
    unlockKey: 'wongpai.access.v1',
  }
}
