/** Syntax, structure, and internal import checks that work without npm dependencies. */
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");
let checked = 0;
let issues = [];
function walk(folder) {
  for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
    const absolute = path.join(folder, item.name);
    if (item.isDirectory()) { walk(absolute); continue; }
    const content = fs.readFileSync(absolute, "utf8");
    if (item.name.endsWith(".json")) {
      try { JSON.parse(content); checked++; }
      catch (e) { issues.push(`${absolute}: JSON parse failed: ${e.message}`); }
    }
    if (/\.(tsx?|mjs)$/.test(item.name)) {
      const isTs = /\.tsx?$/.test(item.name);
      const source = ts.createSourceFile(absolute, content, ts.ScriptTarget.Latest, true,
        item.name.endsWith(".tsx") ? ts.ScriptKind.TSX : isTs ? ts.ScriptKind.TS : ts.ScriptKind.JS);
      for (const d of source.parseDiagnostics) issues.push(`${absolute}: ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`);
      checked++;
      if (isTs) {
        for (const stmt of source.statements) {
          if (!ts.isImportDeclaration(stmt) || !ts.isStringLiteral(stmt.moduleSpecifier)) continue;
          const imp = stmt.moduleSpecifier.text;
          if (!imp.startsWith("@/")) continue;
          const target = path.join(root, "src", imp.slice(2));
          if (![target, `${target}.ts`, `${target}.tsx`, `${target}.json`, path.join(target, "index.ts")].some(fs.existsSync)) {
            issues.push(`${absolute}: missing local module: ${imp}`);
          }
        }
      }
    }
  }
}
for (const filename of ["package.json", "tsconfig.json", "components.json"]) {
  JSON.parse(fs.readFileSync(path.join(root, filename), "utf8"));
  checked++;
}
walk(path.join(root, "src"));
console.log(`Scaffold syntax/JSON checks: ${checked} files examined`);
console.log(`Local import resolution: ${issues.length ? "FAIL" : "PASS"}`);
if (issues.length) { console.error(issues.join("\n")); process.exitCode = 1; }
