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

// The command split into parts at && || ; | or a new line. Each part is one command,
// so git words inside other parts or inside text (a PR description) are not counted.
function commandParts(command) {
  return command
    .split(/&&|\|\||[;|\n]/)
    .map((part) => part.trim().replace(/^[({!]\s*/, "").replace(/^(\w+=\S*\s+)+/, ""))
    .filter(Boolean);
}

// `bash -c "..."`, `powershell -Command "..."`, `cmd /c ...`: the inner command, to check it too.
function wrappedCommand(part) {
  const m = part.match(/^(?:(?:bash|sh|zsh|pwsh|powershell)(?:\.exe)?(?:\s+-\w+)*\s+-(?:c|Command)|cmd(?:\.exe)?\s+\/c)\s+(.+)$/is);
  return m ? m[1].replace(/^(["'])([\s\S]*)\1$/, "$2") : null;
}

// For a part that runs git: the subcommand (push, reset...) and its arguments.
// Skips git's own options first, like `git -C <path>` or `git -c key=value`.
function gitCall(part) {
  const tokens = part.split(/\s+/).map((t) => t.replace(/^["'`]+|["'`]+$/g, ""));
  if (!/^git(\.exe)?$/i.test(tokens[0])) return null;
  let i = 1;
  while (i < tokens.length && tokens[i].startsWith("-")) i += /^-[Cc]$/.test(tokens[i]) ? 2 : 1;
  return { sub: (tokens[i] ?? "").toLowerCase(), args: tokens.slice(i + 1) };
}

// A push target is main if an argument is `main` / `master`,
// or a refspec that ends in it (`HEAD:main`, `x:refs/heads/main`).
function pushesToMain(args) {
  return args.some((arg) => /^(\S*:)?(refs\/heads\/)?(main|master)$/i.test(arg.replace(/^\+/, "")));
}

function checkGit({ sub, args }) {
  if (sub === "push") {
    if (args.some((a) => a === "-f" || /^--force/i.test(a) || /^\+\S/.test(a))) return "force-push is not allowed";
    if (pushesToMain(args)) return "pushing directly to main is not allowed; open a PR";
    if (currentBranch() === "main") return "you are on main; create a branch and open a PR";
  }
  if (sub === "reset" && args.includes("--hard")) return "git reset --hard can destroy work";
  if (sub === "clean" && args.some((a) => /^-\w*f/.test(a) || a === "--force")) return "git clean -f deletes untracked files";
  return null;
}

function checkCommand(command) {
  if (mentionsSecrets(command)) return "it touches .env or secrets files";

  for (const part of commandParts(command)) {
    const inner = wrappedCommand(part);
    const reason = inner ? checkCommand(inner) : gitCall(part) && checkGit(gitCall(part));
    if (reason) return reason;
  }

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
