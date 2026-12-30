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
