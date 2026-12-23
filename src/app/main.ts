import type { RouteModule } from './types'
import { register } from '../pwa/register'
import { start } from './start'
import shell from '../hub/wongpai.css?inline'

declare const __WONGPAI_VERIFIER__: string

const modules = import.meta.glob<RouteModule>([
  '../hub/index.ts',
  '../guide/index.ts',
  '../games/*/index.ts',
])
function load(id: string) {
  const path = id === 'hub' || id === 'guide' ? id : 'games/' + id
  return (modules['../' + path + '/index.ts'] ?? modules['../hub/index.ts'])()
}

const dispose = start(
  document.getElementById('app')!,
  document.getElementById('warning')!,
  __WONGPAI_VERIFIER__,
  load,
  shell,
)
if (import.meta.env.PROD) register()
if (import.meta.hot) import.meta.hot.dispose(dispose)
