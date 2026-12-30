// Exact decimal-string summation (ADR-001: money is never summed as binary floats).
// Inputs are decimal strings/numbers from the API; output is a decimal string with `scale` places.
function toScaled(value: unknown, scale: number): bigint {
  const raw = String(value ?? "0").trim();
  const m = /^([+-])?(\d+)(?:\.(\d+))?$/.exec(raw);
  if (!m) return 0n;
  const frac = (m[3] ?? "").padEnd(scale, "0").slice(0, scale);
  const v = BigInt(m[2] + frac);
  return m[1] === "-" ? -v : v;
}

export function sumDecimal(values: readonly unknown[], scale = 2): string {
  const total = values.reduce<bigint>((s, v) => s + toScaled(v, scale), 0n);
  const neg = total < 0n;
  const abs = (neg ? -total : total).toString().padStart(scale + 1, "0");
  const int = abs.slice(0, abs.length - scale);
  const frac = abs.slice(abs.length - scale);
  return (neg ? "-" : "") + int + (scale > 0 ? "." + frac : "");
}

// Exact descending comparator for decimal-string amounts (ADR-001): no float rounding on ties/large values.
export function compareDecimalDesc(a: unknown, b: unknown, scale = 8): number {
  const x = toScaled(a, scale);
  const y = toScaled(b, scale);
  return x === y ? 0 : x < y ? 1 : -1;
}

// Exact a - b for decimal strings (ADR-001).
export function subDecimal(a: unknown, b: unknown, scale = 2): string {
  const nb = String(b ?? "0").trim();
  return sumDecimal([a, nb.startsWith("-") ? nb.slice(1) : "-" + nb.replace(/^\+/, "")], scale);
}
