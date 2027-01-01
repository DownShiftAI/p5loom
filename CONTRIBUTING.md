# Contributing to p5loom

Questions, bug reports, examples and code are all welcome. You do not need to ask before opening an issue.

## Good first contributions

- **An example spec.** Add a JSON file to `examples/` and an entry in `examples/catalog.json`. No JavaScript needed.
- **A sketch for the gallery.** Add a file to `site/sketches/`. Write the code yourself, and link to the idea's source.
- **Setup steps for an AI app** that the [setup page](https://p5loom.dawnshift.co/docs/mcp.html) does not cover yet.
- **Words.** If a page confused you, that is a bug.

## Set up

Node.js 20 or later. The library has nothing to compile.

```sh
git clone https://github.com/DownShiftAI/p5loom.git
cd p5loom
npm install
npm test
npm run docs && npm run serve    # the site, on http://127.0.0.1:4173
```

The browser tests (`npm run e2e:docs`) need Google Chrome.

## What a change has to keep

- **No runtime dependencies** in the library.
- **A spec is data.** Nothing in it may run as code.
- **Old specs keep drawing the same picture.** Within version 1, additions are fine and changed meanings are not.
- **Every picture has a text description**, and colours pass the contrast tests in both themes.
- **A test** for each fix, that fails without it.

Every pull request runs the tests and security scans. Report security problems [privately](SECURITY.md), not in an issue.

## Releases (maintainers)

1. Set the version in `package.json`, `package-lock.json`, `server.json` (twice) and `.claude-plugin/plugin.json`, and move the changelog's "Unreleased" text under it.
2. Merge to `main`.
3. `git tag v0.2.0 && git push origin v0.2.0`

The tag waits for that commit's tests and scans, then publishes to npm and the MCP registry and makes the GitHub release.
`node scripts/release-check.mjs v0.2.0` says beforehand whether the files are ready.
