export interface CodeCrafterStage {
  stage: number;
  title: string;
  goal: string;
  starterCode: string;
  requiredPatterns: string[];
  hint: string;
}

export interface CodeCrafterTrack {
  id: string;
  name: string;
  language: "TypeScript" | "Python";
  summary: string;
  stages: CodeCrafterStage[];
}

export interface ComposioActionSpec {
  id: string;
  app: "GitHub" | "Slack" | "Linear" | "Notion" | "Gmail";
  action: string;
  description: string;
  samplePayload: Record<string, string>;
}

export interface GitTrickItem {
  id: string;
  category: "Workflow" | "Recovery" | "History" | "Debugging";
  title: string;
  whenToUse: string;
  command: string;
}

export const CODECRAFTER_TRACKS: CodeCrafterTrack[] = [
  {
    id: "git",
    name: "Build your own Git",
    language: "Python",
    summary: "Initialize .git directories, hash blobs with SHA-1 + zlib, and inspect commit trees.",
    stages: [
      {
        stage: 1,
        title: "Initialize .git directory",
        goal: "Create .git/objects, .git/refs, and write HEAD pointing to refs/heads/main.",
        starterCode: `import os\n\ndef init_repo(root="."):\n    os.makedirs(os.path.join(root, ".git", "objects"), exist_ok=True)\n    os.makedirs(os.path.join(root, ".git", "refs"), exist_ok=True)\n    with open(os.path.join(root, ".git", "HEAD"), "w") as f:\n        f.write("ref: refs/heads/main\\n")\n    print("Initialized git directory")`,
        requiredPatterns: [".git", "objects", "HEAD", "refs/heads/main"],
        hint: "Ensure HEAD contains 'ref: refs/heads/main\\n' and both objects/ and refs/ directories exist.",
      },
      {
        stage: 2,
        title: "Hash and compress a blob object",
        goal: "Format 'blob <size>\\0<content>', compute SHA-1 hex digest, and zlib-compress.",
        starterCode: `import hashlib, zlib\n\ndef hash_blob(data: bytes) -> tuple[str, bytes]:\n    header = f"blob {len(data)}\\0".encode()\n    store = header + data\n    sha = hashlib.sha1(store).hexdigest()\n    return sha, zlib.compress(store)`,
        requiredPatterns: ["blob", "sha1", "zlib.compress"],
        hint: "Prepend 'blob <byte_length>\\0' before computing SHA-1 and compressing with zlib.",
      },
      {
        stage: 3,
        title: "Read object with cat-file -p",
        goal: "Decompress object bytes from .git/objects/xx/yyyy and strip the null header.",
        starterCode: `import zlib\n\ndef cat_file(compressed: bytes) -> str:\n    raw = zlib.decompress(compressed)\n    _, body = raw.split(b"\\x00", 1)\n    return body.decode("utf-8")`,
        requiredPatterns: ["decompress", "\\x00", "decode"],
        hint: "Split once on the null byte (b'\\x00') to separate header from file body.",
      },
    ],
  },
  {
    id: "http",
    name: "Build your own HTTP Server",
    language: "TypeScript",
    summary: "Parse TCP HTTP/1.1 requests, extract paths, and return status codes & headers.",
    stages: [
      {
        stage: 1,
        title: "Respond with 200 OK",
        goal: "Return a valid HTTP/1.1 status line terminated with CRLF (\\r\\n\\r\\n).",
        starterCode: `export function handleRequest(raw: string): string {\n  const [requestLine] = raw.split("\\r\\n");\n  const [, path = "/"] = requestLine.split(" ");\n  if (path === "/") {\n    return "HTTP/1.1 200 OK\\r\\n\\r\\n";\n  }\n  return "HTTP/1.1 404 Not Found\\r\\n\\r\\n";\n}`,
        requiredPatterns: ["HTTP/1.1 200 OK", "\\r\\n", "404"],
        hint: "HTTP/1.1 lines must end with CRLF (\\r\\n) and headers end with an empty line (\\r\\n\\r\\n).",
      },
      {
        stage: 2,
        title: "Echo path parameter with Content-Length",
        goal: "Handle /echo/<str> and set Content-Type: text/plain and exact byte Content-Length.",
        starterCode: `export function handleEcho(path: string): string {\n  const text = path.replace(/^\\/echo\\//, "");\n  const bytes = Buffer.byteLength(text, "utf8");\n  return \`HTTP/1.1 200 OK\\r\\nContent-Type: text/plain\\r\\nContent-Length: \${bytes}\\r\\n\\r\\n\${text}\`;\n}`,
        requiredPatterns: ["Content-Type", "Content-Length", "/echo/"],
        hint: "Include Content-Type: text/plain and byte-accurate Content-Length before \\r\\n\\r\\n.",
      },
    ],
  },
  {
    id: "redis",
    name: "Build your own Redis",
    language: "TypeScript",
    summary: "Parse RESP arrays, respond to PING/ECHO, and implement SET/GET with PX expiry.",
    stages: [
      {
        stage: 1,
        title: "Reply +PONG to PING",
        goal: "Return RESP simple string +PONG\\r\\n when receiving a PING command.",
        starterCode: `export function handleCommand(cmd: string[]): string {\n  const op = (cmd[0] || "").toUpperCase();\n  if (op === "PING") return "+PONG\\r\\n";\n  if (op === "ECHO") return \`$\${cmd[1].length}\\r\\n\${cmd[1]}\\r\\n\`;\n  return "-ERR unknown command\\r\\n";\n}`,
        requiredPatterns: ["+PONG", "ECHO", "\\r\\n"],
        hint: "RESP simple strings start with '+' and bulk strings start with '$<len>\\r\\n'.",
      },
    ],
  },
  {
    id: "shell",
    name: "Build your own Shell",
    language: "Python",
    summary: "Implement a POSIX REPL loop, PATH binary lookup, builtins, and pipelines.",
    stages: [
      {
        stage: 1,
        title: "Handle exit and echo builtins",
        goal: "Parse command tokens cleanly and handle 'exit 0' and 'echo <args>'.",
        starterCode: `import shlex\n\ndef eval_builtin(line: str) -> str:\n    parts = shlex.split(line)\n    if not parts:\n        return ""\n    if parts[0] == "echo":\n        return " ".join(parts[1:])\n    if parts[0] == "exit":\n        return "EXIT"\n    return f"{parts[0]}: command not found"`,
        requiredPatterns: ["shlex", "echo", "exit"],
        hint: "Use shlex.split so single and double quotes are parsed like a real shell.",
      },
    ],
  },
];

