import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import test from "node:test";

const run = promisify(execFile);
const identity = {
  ...process.env,
  GIT_AUTHOR_NAME: "Dashboard Test",
  GIT_AUTHOR_EMAIL: "dashboard-test@example.com",
  GIT_COMMITTER_NAME: "Dashboard Test",
  GIT_COMMITTER_EMAIL: "dashboard-test@example.com",
};

async function git(cwd, ...args) {
  return run("git", args, { cwd, env: identity });
}

function commitStep(workflow) {
  const start = workflow.indexOf("      - name: Commit the verified snapshot");
  const scriptStart = workflow.indexOf("        run: |\n", start) + "        run: |\n".length;
  const end = workflow.indexOf("\n      - name:", scriptStart);
  assert.ok(start >= 0 && scriptStart > start && end > scriptStart);
  return workflow.slice(scriptStart, end).split("\n").map((line) => line.replace(/^ {10}/, "")).join("\n");
}

async function setupRace(directory, newerRemoteSnapshot) {
  const remote = path.join(directory, "remote.git");
  const seed = path.join(directory, "seed");
  const runner = path.join(directory, "runner");
  const competitor = path.join(directory, "competitor");
  await mkdir(seed);
  await git(directory, "init", "--bare", remote);
  await git(remote, "symbolic-ref", "HEAD", "refs/heads/main");
  await git(seed, "init", "-b", "main");
  await git(seed, "remote", "add", "origin", remote);
  await mkdir(path.join(seed, "data", "snapshots"), { recursive: true });
  await mkdir(path.join(seed, "reports", "daily"), { recursive: true });
  await mkdir(path.join(seed, "scripts"), { recursive: true });
  await writeFile(path.join(seed, "data", "current-snapshot.json"), JSON.stringify({ report_date: "2026-12-13", as_of: "2026-12-13T01:00:00+08:00" }));
  await writeFile(path.join(seed, "data", "snapshots", ".keep"), "");
  await writeFile(path.join(seed, "reports", "daily", ".keep"), "");
  await writeFile(path.join(seed, "scripts", "validate-snapshot.mjs"), "process.exit(0);\n");
  await writeFile(path.join(seed, "README.md"), "initial\n");
  await git(seed, "add", ".");
  await git(seed, "commit", "-m", "initial");
  await git(seed, "push", "-u", "origin", "main");
  await git(directory, "clone", remote, runner);
  await git(directory, "clone", remote, competitor);

  const candidate = { report_date: "2026-12-14", as_of: "2026-12-14T01:00:00+08:00" };
  await writeFile(path.join(runner, "data", "current-snapshot.json"), JSON.stringify(candidate));
  await writeFile(path.join(runner, "data", "snapshots", "candidate.json"), JSON.stringify(candidate));
  await writeFile(path.join(runner, "reports", "daily", "candidate.md"), "verified report\n");
  if (newerRemoteSnapshot) {
    await writeFile(path.join(competitor, "data", "current-snapshot.json"), JSON.stringify({ report_date: "2026-12-14", as_of: "2026-12-14T02:00:00+08:00" }));
    await git(competitor, "add", "data/current-snapshot.json");
  } else {
    await writeFile(path.join(competitor, "README.md"), "new code\n");
    await git(competitor, "add", "README.md");
  }
  await git(competitor, "commit", "-m", "competing update");
  await git(competitor, "push", "origin", "main");
  return { remote, runner };
}

test("publication retries after a competing code push and preserves the latest branch", async () => {
  const workflow = await readFile(new URL("../.github/workflows/daily-dashboard.yml", import.meta.url), "utf8");
  const script = commitStep(workflow);
  const directory = await mkdtemp(path.join(tmpdir(), "contropy-publish-"));
  try {
    const { remote, runner } = await setupRace(directory, false);
    await run("bash", ["-c", `npm() { :; }\n${script}`], { cwd: runner, env: { ...identity, REPORT_DATE: "2026-12-14", REVISION_ID: "daily", RUNNER_TEMP: directory } });
    const snapshot = JSON.parse((await git(directory, "--git-dir", remote, "show", "main:data/current-snapshot.json")).stdout);
    assert.equal(snapshot.report_date, "2026-12-14");
    assert.equal((await git(directory, "--git-dir", remote, "show", "main:README.md")).stdout, "new code\n");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("publication does not overwrite a newer snapshot from another run", async () => {
  const workflow = await readFile(new URL("../.github/workflows/daily-dashboard.yml", import.meta.url), "utf8");
  const script = commitStep(workflow);
  const directory = await mkdtemp(path.join(tmpdir(), "contropy-publish-"));
  try {
    const { remote, runner } = await setupRace(directory, true);
    const result = await run("bash", ["-c", `npm() { :; }\n${script}`], { cwd: runner, env: { ...identity, REPORT_DATE: "2026-12-14", REVISION_ID: "daily", RUNNER_TEMP: directory } });
    assert.match(result.stdout, /newer snapshot is already on main/);
    const snapshot = JSON.parse((await git(directory, "--git-dir", remote, "show", "main:data/current-snapshot.json")).stdout);
    assert.equal(snapshot.as_of, "2026-12-14T02:00:00+08:00");
    const localSnapshot = JSON.parse(await readFile(path.join(runner, "data", "current-snapshot.json"), "utf8"));
    assert.equal(localSnapshot.as_of, snapshot.as_of);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
