import { it, expect } from 'vitest'
import { route, url } from './routes'

it('accepts only exact published route hashes and known safe last pages', () => {
  expect(route('', 'guide')).toBe('guide')
  expect(route('#/', '01')).toBe('hub')
  expect(route('', null)).toBe('hub')
  expect(route('', '11')).toBe('hub')
  expect(route('#/guide', 'hub')).toBe('guide')
  expect(url('hub')).toBe('#/')
  expect(url('guide')).toBe('#/guide')
  for (const id of ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']) {
    expect(url(id)).toBe('#/game/' + id)
    expect(route('#/game/' + id, 'guide')).toBe(id)
  }
  for (const invalid of [
    '#/game/00',
    '#/game/11',
    '#/game/02?secret',
    '#/game/2',
    '#/01',
    '#//guide',
    '#/hub',
  ]) {
    expect(route(invalid, 'guide')).toBe('hub')
  }
})
