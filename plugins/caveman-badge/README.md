# caveman-badge

Shows which [caveman](https://github.com/JuliusBrussee/caveman) mode is active in the Claude Code **desktop app**, as dim floating text just above the right side of the message box.

Caveman's own badge is a terminal status line. This mod gives the desktop app an equivalent.

This is an independent project. It is not affiliated with or endorsed by the caveman plugin's authors or by Anthropic.

## Requirements

- The Claude Code desktop app, in a version that supports mods. Tested with Claude Code 2.1.358 on Windows 11.
- If you use the `claude` commands below, a recent command-line version too. It is installed separately from the desktop app, so check it with `claude --version`. Version 2.1.91 is too old: it reports a successful install, but the mod then fails to load there, and `claude plugin test` does not exist. Versions 2.1.356 and 2.1.358 work.
- The [caveman](https://github.com/JuliusBrussee/caveman) plugin, installed and enabled. Caveman's hooks need [Node.js](https://nodejs.org/) on your `PATH`.

## Install

Install caveman first. The badge will not load without it.

```sh
claude plugin marketplace add JuliusBrussee/caveman
claude plugin install caveman@caveman
claude plugin marketplace add tfemiani-droid/claude-mods
claude plugin install caveman-badge@tfemiani-droid
```

In the desktop app, you can instead click **+** next to the message box, then **Plugins**, and add both marketplaces and plugins there.

Restart the app after installing.

## What you see

| Caveman mode | Badge |
| --- | --- |
| Caveman | `caveman` |
| Ultracave | `ultracave` |
| Megacave | `megacave` |
| Commit, review, compress | `caveman:commit`, `caveman:review`, `caveman:compress` |
| Off | nothing |

The badge checks for a mode change every 2 seconds while the desktop app is attached to the session.

## How it works

The caveman plugin records the active mode in small files under your Claude configuration folder (`~/.claude`, or `CLAUDE_CONFIG_DIR` if set):

1. `.caveman-sessions/<session id>.mode` for the current session.
2. `.caveman-active`, used when the session has no file of its own.

The mod reads those files and draws the label. It reads the `CLAUDE_CONFIG_DIR`, `USERPROFILE` and `HOME` environment variables to find them. It writes no files, makes no network requests, and does not hook tool calls or prompts.

The installer may still warn that the plugin's hook "couldn't be checked". You can read everything it does in [hooks/register.tsx](hooks/register.tsx).

## Known limitations

- **Desktop only.** Nothing is drawn in the terminal, where caveman's status line already does this job.
- **Position.** The offsets were tuned by eye on one Windows display. Other window sizes, zoom levels or platforms may need different values. Change `right` and `bottom` in [hooks/register.tsx](hooks/register.tsx).
- **Overlap.** The text floats over the conversation, so it may overlap content near the lower right.
- **macOS and Linux** are untested.
- **It depends on caveman's file layout.** A future caveman release could change it.

## Uninstall

```sh
claude plugin uninstall caveman-badge@tfemiani-droid
```

## Development

From the repository root:

```sh
claude plugin validate plugins/caveman-badge
claude plugin test plugins/caveman-badge
```

## License

[MIT](LICENSE)
