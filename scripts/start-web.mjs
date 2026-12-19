import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const apiUrl = 'http://localhost:4000/products';
const apiReady = async () => {
  try {
    const response = await fetch(apiUrl, { signal: AbortSignal.timeout(1500) });
    return response.ok;
  } catch {
    return false;
  }
};

let api;
if (!(await apiReady())) {
  api = spawn(process.execPath, ['server/index.mjs'], { stdio: 'inherit' });
  for (let attempt = 0; attempt < 30 && !(await apiReady()); attempt++) {
    if (api.exitCode !== null) throw new Error('The store API stopped before it was ready.');
    await delay(300);
  }
  if (!(await apiReady())) throw new Error('The store API did not start on port 4000.');
}

const expo = spawn(process.execPath, ['node_modules/expo/bin/cli', 'start', '--web', ...process.argv.slice(2)], { stdio: 'inherit' });
const stop = () => {
  expo.kill();
  api?.kill();
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
expo.on('exit', (code) => {
  api?.kill();
  process.exit(code ?? 0);
});