export const COMPOSIO_ACTIONS: ComposioActionSpec[] = [
  {
    id: "github-issue",
    app: "GitHub",
    action: "GITHUB_CREATE_AN_ISSUE",
    description: "Open a scoped issue from a failing CodeCrafter stage or test log.",
    samplePayload: {
      owner: "xksh808",
      repo: "codecrafter-git",
      title: "Fix zlib header split in Stage 3",
    },
  },
  {
    id: "github-pr",
    app: "GitHub",
    action: "GITHUB_CREATE_A_PULL_REQUEST",
    description: "Draft a pull request once all stage checks pass.",
    samplePayload: {
      owner: "xksh808",
      repo: "codecrafter-http",
      head: "feat/echo-route",
      base: "main",
    },
  },
  {
    id: "slack-msg",
    app: "Slack",
    action: "SLACK_SENDS_A_MESSAGE_TO_A_SLACK_CHANNEL",
    description: "Post build check summary to an engineering channel.",
    samplePayload: {
      channel: "#builds",
      text: "HTTP Server Stage 2 passed locally.",
    },
  },
  {
    id: "linear-task",
    app: "Linear",
    action: "LINEAR_CREATE_LINEAR_ISSUE",
    description: "Log follow-up refactor tasks from AI Builder review notes.",
    samplePayload: {
      team_id: "ENG",
      title: "Add keep-alive connection loop",
    },
  },
  {
    id: "notion-note",
    app: "Notion",
    action: "NOTION_ADD_PAGE_CONTENT",
    description: "Append architecture notes after completing a challenge track.",
    samplePayload: {
      page_id: "build-log-808",
      content: "Completed RESP parser & bulk string handling.",
    },
  },
  {
    id: "gmail-draft",
    app: "Gmail",
    action: "GMAIL_CREATE_EMAIL_DRAFT",
    description: "Prepare a status digest draft for review before sending.",
    samplePayload: {
      to: "team@example.com",
      subject: "CodeCrafter weekly progress",
    },
  },
];

