import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const ROOT_DIR = dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUTPUT_DIR = '/output';

const DEFAULT_CAPS: DossierCaps = {
  text_max_bytes: 512 * 1024,
  screenshots: { max: 8, max_bytes: 4 * 1024 * 1024 },
  game_max_files: 64,
  game_max_bytes: 2 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyDeterministic(srcDir: string, dstDir: string): number {
  if (!existsSync(srcDir)) return 0;
  let count = 0;
  mkdirSync(dstDir, { recursive: true });
  const entries = readdirSync(srcDir).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  for (const name of entries) {
    if (name === '.DS_Store') continue;
    const srcPath = join(srcDir, name);
    const dstPath = join(dstDir, name);
    const stat = statSync(srcPath);
    if (stat.isDirectory()) {
      count += copyDeterministic(srcPath, dstPath);
    } else if (stat.isFile()) {
      copyFileSync(srcPath, dstPath);
      count += 1;
    }
  }
  return count;
}

function resetDir(dir: string): void {
  if (existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true });
  }
  mkdirSync(dir, { recursive: true });
}

function main(): void {
  const gameSrc = join(ROOT_DIR, 'game');
  if (!existsSync(join(gameSrc, 'index.html'))) {
    throw new Error(`Missing required game entrypoint at ${join(gameSrc, 'index.html')}`);
  }

  const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || DEFAULT_OUTPUT_DIR);
  mkdirSync(outputDir, { recursive: true });

  const gameDst = join(outputDir, 'game');
  const shotsDst = join(outputDir, 'screenshots');
  resetDir(gameDst);
  resetDir(shotsDst);

  const gameFiles = copyDeterministic(gameSrc, gameDst);
  const shotFiles = copyDeterministic(join(ROOT_DIR, 'screenshots'), shotsDst);

  const dossierBytes = buildDossier(outputDir, DEFAULT_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
  console.log(
    `Packaged ${gameFiles} game files, ${shotFiles} screenshots, dossier.json (${dossierBytes.byteLength} bytes) -> ${outputDir}`
  );
}

main();
