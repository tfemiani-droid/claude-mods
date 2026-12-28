# Contributing

Bug reports and pull requests are welcome.

## Reporting a bug

Include your operating system, your Claude Code version, the mod's version, and what you saw. A screenshot helps with layout problems; check that it shows nothing private.

## Making a change

1. Each mod lives in `plugins/<name>/`.
2. Keep a mod small: read only what it needs, and say in its README what it reads and changes.
3. Add or update tests, then run these with a recent `claude` (2.1.356 and 2.1.358 work; 2.1.91 is too old):

   ```sh
   claude plugin validate plugins/<name>
   claude plugin test plugins/<name>
   ```

4. Raise `version` in the mod's `plugin.json` and add an entry to its `CHANGELOG.md`.