export const GIT_TRICKS: GitTrickItem[] = [
  {
    id: "trick-empty-trigger",
    category: "Workflow",
    title: "Trigger remote test runner without code edits",
    whenToUse: "Re-run CodeCrafter or CI hooks cleanly when nothing changed locally.",
    command: 'git commit --allow-empty -m "chore: run stage checks" && git push',
  },
  {
    id: "trick-soft-undo",
    category: "Recovery",
    title: "Undo last commit while keeping files staged",
    whenToUse: "You committed too early or forgot to include a test file.",
    command: "git reset --soft HEAD~1",
  },
  {
    id: "trick-reflog",
    category: "Recovery",
    title: "Recover a dropped commit or deleted branch",
    whenToUse: "Find the previous HEAD SHA after an accidental reset or rebase.",
    command: "git reflog -n 15 && git switch -c rescue <SHA>",
  },
  {
    id: "trick-worktree",
    category: "Workflow",
    title: "Test two stages side-by-side without stashing",
    whenToUse: "Keep Stage 1 running while building Stage 2 in a sibling folder.",
    command: "git worktree add ../stage-2-worktree -b feat/stage-2",
  },
  {
    id: "trick-add-patch",
    category: "History",
    title: "Stage only specific hunks in a file",
    whenToUse: "Separate debug print statements from the real fix before committing.",
    command: "git add -p",
  },
  {
    id: "trick-fixup",
    category: "History",
    title: "Fold a quick fix into an earlier commit automatically",
    whenToUse: "Keep PR history spotless without manual interactive rebase editing.",
    command: "git commit --fixup <SHA> && git rebase -i --autosquash main",
  },
  {
    id: "trick-bisect",
    category: "Debugging",
    title: "Auto-find the exact commit that broke tests",
    whenToUse: "Binary search commit history automatically with your test script.",
    command: "git bisect start && git bisect bad HEAD && git bisect good <SHA> && git bisect run npm test",
  },
  {
    id: "trick-unstage",
    category: "Recovery",
    title: "Unstage a file safely with modern Git",
    whenToUse: "Pull a file out of staging without losing working tree edits.",
    command: "git restore --staged <file>",
  },
];

export interface StageCheckResult {
  passed: boolean;
  matchedCount: number;
  totalChecks: number;
  missing: string[];
  message: string;
}

export function evaluateStageCode(
  stage: CodeCrafterStage,
  code: string
): StageCheckResult {
  const trimmed = code.trim();
  if (trimmed.length < 10) {
    return {
      passed: false,
      matchedCount: 0,
      totalChecks: stage.requiredPatterns.length,
      missing: stage.requiredPatterns,
      message: "Code editor is too short. Write or paste your stage implementation first.",
    };
  }

  const missing = stage.requiredPatterns.filter(
    (pat) => !trimmed.toLowerCase().includes(pat.toLowerCase())
  );
  const matchedCount = stage.requiredPatterns.length - missing.length;
  const passed = missing.length === 0;

  return {
    passed,
    matchedCount,
    totalChecks: stage.requiredPatterns.length,
    missing,
    message: passed
      ? `Stage ${stage.stage} passed all ${stage.requiredPatterns.length} checks.`
      : `Stage ${stage.stage}: ${matchedCount}/${stage.requiredPatterns.length} checks matched. Missing: ${missing.join(", ")}`,
  };
}

export function buildComposioSnippet(
  lang: "python" | "typescript",
  selectedActions: string[]
): string {
  const actions = selectedActions.length > 0 ? selectedActions : ["GITHUB_CREATE_AN_ISSUE"];
  if (lang === "python") {
    const list = actions.map((a) => `Action.${a}`).join(", ");
    return `from composio_openai import ComposioToolSet, Action
from openai import OpenAI

toolset = ComposioToolSet()
tools = toolset.get_tools(actions=[${list}])

client = OpenAI()
resp = client.chat.completions.create(
    model="gpt-4o-mini",
    tools=tools,
    messages=[{"role": "user", "content": "Run selected CodeCrafter workflow step"}],
)
result = toolset.handle_tool_calls(resp)`;
  }

  const list = actions.map((a) => `"${a}"`).join(", ");
  return `import { OpenAIToolSet } from "composio-core";
import OpenAI from "openai";

const toolset = new OpenAIToolSet();
const tools = await toolset.getTools({ actions: [${list}] });

const openai = new OpenAI();
const resp = await openai.chat.completions.create({
  model: "gpt-4o-mini",
  tools,
  messages: [{ role: "user", content: "Run selected CodeCrafter workflow step" }],
});
const result = await toolset.handleToolCall(resp);`;
}

export function filterGitTricks(
  tricks: GitTrickItem[],
  query: string,
  category: GitTrickItem["category"] | "All"
): GitTrickItem[] {
  const q = query.trim().toLowerCase();
  return tricks.filter((item) => {
    if (category !== "All" && item.category !== category) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.whenToUse.toLowerCase().includes(q) ||
      item.command.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });
}
