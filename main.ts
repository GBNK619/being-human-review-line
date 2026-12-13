import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LINE =
  "★★☆☆☆ Eight hours of sleep required nightly, knees sold separately, and the warranty expired at thirty. Beautiful graphics, terrible battery life.";

const MIN_CHARACTERS = 1;
const MAX_CHARACTERS = 180;

function countCodePoints(text: string): number {
  return [...text].length;
}

function validateEntryLine(line: string): void {
  const count = countCodePoints(line);
  if (count < MIN_CHARACTERS || count > MAX_CHARACTERS) {
    throw new Error(
      `Entry must be ${MIN_CHARACTERS}-${MAX_CHARACTERS} characters; got ${count}.`,
    );
  }

  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("Entry must be a single line with no newline characters.");
  }

  if (line !== line.trim()) {
    throw new Error("Entry must not have leading or trailing whitespace.");
  }

  // UTF-8 round-trip: encoding then decoding must reproduce the exact line,
  // which guards the star glyphs against silent replacement characters.
  const roundTripped = Buffer.from(line, "utf8").toString("utf8");
  if (roundTripped !== line) {
    throw new Error("Entry does not survive a UTF-8 encode/decode round-trip.");
  }
  if (roundTripped.includes("\uFFFD")) {
    throw new Error("Entry contains a UTF-8 replacement character.");
  }
}

async function main(): Promise<void> {
  validateEntryLine(ENTRY_LINE);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  await mkdir(outputDir, { recursive: true });

  const outputPath = join(outputDir, "entry.txt");
  await writeFile(outputPath, ENTRY_LINE, { encoding: "utf8" });
}

const thisFilePath = fileURLToPath(import.meta.url);
const invokedPath = process.argv[1] ? resolve(process.argv[1]) : "";

if (invokedPath === thisFilePath) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Failed to write entry: ${message}`);
    process.exitCode = 1;
  });
}

export { ENTRY_LINE, countCodePoints, validateEntryLine };
