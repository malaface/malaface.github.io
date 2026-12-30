import { readFile } from 'node:fs/promises';

const catalog = new URL('../src/data/live-projects.json', import.meta.url);
const projects = JSON.parse(await readFile(catalog, 'utf8'));

const results = await Promise.all(projects.map(async ({ name, productionUrl }) => {
  try {
    const response = await fetch(productionUrl, { signal: AbortSignal.timeout(20_000) });
    await response.body?.cancel();
    return { name, productionUrl, ok: response.status === 200, detail: `HTTP ${response.status}` };
  } catch (error) {
    return { name, productionUrl, ok: false, detail: error.cause?.code ?? error.message };
  }
}));

for (const { name, productionUrl, ok, detail } of results) {
  console.log(`${ok ? 'OK   ' : 'FALLA'} ${name}: ${productionUrl} (${detail})`);
}

if (results.some(({ ok }) => !ok)) process.exitCode = 1;
