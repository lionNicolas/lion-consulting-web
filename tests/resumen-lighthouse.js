// Imprime la mediana de cada carpeta de resultados de Lighthouse: node resumen-lighthouse.js carpeta...
const fs = require("fs"), path = require("path");
for (const d of process.argv.slice(2)) {
  const r = fs.readdirSync(d).filter((f) => /^lhr-.*\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(path.join(d, f))));
  const med = (fn) => r.map(fn).sort((a, b) => a - b)[Math.floor(r.length / 2)];
  const c = (k) => Math.round(med((x) => x.categories[k].score) * 100), a = (k) => med((x) => x.audits[k].numericValue);
  console.log(`LH ${d}: rendimiento ${c("performance")} | accesibilidad ${c("accessibility")} | buenas prácticas ${c("best-practices")} | SEO ${c("seo")} | LCP ${(a("largest-contentful-paint") / 1000).toFixed(2)} s | CLS ${a("cumulative-layout-shift").toFixed(3)} | TBT ${Math.round(a("total-blocking-time"))} ms | peso ${Math.round(a("total-byte-weight") / 1024)} KB`);
  const peor = r[0]; for (const k of ["accessibility", "best-practices", "seo"]) for (const x of peor.categories[k].auditRefs) { const y = peor.audits[x.id]; if (y.score !== null && y.score < 1 && x.weight) console.log(`   falla ${k}: ${y.id}` + ((y.details && y.details.items) || []).slice(0, 4).map((i) => "\n      " + ((i.node && (i.node.snippet || i.node.selector)) || i.description || i.url || i.source || "").toString().slice(0, 160)).join("")); }
}
