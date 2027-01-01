# Security review, 1 January 2027

Done by Claude (an AI assistant) for the maintainer: the code was read, suspected problems were attacked to see which
were real, and every one that was is fixed and has a test. It is not an audit by an independent security company.

Reviewed: the library, the MCP server, the website, the Docker and Kubernetes files and the GitHub workflows.

## Found and fixed

| Level | Problem | OWASP (2021) | Fix |
| --- | --- | --- | --- |
| High | One HTTP request for the address `//` stopped the MCP server. No token was needed. | A05 | The address is no longer parsed in a way that can fail, and a failed request can no longer stop the server |
| High | A 166-byte spec with the number 5e-324 on a log axis used up all memory | A04 | Table numbers have a smallest and a largest size |
| High | The site's base image had 135 known problems, 39 of them high or critical | A06 | The current nginx, in a smaller image with the latest updates, scanned before each release |
| Medium | Many charts on one table made a 94 KB spec into a 20 MB picture, and larger ones were possible | A04 | Every row read counts toward the limit of 200,000 shapes |
| Medium | A batch of 50 messages cost the same as one in the rate limit | A04 | Each message counts |
| Medium | A server running with no token answered requests addressed to another host name (DNS rebinding). The check on `Origin` still stopped ordinary websites. | A01 | Only this computer's own names are accepted |
| Medium | Several broken specs made the validator throw instead of listing the problem. Some chart fields were not checked at all. | A04 | All fields are checked; found by fuzzing |
| Medium | 8 development packages had known high-level problems. None of them is part of the published package. | A06 | Updated: 0 remain |
| Low | The site's policy allowed every library on cdnjs, and p5.js was loaded without a hash | A08 | One exact file, with its hash |
| Low | GitHub actions and base images could change under the same name | A08 | Fixed to exact versions, with weekly update requests |
| Low | `sketchFrameDocument` put its `p5Src` setting into the page unchecked | A03 | Checked |
| Low | Calls to tools that do not exist were not in the audit log | A09 | Logged |
| Low | A control character in a label made the SVG file unreadable | A03 | Replaced |
| Low | A slow request could hold a connection for minutes | A04 | Cut off after 30 seconds |

## Looked at, and left as they are

- **The updater may change a Deployment** (Trivy KSV-0048). That is its job. Its role names one Deployment and nothing else, and CI checks that.
- **Images from ghcr.io and Docker Hub** (KSV-0125), and **user ids below 10000** (KSV-0020, KSV-0021). The ids belong to the images, and no files are shared with the server.
- **No `Cross-Origin-Embedder-Policy`** (ZAP 90004). It protects features this site does not use, and would stop the sketch frames.
- **"Bypassing 403"** (ZAP 40038). The pages under `/docs/` are public; only the list of files in that folder is refused.
- **The cluster's outer container is privileged**, which k3s needs. Someone who broke out of the site's container and then out of the cluster would reach the server. The site's container runs without root, with no capabilities and a read-only disk.
- **`scripts/fetch-fonts.mjs` writes files it downloads** (CodeQL, two notes). The maintainer runs it by hand, and it takes only font files from Google's font server.
- **A sketch can use the processor without limit.** See "What p5loom promises" in [SECURITY.md](../SECURITY.md).

## Scans

CodeQL, Semgrep (OWASP Top 10 rules), npm audit, Trivy, Gitleaks (every commit) and OWASP ZAP (the running site and MCP
server) run before each release and every Monday. Each run has one summary page and the full reports:
[security runs](https://github.com/DownShiftAI/p5loom/actions).

In the first run Gitleaks, Semgrep and npm audit found nothing, and ZAP found nothing at its high level. Fuzzing: 240,000
changed specs with no failure after the fixes.
