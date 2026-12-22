import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const read = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const remote = read('remote', 'get-url', 'origin');
const name = read('config', 'user.name');
const email = read('config', 'user.email');
const site = mkdtempSync(join(tmpdir(), 'pase-vip-'));
const git = (...args) => execFileSync('git', args, { cwd: site, stdio: 'inherit' });

try {
  cpSync('dist', site, { recursive: true });
  writeFileSync(join(site, '.nojekyll'), '');
  git('init', '-q', '-b', 'gh-pages');
  git('add', '-A');
  git('-c', `user.name=${name}`, '-c', `user.email=${email}`, 'commit', '-q', '-m', 'Publica la web');
  git('-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential', 'push', '--force', remote, 'gh-pages');
} finally {
  rmSync(site, { recursive: true, force: true });
}
