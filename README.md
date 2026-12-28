# claude-mods

Small mods for [Claude Code](https://claude.com/claude-code). A mod is a plugin that changes how Claude Code's own interface looks or behaves.

## Mods

| Mod | What it does | Where it runs |
| --- | --- | --- |
| [caveman-badge](plugins/caveman-badge/) | Shows the current [caveman](https://github.com/JuliusBrussee/caveman) mode beside the message box | Desktop app |

## Install

Each mod's README lists what it needs first. Then add this marketplace and install the mod you want:

```sh
claude plugin marketplace add tfemiani-droid/claude-mods
claude plugin install <mod>@tfemiani-droid
```

In the desktop app, click **+** next to the message box, then **Plugins**, **Add marketplace** (enter `tfemiani-droid/claude-mods`), then **Add plugin**.

Restart Claude Code after installing.

## Before you install

A mod runs code inside Claude Code with your permissions. Read the source of any mod, including these, before you install it.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
