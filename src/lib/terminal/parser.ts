export interface ParsedCommand {
  command: string;
  args: string[];
  flags: Record<string, string | boolean>;
  raw: string;
}

/**
 * Parse a command string into structured parts
 * Examples:
 *   "ls projects" => { command: "ls", args: ["projects"], flags: {}, raw: "ls projects" }
 *   "open repolens" => { command: "open", args: ["repolens"], flags: {}, raw: "open repolens" }
 *   "skills --level" => { command: "skills", args: [], flags: { level: true }, raw: "skills --level" }
 *   "ask what is redux" => { command: "ask", args: ["what", "is", "redux"], flags: {}, raw: "ask what is redux" }
 */
export function parseCommand(input: string): ParsedCommand {
  const raw = input.trim();
  const parts = raw.split(/\s+/);
  
  if (parts.length === 0) {
    return { command: "", args: [], flags: {}, raw };
  }

  const command = parts[0].toLowerCase();
  const rest = parts.slice(1);
  
  const args: string[] = [];
  const flags: Record<string, string | boolean> = {};

  for (let i = 0; i < rest.length; i++) {
    const part = rest[i];
    
    // Handle flags like --level or --format=json
    if (part.startsWith("--")) {
      const flagName = part.slice(2);
      
      if (flagName.includes("=")) {
        const [key, value] = flagName.split("=", 2);
        flags[key] = value;
      } else {
        flags[flagName] = true;
      }
    }
    // Handle short flags like -l or -la
    else if (part.startsWith("-") && part.length > 1) {
      const flagChars = part.slice(1);
      for (const char of flagChars) {
        flags[char] = true;
      }
    }
    // Regular arguments
    else {
      args.push(part);
    }
  }

  return { command, args, flags, raw };
}

/**
 * Find closest matching command for suggestions
 */
export function findClosestCommand(input: string, commands: string[]): string | null {
  if (input.length === 0) return null;
  
  // Exact prefix match
  const prefixMatch = commands.find((cmd) => cmd.startsWith(input));
  if (prefixMatch) return prefixMatch;
  
  // Levenshtein distance
  let closest = null;
  let minDistance = Infinity;
  
  for (const cmd of commands) {
    const distance = levenshteinDistance(input, cmd);
    if (distance < minDistance && distance <= 2) {
      minDistance = distance;
      closest = cmd;
    }
  }
  
  return closest;
}

function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}
