import { parseCommand, findClosestCommand } from "../parser";

// ─── parseCommand ─────────────────────────────────────────────────────────────

describe("parseCommand", () => {
  it("parses a bare command", () => {
    const r = parseCommand("help");
    expect(r.command).toBe("help");
    expect(r.args).toEqual([]);
    expect(r.flags).toEqual({});
    expect(r.raw).toBe("help");
  });

  it("parses command + single arg", () => {
    const r = parseCommand("ls projects");
    expect(r.command).toBe("ls");
    expect(r.args).toEqual(["projects"]);
    expect(r.flags).toEqual({});
  });

  it("parses command + multiple args (ask)", () => {
    const r = parseCommand("ask what is redux");
    expect(r.command).toBe("ask");
    expect(r.args).toEqual(["what", "is", "redux"]);
    expect(r.flags).toEqual({});
  });

  it("parses a boolean long flag", () => {
    const r = parseCommand("skills --level");
    expect(r.command).toBe("skills");
    expect(r.args).toEqual([]);
    expect(r.flags).toEqual({ level: true });
  });

  it("parses a long flag with value", () => {
    const r = parseCommand("theme --color=dark");
    expect(r.flags).toEqual({ color: "dark" });
  });

  it("parses combined short flags (-la)", () => {
    const r = parseCommand("ls -la");
    expect(r.flags).toEqual({ l: true, a: true });
    expect(r.args).toEqual([]);
  });

  it("parses mixed args and flags", () => {
    const r = parseCommand("open repolens --verbose");
    expect(r.command).toBe("open");
    expect(r.args).toEqual(["repolens"]);
    expect(r.flags).toEqual({ verbose: true });
  });

  it("strips surrounding whitespace", () => {
    const r = parseCommand("  clear  ");
    expect(r.command).toBe("clear");
    expect(r.args).toEqual([]);
  });

  it("handles empty string", () => {
    const r = parseCommand("");
    expect(r.command).toBe("");
    expect(r.args).toEqual([]);
    expect(r.flags).toEqual({});
  });

  it("lowercases the command but preserves arg case", () => {
    const r = parseCommand("OPEN RepoLens");
    expect(r.command).toBe("open");
    expect(r.args).toEqual(["RepoLens"]);
  });

  it("handles sudo hire-me", () => {
    const r = parseCommand("sudo hire-me");
    expect(r.command).toBe("sudo");
    expect(r.args).toEqual(["hire-me"]);
  });

  it("handles git log", () => {
    const r = parseCommand("git log");
    expect(r.command).toBe("git");
    expect(r.args).toEqual(["log"]);
  });

  it("handles curl with full URL", () => {
    const r = parseCommand("curl http://localhost:8080/health");
    expect(r.command).toBe("curl");
    expect(r.args).toEqual(["http://localhost:8080/health"]);
  });
});

// ─── findClosestCommand ───────────────────────────────────────────────────────

describe("findClosestCommand", () => {
  const cmds = [
    "help", "ls", "open", "skills", "experience",
    "about", "contact", "achievements", "clear",
    "theme", "ask", "curl", "sudo", "git",
  ];

  it("returns exact prefix match", () => {
    expect(findClosestCommand("hel",  cmds)).toBe("help");
    expect(findClosestCommand("sk",   cmds)).toBe("skills");
    expect(findClosestCommand("exp",  cmds)).toBe("experience");
  });

  it("returns close match for one-char typo", () => {
    expect(findClosestCommand("hlep", cmds)).toBe("help");
    expect(findClosestCommand("opne", cmds)).toBe("open");
    expect(findClosestCommand("abot", cmds)).toBe("about");
  });

  it("returns close match for two-char typo", () => {
    expect(findClosestCommand("sklls",    cmds)).toBe("skills");
    expect(findClosestCommand("experince",cmds)).toBe("experience");
  });

  it("returns null for empty input", () => {
    expect(findClosestCommand("", cmds)).toBeNull();
  });

  it("returns null when nothing is close enough", () => {
    expect(findClosestCommand("xyzqrs", cmds)).toBeNull();
  });
});
