export interface Context {
  root: HTMLElement
  n: number
  readonly guideN?: number
  readonly ended?: boolean
  saved: unknown
  save(payload: unknown, players?: number): boolean
  end(): boolean
  go(route: string): void
  active(id: string): boolean
  setCount(n: number): boolean
  lock(): void
  signal: AbortSignal
}

export interface Page {
  cover?(): void
  dispose?(): void
}

export interface RouteModule {
  mount(ctx: Context): Page
  legacyKey?: string
  migrate?(raw: string): { payload: unknown; players: number } | null
  valid?(payload: unknown, players: number): boolean
}
