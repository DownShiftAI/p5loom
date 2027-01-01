#!/usr/bin/env node
// One readable page from the reports of .github/workflows/security.yml.
//   node scripts/security-report.mjs <folder with the reports>
// Env: RESULTS, the results of the workflow's jobs as JSON.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2] ?? "reports";
const files = existsSync(dir) ? readdirSync(dir, { recursive: true }).map(String) : [];
const load = (name) => {
  const file = files.find((f) => f.replaceAll("\\", "/").endsWith(`/${name}`));
  try {
    return file ? JSON.parse(readFileSync(join(dir, file), "utf8")) : null;
  } catch {
    return null;
  }
};
const cell = (s) => String(s ?? "").replace(/\s+/g, " ").replace(/[|<>]/g, " ").slice(0, 160);

// A missing report is never shown as a clean one.
const MISSING = "no report: this scan did not finish";
const say = (list) => (list === null ? MISSING : list.length ? `${list.length} to look at` : "nothing found");

function sarif(name) {
  const report = load(name);
  if (!report) return null;
  return report.runs.flatMap((run) => (run.results ?? []).filter((r) => !r.suppressions?.length).map((r) => {
    const at = r.locations?.[0]?.physicalLocation;
    return { what: r.message?.text, where: at ? `${at.artifactLocation?.uri}:${at.region?.startLine ?? 1}` : "", rule: r.ruleId };
  }));
}

function audit() {
  const report = load("npm-audit.json");
  return report?.vulnerabilities ? Object.values(report.vulnerabilities).map((v) => ({ what: `${v.name} (${v.severity})`, where: v.range, rule: "npm audit" })) : null;
}

function zap(name) {
  const report = load(name);
  if (!report) return null;
  return report.site.flatMap((s) => s.alerts.map((a) => ({ what: `${a.name} (${a.riskdesc})`, where: `${a.instances?.[0]?.uri ?? s["@name"]}, ${a.count} in all`, rule: `ZAP ${a.pluginid}`, risk: Number(a.riskcode) })));
}

const leaks = load("gitleaks.json");
const rows = [
  ["SAST", "CodeQL, this project's code", "A01, A03, A10", sarif("javascript.sarif") ?? sarif("javascript-typescript.sarif")],
  ["SAST", "CodeQL, GitHub workflows", "A08", sarif("actions.sarif")],
  ["SAST", "Semgrep, OWASP Top 10 rules", "A01 to A10", sarif("semgrep.sarif")],
  ["SCA", "npm audit, all packages", "A06", audit()],
  ["SCA", "Trivy, the site's image", "A06", sarif("trivy-image.sarif")],
  ["Configuration", "Trivy, Docker and Kubernetes files", "A05", sarif("trivy-config.sarif")],
  ["Secrets", "Gitleaks, every commit", "A02, A07", leaks && leaks.map((l) => ({ what: l.Description, where: `${l.File}:${l.StartLine}`, rule: l.RuleID }))],
  ["DAST", "OWASP ZAP, the running site", "A01, A03, A05", zap("zap-site.json")],
  ["DAST", "OWASP ZAP, the MCP server", "A01, A03, A05", zap("zap-mcp.json")],
];
const jobs = JSON.parse(process.env.RESULTS ?? "{}");
const failed = Object.entries(jobs).filter(([, j]) => j.result !== "success").map(([name]) => name);

const missing = rows.filter(([, , , list]) => list === null).length;
const out = ["# Security report", "", `Commit \`${process.env.GITHUB_SHA ?? "local"}\`, ${new Date().toISOString().slice(0, 10)}.`, ""];
out.push(failed.length || missing ? `**Not passed.** ${failed.length ? `Jobs: ${failed.join(", ")}. ` : ""}${missing ? `Scans with no report: ${missing}.` : ""}` : "**Every scan finished, and nothing was found that stops a release.**", "");
out.push("| Kind | Scan | OWASP Top 10 | Result |", "| --- | --- | --- | --- |");
for (const [kind, scan, owasp, list] of rows) out.push(`| ${kind} | ${scan} | ${owasp} | ${say(list)} |`);
const MOST = 40;
for (const [, scan, , list] of rows) {
  if (!list?.length) continue;
  out.push("", `## ${scan}`, "", "| Finding | Where | Rule |", "| --- | --- | --- |");
  for (const f of [...list].sort((a, b) => (b.risk ?? 0) - (a.risk ?? 0)).slice(0, MOST)) out.push(`| ${cell(f.what)} | ${cell(f.where)} | ${cell(f.rule)} |`);
  if (list.length > MOST) out.push("", `And ${list.length - MOST} more in the attached report.`);
}
out.push("", "The attacks written for this project (fuzzing, token checks, DNS rebinding, oversized input) are in `test/security.test.mjs` and run with the unit tests.");
console.log(out.join("\n"));
