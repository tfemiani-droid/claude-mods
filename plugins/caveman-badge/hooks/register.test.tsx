import type { On, RenderSurface } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

const BAND = {
  plugin: 'caveman-badge',
  component: 'BesidePrompt',
  requestId: 'beside-prompt',
  props: {
    maxColumns: 0,
    floatRows: 5,
    floatColumns: 80,
    isWorking: false,
    view: {},
  },
} as const

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const
const SESSION = '/home/u/.claude/.caveman-sessions/abc.mode'
const SHARED = '/home/u/.claude/.caveman-active'

type World = {
  env?: Record<string, string>
  files?: Record<string, string>
  surfaces?: RenderSurface[]
}

// Answers everything the mod asks for. The returned objects are live: change
// `files` or `surfaces` to change what the next tick sees.
const setup = (on: On, world: World = {}) => {
  const env = world.env ?? { HOME: '/home/u' }
  const files = world.files ?? {}
  const surfaces = world.surfaces ?? ['desktop']
  const reads: string[] = []
  const clock = mock.clock(on)

  on('env.get', (_, e) => ({ value: env[e.name] }))
  on('session.id', () => ({ value: 'abc' }))
  on('session.surfaces', () => ({ value: [...surfaces] }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.read', (_, e) => {
    // Windows resolves the path to a drive and backslashes.
    const path = e.path.replaceAll('\\', '/').replace(/^[A-Za-z]:/, '')
    const text = files[path]

    reads.push(path)

    return text === undefined ? { deny: 'ENOENT' } : { value: text }
  })
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  return { clock, files, reads, surfaces }
}

const LABELS = [
  ['caveman\n', 'caveman'],
  ['full', 'caveman'],
  ['ULTRACAVE', 'ultracave'],
  ['wenyan', 'megacave'],
  ['commit', 'caveman:commit'],
  ['off', 'engine'],
  ['unknown', 'engine'],
  // Names every object inherits must not count as modes.
  ['constructor', 'engine'],
] as const

for (const [mode, text] of LABELS) {
  test(`mode ${mode.trim()} draws ${text}`, async ($, on) => {
    setup(on, { files: { [SESSION]: mode } })

    await $.session.start(START)
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

    expect((await ui.find({ type: 'Text' }))?.text).toBe(text)
    await ui.unmount()
  })
}

const LOOKUPS: { name: string; world: World; text: string }[] = [
  {
    name: 'the session file wins over the shared file',
    world: { files: { [SESSION]: 'megacave', [SHARED]: 'caveman' } },
    text: 'megacave',
  },
  {
    name: 'a session that is off ignores the shared file',
    world: { files: { [SESSION]: 'off', [SHARED]: 'caveman' } },
    text: 'engine',
  },
  {
    name: 'the shared file is used when the session has none',
    world: { files: { [SHARED]: 'caveman' } },
    text: 'caveman',
  },
  { name: 'no files draws no badge', world: {}, text: 'engine' },
  {
    name: 'USERPROFILE wins over HOME',
    world: {
      env: { USERPROFILE: '/home/u', HOME: '/other' },
      files: { [SHARED]: 'caveman' },
    },
    text: 'caveman',
  },
  {
    name: 'CLAUDE_CONFIG_DIR replaces the default folder',
    world: {
      env: { HOME: '/home/u', CLAUDE_CONFIG_DIR: '/cfg' },
      files: { '/cfg/.caveman-active': 'ultracave', [SHARED]: 'caveman' },
    },
    text: 'ultracave',
  },
  {
    name: 'an empty CLAUDE_CONFIG_DIR counts as unset',
    world: {
      env: { HOME: '/home/u', CLAUDE_CONFIG_DIR: '' },
      files: { [SHARED]: 'caveman' },
    },
    text: 'caveman',
  },
]

for (const { name, world, text } of LOOKUPS) {
  test(name, async ($, on) => {
    setup(on, world)

    await $.session.start(START)
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

    expect((await ui.find({ type: 'Text' }))?.text).toBe(text)
    await ui.unmount()
  })
}

test('a mode change shows after the next tick', async ($, on) => {
  const { clock, files } = setup(on, { files: { [SESSION]: 'caveman' } })

  await $.session.start(START)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  files[SESSION] = 'ultracave'
  await clock.advance(2000)
  expect((await ui.find({ type: 'Text' }))?.text).toBe('ultracave')

  files[SESSION] = 'off'
  await clock.advance(2000)
  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine')
  await ui.unmount()
})

test('the terminal draws no badge', async ($, on) => {
  setup(on, {
    files: { [SESSION]: 'caveman' },
    surfaces: ['terminal', 'desktop'],
  })

  await $.session.start({ ...START, surface: 'terminal' })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })

  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine')
  await ui.unmount()
})

test('files are read only while the desktop app is attached', async ($, on) => {
  const { clock, reads, surfaces } = setup(on, {
    files: { [SESSION]: 'caveman' },
    surfaces: ['terminal'],
  })

  await $.session.start({ ...START, surface: 'terminal' })
  await clock.advance(6000)
  expect(reads.length).toBe(0)

  surfaces.push('desktop')
  await clock.advance(2000)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.find({ type: 'Text' }))?.text).toBe('caveman')
  await ui.unmount()
})
