export type Badge = string | null

declare module 'claude-code' {
  interface PluginState {
    'caveman-badge': { badge: Badge }
  }
}
