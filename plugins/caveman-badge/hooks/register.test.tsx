import { expect, test } from 'claude-code/testing'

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

const CASES = [
  { flag: 'caveman\n', label: 'caveman' },
  { flag: 'ultracave', label: 'ultracave' },
  { flag: 'off', label: null },
] as const

test('terminal draws no badge', async ($, on) => {
  on('env.get', () => ({ value: 'C:/home' }))
  on('session.id', () => ({ value: 'abc' }))
  on('fs.read', () => ({ value: 'caveman' }))
  on('clock.every', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })

  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine')
  await ui.unmount()
})

for (const { flag, label } of CASES) {
  test(`flag ${flag.trim()} draws ${label ?? 'no badge'}`, async ($, on) => {
    on('env.get', () => ({ value: 'C:/home' }))
    on('session.id', () => ({ value: 'abc' }))
    on('fs.read', () => ({ value: flag }))
    on('clock.every', () => ({ value: undefined }))
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    on('ui.render', ($, e) => {
      const { Text } = $.ui.resolve(e)

      return <Text>engine</Text>
    })

    await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

    expect((await ui.find({ type: 'Text' }))?.text).toBe(label ?? 'engine')
    await ui.unmount()
  })
}
