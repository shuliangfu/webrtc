#!/usr/bin/env node
// Node.js 22+ 测试运行器：主进程内执行（无 fork/IPC），避免 logger 输出污染 TAP 通道
import { readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";

process.env.CI = "true";
const testsRoot = resolve("tests");

function collectTestFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const st = statSync(fullPath);
    if (st.isDirectory()) {
      collectTestFiles(fullPath, acc);
    } else if (entry.endsWith(".test.ts") && entry !== "browser-playwright.test.ts") {
      acc.push(fullPath);
    }
  }
  return acc;
}

const files = collectTestFiles(testsRoot).sort();
let failed = 0;
for (const file of files) {
  const result = spawnSync(process.execPath, ["--import", "tsx", "--test-force-exit", file], {
    stdio: "inherit",
    env: { ...process.env, CI: "true" },
  });
  if (result.status !== 0) failed++;
}
if (failed > 0) process.exit(1);
console.log(`\u2713 All ${files.length} test files passed`);
