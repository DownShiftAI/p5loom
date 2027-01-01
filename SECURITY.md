# Security

## Report a problem

Please do not open a public issue. Use **Security → Report a vulnerability** on
[the GitHub page](https://github.com/DownShiftAI/p5loom/security/advisories/new); only the maintainer sees it. Say what you
sent, what happened, and which version or commit you used. Fixes go into the newest version only.

## What p5loom promises

- **A spec is data.** It is checked before anything is drawn, and no text in it is ever run or read as HTML or SVG markup.
- **A spec is bounded.** At most 512 KB, 5,000 elements and 200,000 shapes, so a small spec cannot ask for endless work.
- **The MCP server** makes no network requests of its own and reads only its own files. Over HTTP it answers only this computer unless you set
  a token, refuses requests from other websites, limits how often each caller may ask, and logs calls without their contents.
- **The online server**, `https://p5loom.dawnshift.co/mcp`, answers anyone. It holds no accounts, tokens or saved data. It counts requests
  by address, without logging the address, and draws at most 10,000 shapes. It runs apart from the website, read-only and not as root.
- **A sketch (code mode) is code.** Its frame keeps it away from the page around it and off the network. It does not stop a
  sketch from using the processor. Run only sketches you trust.

Not promised: the HTTP server has no encryption of its own. On a network, put it behind a proxy that adds HTTPS.

## How it is checked

Every change runs these before it can be released, and they run again every Monday
([runs and reports](https://github.com/DownShiftAI/p5loom/actions/workflows/security.yml)).

| Kind | Tool | What it looks at | OWASP Top 10 (2021) |
| --- | --- | --- | --- |
| SAST | CodeQL, Semgrep | The code and the workflows | A01, A02, A03, A08, A10 |
| SCA | npm audit, Trivy | Packages, the site's image, a list of contents (SBOM) | A06 |
| Configuration | Trivy | Dockerfile, Kubernetes files | A05 |
| Secrets | Gitleaks | Every commit ever made | A02, A07 |
| DAST | OWASP ZAP | The running site and MCP server, under attack | A01, A03, A05 |
| Own attacks | `test/security.test.mjs` | Fuzzing, tokens, DNS rebinding, oversized and odd requests | A01, A03, A04, A05, A07, A08, A09 |

A longer fuzz run: `FUZZ_RUNS=100000 FUZZ_SEED=7 node --test test/security.test.mjs`.

The first full review, with what was found and fixed: [docs/security-review-2027-01.md](docs/security-review-2027-01.md).
