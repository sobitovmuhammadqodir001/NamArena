import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dist = join(root, 'dist');
mkdirSync(join(dist, 'support'), { recursive: true });
copyFileSync(join(root, 'assets', 'icon.png'), join(dist, 'namarena-icon.png'));
copyFileSync(join(root, 'web', 'manifest.webmanifest'), join(dist, 'manifest.webmanifest'));
copyFileSync(join(root, 'web', 'support.html'), join(dist, 'support', 'index.html'));
const indexPath = join(dist, 'index.html');
const index = readFileSync(indexPath, 'utf8');
writeFileSync(indexPath, index.replace('</head>', '<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#D8D6D2"></head>'));
console.log('Windows web app and support page prepared in dist/');
