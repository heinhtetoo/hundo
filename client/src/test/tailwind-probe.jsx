// Exists to prove Tailwind does not scan src/test/ (see tailwind.config.test.js).
export function TailwindProbe() {
  return <div className="[--tailwind-probe-marker:1]" />;
}
