import { execSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = resolve(fileURLToPath(import.meta.url), '..');
const ROOT = resolve(__dirname, '..');
const DIST_DIR = join(ROOT, 'dist');

const SCREENS = [
  { dir: 'pantalla_1_timeline', slug: 'timeline' },
  { dir: 'pantalla_2_armas', slug: 'armas' },
  { dir: 'pantalla_3_terrorismo', slug: 'terrorismo' },
  { dir: 'pantalla_4_divisiones', slug: 'divisiones' },
];

const JUNK_FILE_RE = /\.(bak_[^.]+|backup_[^.]+|emf|wdp)$/i;

function moveMergeDir(srcDir, destDir) {
  if (!existsSync(srcDir)) return;
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir)) {
    if (JUNK_FILE_RE.test(entry)) continue;
    const srcPath = join(srcDir, entry);
    const destPath = join(destDir, entry);
    const st = statSync(srcPath);
    if (st.isDirectory()) {
      moveMergeDir(srcPath, destPath);
    } else {
      if (existsSync(destPath)) rmSync(destPath, { force: true });
      renameSync(srcPath, destPath);
    }
  }
  rmSync(srcDir, { recursive: true, force: true });
}

function cleanJunkFiles(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      cleanJunkFiles(full);
    } else if (JUNK_FILE_RE.test(entry)) {
      rmSync(full, { force: true });
    }
  }
}

console.log('[Build Vercel] Limpiando carpeta dist/ raíz...');
rmSync(DIST_DIR, { recursive: true, force: true });
mkdirSync(DIST_DIR, { recursive: true });

for (const { dir, slug } of SCREENS) {
  const screenDir = join(ROOT, dir);
  const outSubDir = join(DIST_DIR, slug);

  console.log(`\n[Build Vercel] === Compilando ${dir} -> /${slug}/ ===`);

  if (!existsSync(join(screenDir, 'node_modules'))) {
    console.log(`[Build Vercel] Instalando dependencias en ${dir}...`);
    execSync('npm install', { cwd: screenDir, stdio: 'inherit' });
  }

  // Typecheck con tsc -b y build de Vite con base=/<slug>/ y assetsDir=bundle
  execSync('npx tsc -b', { cwd: screenDir, stdio: 'inherit' });
  execSync(`npx vite build --base=/${slug}/ --assetsDir=bundle --outDir=../dist/${slug}`, {
    cwd: screenDir,
    stdio: 'inherit',
  });

  // Mover carpetas public compartidas (assets/, images/) al root dist/ para que /assets/... funcione sin duplicar peso
  moveMergeDir(join(outSubDir, 'assets'), join(DIST_DIR, 'assets'));
  moveMergeDir(join(outSubDir, 'images'), join(DIST_DIR, 'images'));

  // Copiar iconos y archivos HTML auxiliares al root dist/
  for (const rootFile of ['favicon.svg', 'icons.svg', 'linea-tiempo.html']) {
    const fSrc = join(outSubDir, rootFile);
    const fDst = join(DIST_DIR, rootFile);
    if (existsSync(fSrc) && !existsSync(fDst)) {
      cpSync(fSrc, fDst);
    }
  }

  // Limpiar copias redundantes de sw.js/version.json dentro del subdirectorio si existen
  cleanJunkFiles(outSubDir);
}

cleanJunkFiles(DIST_DIR);

// Copiar Portal Principal en dist/index.html
console.log('\n[Build Vercel] Copiando portal principal dist/index.html...');
cpSync(join(ROOT, 'portal', 'index.html'), join(DIST_DIR, 'index.html'));

// Crear un Service Worker unificado seguro en dist/sw.js (limpia cachés viejos y no rompe entre pantallas)
writeFileSync(
  join(DIST_DIR, 'sw.js'),
  `// Service Worker unificado para portal multi-pantalla en Vercel
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});
`,
  'utf8'
);

console.log('\n[Build Vercel] Compilación unificada completada en:', DIST_DIR);
