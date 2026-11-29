// PreToolUse guard: blocks secrets access and dangerous commands before they run.
// Input: the tool call as JSON on stdin. Exit 2 = block (the reason on stderr goes back to Claude).
// This is one layer; the real locks are GitHub branch protection and database permissions.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SECRET_FILE = /(^|[\\/])\.env(\.[\w.-]+)?$/i;
const SECRET_DIR = /(^|[\\/])secrets[\\/]/i;

function readInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return null;
  }
}

function isSecretPath(path) {
  if (!path) return false;
  if (/\.env\.example$/i.test(path)) return false;
  return SECRET_FILE.test(path) || SECRET_DIR.test(path);
}

function mentionsSecrets(command) {
  const envTokens = command.match(/\.env[\w.-]*/gi) ?? [];
  if (envTokens.some((t) => t.toLowerCase() !== ".env.example")) return true;
  return /(^|[\s'"\\/])secrets[\\/]/i.test(command);
}

function currentBranch() {
  try {
    return execSync("git rev-parse --abbrev-ref HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

// Each `git push ...` part of a command, cut at && || ; | or a new line,
// so words in other parts (like `gh pr create --base main`) are not counted.
function gitPushParts(command) {
  return command
    .split(/&&|\|\||[;|\n]/)
    .map((part) => part.trim())
    .filter((part) => /\bgit\s+push\b/i.test(part));
}

// A push target is main if an argument is `main` / `master`,
// or a refspec that ends in it (`HEAD:main`, `x:refs/heads/main`).
function pushesToMain(pushPart) {
  const args = pushPart.split(/\s+/).slice(2);
  return args.some((arg) => /^(\S*:)?(refs\/heads\/)?(main|master)$/i.test(arg.replace(/^\+/, "")));
}

function checkCommand(command) {
  if (mentionsSecrets(command)) return "it touches .env or secrets files";

  for (const push of gitPushParts(command)) {
    if (/\s(--force|-f|--force-with-lease)\b/i.test(push) || /\s\+\S/.test(push)) return "force-push is not allowed";
    if (pushesToMain(push)) return "pushing directly to main is not allowed; open a PR";
    if (currentBranch() === "main") return "you are on main; create a branch and open a PR";
  }
  if (/\bgit\s+reset\s+--hard\b/i.test(command)) return "git reset --hard can destroy work";
  if (/\bgit\s+clean\s+-\w*f/i.test(command)) return "git clean -f deletes untracked files";

  if (/\brm\s+(-\w*r\w*f|-\w*f\w*r|-r\s+-f|-f\s+-r)\b/i.test(command)) return "rm -rf is not allowed";
  if (/\bRemove-Item\b.*-Recurse/i.test(command) && /-Force\b/i.test(command)) return "Remove-Item -Recurse -Force is not allowed";

  const runsSql = /\bpsql\b|\b(docker|kubectl)\b.*\bexec\b/i.test(command);
  if (runsSql) {
    if (/\b(DROP\s+(TABLE|DATABASE|SCHEMA)|TRUNCATE)\b/i.test(command)) return "destructive SQL (DROP / TRUNCATE); schema changes go through Flyway migrations";
    if (/\bDELETE\s+FROM\b(?![^;]*\bWHERE\b)/i.test(command)) return "DELETE without WHERE";
  }

  if (/\b(kubectl|helm)\b.*\bprod/i.test(command)) return "prod is changed only through CI with approval";
  if (/\bterraform\s+destroy\b/i.test(command)) return "terraform destroy must be run by hand";

  return null;
}

const input = readInput();
if (!input) process.exit(0);

const tool = input.tool_name ?? "";
const args = input.tool_input ?? {};
let reason = null;

if (["Read", "Edit", "Write", "MultiEdit", "NotebookEdit"].includes(tool)) {
  if (isSecretPath(args.file_path ?? args.notebook_path)) reason = "it is a secrets file";
} else if (tool === "Bash" || tool === "PowerShell") {
  reason = checkCommand(args.command ?? "");
}

if (reason) {
  console.error(`Blocked by .claude/hooks/guard.mjs: ${reason}. If it is really needed, ask the user to run it themselves.`);
  process.exit(2);
}
process.exit(0);
