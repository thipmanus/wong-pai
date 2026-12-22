import { describe, it, expect } from 'vitest'
import { config } from './config'

const valid = {
  algorithm: 'SHA-256',
  version: 1,
  encoding: 'UTF-8',
  hex: 'af'.repeat(32),
  unlockKey: 'wongpai.access.v1',
}
describe('external build configuration', () => {
  it('accepts only the versioned contract', () => {
    expect(config(JSON.stringify(valid))).toEqual(valid)
    for (const bad of [
      null,
      {},
      { version: 2 },
      { algorithm: 'SHA-1' },
      { encoding: 'ascii' },
      { hex: '1234' },
      { hex: 'AF'.repeat(32) },
      { unlockKey: 'other' },
      { password: 'unwanted' },
    ]) {
      expect(() =>
        config(
          JSON.stringify(bad === null || !Object.keys(bad).length ? bad : { ...valid, ...bad }),
        ),
      ).toThrow()
    }
    expect(() => config('bad input')).toThrow('WONGPAI_ACCESS')
  })
})
