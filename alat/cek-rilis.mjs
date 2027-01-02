// Yang tayang harus selalu berasal dari main di GitHub. Dijalankan `npm run deploy` sebelum tes.
import { execFileSync } from 'node:child_process';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const berhenti = (sebab) => { console.error(`Tidak jadi menayangkan: ${sebab}`); process.exit(1); };

const cabang = git('branch', '--show-current');
if (cabang !== 'main') berhenti(`Anda di branch "${cabang || 'tanpa nama'}". Gabungkan ke main dulu.`);
if (git('status', '--porcelain')) berhenti('ada perubahan yang belum di-commit.');
git('fetch', '--quiet', 'origin', 'main');
if (git('rev-parse', 'HEAD') !== git('rev-parse', 'origin/main')) berhenti('main di sini belum sama dengan main di GitHub. Push atau pull dulu.');
console.log(`Menayangkan main ${git('rev-parse', '--short', 'HEAD')}`);
