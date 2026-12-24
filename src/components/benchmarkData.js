// Kept apart from BenchmarkChart so the page can use the numbers without loading three.js.
// Idle RAM of the control plane (lower is better). Order matches PRODUCTS.
// Coolify 490 is the midpoint of the measured 460–520 MiB; sources are cited under the table.
export const METRIC = { label: 'Idle RAM', unit: 'MB', note: 'Control plane at idle', values: [50, 490, 831], fmt: (v) => `${Math.round(v)} MB` }
export const PRODUCTS = [
  { name: 'OpenOxide', sub: 'Laravel-Rust', color: '#f97316', highlight: true },
  { name: 'Coolify', sub: 'Laravel · Postgres · Redis', color: '#8b8b95' },
  { name: 'Dokploy', sub: 'Next.js · Postgres · Redis', color: '#5d5d68' },
]
