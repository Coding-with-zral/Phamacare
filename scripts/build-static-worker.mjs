// Static-only Cloudflare variant has no API bindings. Never silently build with
// empty/same-origin API configuration; configure a reviewed HTTPS API explicitly.
import { spawnSync } from 'node:child_process';
let apiUrl;
try { apiUrl = new URL(process.env.VITE_API_URL || ''); } catch {}
if (!apiUrl || apiUrl.protocol !== 'https:' || apiUrl.username || apiUrl.password || apiUrl.search || apiUrl.hash || apiUrl.pathname !== '/') {
  console.error('VITE_API_URL must identify the reviewed HTTPS API origin. Static worker build refused.');
  process.exit(1);
}
const build = spawnSync('npm', ['--prefix', 'frontend', 'run', 'build'], { stdio: 'inherit' });
process.exit(build.status ?? 1);
