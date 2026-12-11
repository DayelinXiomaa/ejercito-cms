import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = resolve(fileURLToPath(import.meta.url), '..');
const ROOT = resolve(__dirname, '..');

const SCREENS = [
  'pantalla_1_timeline',
  'pantalla_2_armas',
  'pantalla_3_terrorismo',
  'pantalla_4_divisiones',
];

for (const dir of SCREENS) {
  const screenDir = join(ROOT, dir);
  if (!existsSync(join(screenDir, 'package.json'))) {
    throw new Error(`No se encontró ${dir}/package.json desde ${ROOT}. Verifica que Root Directory en Vercel esté vacío (./).`);
  }
  console.log(`[Install Vercel] Instalando dependencias en ${dir}...`);
  execSync('npm install --no-audit --no-fund --no-package-lock', { cwd: screenDir, stdio: 'inherit' });
}
