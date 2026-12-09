/** Shift SRT subtitle timestamps and validate cue timing while preserving cue text. */
export const run = ({ text, offsetMs, clamp = false }) => {
  if (typeof text !== "string" || !Number.isSafeInteger(offsetMs))
    throw Error("text and integer offsetMs required");
  if (!text.trim()) return "";
  const parse = (s) => {
    const m = /^(\d{2,}):([0-5]\d):([0-5]\d),(\d{3})$/.exec(s);
    if (!m) throw Error("Invalid timestamp");
    return ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +m[4];
  };
  const format = (n) => {
    if (n < 0) {
      if (!clamp) throw Error("Negative timestamp");
      n = 0;
    }
    const h = Math.floor(n / 3600000),
      m = Math.floor(n / 60000) % 60,
      s = Math.floor(n / 1000) % 60;
    return (
      [h, m, s].map((x) => String(x).padStart(2, "0")).join(":") +
      "," +
      String(n % 1000).padStart(3, "0")
    );
  };
  return (
    text
      .replace(/\r\n/g, "\n")
      .trim()
      .split(/\n\s*\n/)
      .map((block) => {
        const lines = block.split("\n");
        if (!/^\d+$/.test(lines[0])) throw Error("Invalid cue number");
        const match = /^(\S+) --> (\S+)$/.exec(lines[1] || "");
        if (!match || lines.length < 3) throw Error("Invalid cue");
        const start = parse(match[1]),
          end = parse(match[2]);
        if (end < start) throw Error("Cue ends before start");
        lines[1] = format(start + offsetMs) + " --> " + format(end + offsetMs);
        return lines.join("\n");
      })
      .join("\n\n") + "\n"
  );
};
