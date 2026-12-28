import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const badge = atom({ plugin: 'caveman-badge', key: 'badge' } as const, null)

// Same modes as caveman-statusline.ps1, in lower case. 'off' and unknown modes
// have no entry, so nothing is drawn for them.
const BADGES = new Map([
  ['caveman', 'caveman'],
  ['lite', 'caveman'],
  ['full', 'caveman'],
  ['ultracave', 'ultracave'],
  ['ultra', 'ultracave'],
  ['megacave', 'megacave'],
  ['wenyan', 'megacave'],
  ['wenyan-lite', 'megacave'],
  ['wenyan-full', 'megacave'],
  ['wenyan-ultra', 'megacave'],
  ['commit', 'caveman:commit'],
  ['review', 'caveman:review'],
  ['compress', 'caveman:compress'],
])

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const refresh = async () => {
      // Only the desktop app draws the badge. It can attach after the session
      // starts, so check on every tick rather than once.
      if (!(await $.session.surfaces()).includes('desktop')) {
        return
      }

      const home = (await $.env.get('USERPROFILE')) ?? (await $.env.get('HOME'))
      // An empty value means unset, as it does for caveman.
      const dir = (await $.env.get('CLAUDE_CONFIG_DIR')) || `${home}/.claude`
      const id = await $.session.id()

      // This session's own flag wins. The shared flag is only a fallback.
      const raw = await $.fs
        .read(`${dir}/.caveman-sessions/${id}.mode`)
        .catch(() => $.fs.read(`${dir}/.caveman-active`))
        .catch(() => '')

      const found = BADGES.get(raw.trim().toLowerCase()) ?? null

      if (found !== (await read($, badge))) {
        await update($, badge, () => found)
      }
    }

    await refresh()
    // The caveman hooks rewrite the flag from outside, so poll for changes.
    $.clock.every(2000, refresh)

    return next(e)
  })

  // The band above the prompt is drawn framed by the app. A floating Box in a
  // BesidePrompt cell has no frame or background unless it asks for one.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const label = await read($, badge)

    // Desktop app only: the offsets below are tuned for it, and the terminal
    // already has the caveman status line.
    if (label === null || e.surface !== 'desktop') {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    return (
      // Offsets are in character cells; fractions move it by a few pixels.
      // right pulls it in to line up with the pill under the message box,
      // bottom lifts it.
      <Box position="absolute" anchor="above" right={2.8} bottom={0.3}>
        <Text dimColor>{label}</Text>
      </Box>
    )
  })
}
