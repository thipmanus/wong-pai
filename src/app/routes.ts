const game = /^(0[1-9]|10)$/
export function route(hash: string, last: string | null): string {
  const key = !hash
    ? last
    : hash === '#/guide'
      ? 'guide'
      : hash.startsWith('#/game/')
        ? hash.slice(7)
        : null
  return key && (game.test(key) || (key === 'guide' && (!hash || hash === '#/guide'))) ? key : 'hub'
}
export function url(id: string) {
  return game.test(id) ? '#/game/' + id : id === 'guide' ? '#/guide' : '#/'
}
