// Generates TypeScript types from the API contract (docs/openapi.yaml) into
// the client and server. Usage:
//   node scripts/generate-api-types.mjs          write the generated files
//   node scripts/generate-api-types.mjs --check  fail if they are out of date
import { readFile, writeFile } from 'node:fs/promises';
import openapiTS, { astToString } from 'openapi-typescript';

const root = new URL('../', import.meta.url);
const spec = new URL('docs/openapi.yaml', root);
const targets = ['client/src/types/api.gen.ts', 'server/src/types/api.gen.ts'];

const header = `// GENERATED FILE: do not edit.
// Source: docs/openapi.yaml. Regenerate with \`npm run generate:api\`.

`;

const contents = header + astToString(await openapiTS(spec));
const check = process.argv.includes('--check');
const stale = [];

for (const target of targets) {
  const file = new URL(target, root);
  const current = await readFile(file, 'utf8').catch(() => null);
  if (current === contents) continue;
  if (check) {
    stale.push(target);
  } else {
    await writeFile(file, contents);
    console.log(`Updated ${target}`);
  }
}

if (stale.length > 0) {
  console.error(
    `Out of date: ${stale.join(', ')}\nRun \`npm run generate:api\` and commit the result.`,
  );
  process.exit(1);
}
if (check) console.log('Generated API types are up to date.');
