interface Tab {
  id: string
  url: string
}

export async function update(
  scope: string,
  sender: Tab,
  tabs: readonly Tab[],
  complete: boolean,
  activate: () => Promise<void>,
) {
  if (!complete) return 'incomplete'
  // Require a single live app tab. Closing other tabs before cache cleanup
  // prevents an older shell from requesting a chunk that has just been removed.
  const clients = tabs.filter(({ url }) => {
    const page = new URL(url)
    page.hash = ''
    page.search = ''
    return page.href === scope || page.href === scope + 'index.html'
  })
  if (clients.length !== 1 || clients[0].id !== sender.id) return 'busy'
  await activate()
  return 'updating'
}
