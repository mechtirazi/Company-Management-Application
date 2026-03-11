#!/usr/bin/env node
import fs from 'fs';
import os from 'os';
import path from 'path';

function getCandidateIPv4() {
  const nets = os.networkInterfaces();
  const candidates = [];

  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        candidates.push(net.address);
      }
    }
  }

  // prefer private IPv4 ranges
  const privateE = candidates.find((ip) => ip.startsWith('192.') || ip.startsWith('10.') || ip.startsWith('172.'));
  return privateE || candidates[0] || null;
}

function replaceHost(envText, host) {
  if (!envText) return envText;
  // Replace only host (localhost or 127.0.0.1) occurrences after http(s)://
  return envText.replace(/(VITE_API_URL=\s*https?:\/\/)(127\.0\.0\.1|localhost)(:\d+)?(\/api)?/i, (m, p1, p2, p3, p4) => {
    return `${p1}${host}${p3 || ''}${p4 || ''}`;
  }).replace(/(VITE_SOCKET_URL=\s*https?:\/\/)(127\.0\.0\.1|localhost)(:\d+)?/i, (m, p1, p2, p3) => {
    return `${p1}${host}${p3 || ''}`;
  });
}

(async function main() {
  const argv = process.argv.slice(2);
  const dry = argv.includes('--dry') || argv.includes('-d');
  const file = path.resolve(process.cwd(), '.env.development');

  if (!fs.existsSync(file)) {
    console.error('.env.development not found in project root.');
    process.exit(2);
  }

  const ip = getCandidateIPv4();
  if (!ip) {
    console.error('No non-internal IPv4 address found on this machine.');
    process.exit(3);
  }

  const original = await fs.promises.readFile(file, 'utf8');
  const updated = replaceHost(original, ip);

  if (original === updated) {
    console.log('No changes required — .env already uses a non-localhost host.');
    console.log('Detected IPv4:', ip);
    return;
  }

  console.log('Detected IPv4:', ip);
  console.log('Preview of changes (dry run):\n');
  const diffLines = [];
  const origLines = original.split(/\r?\n/);
  const newLines = updated.split(/\r?\n/);
  for (let i = 0; i < Math.max(origLines.length, newLines.length); i++) {
    const o = origLines[i] || '';
    const n = newLines[i] || '';
    if (o !== n) diffLines.push(`- ${o}\n+ ${n}\n`);
  }
  console.log(diffLines.join('\n'));

  if (dry) return;

  // write backup and update
  const backupFile = file + '.backup.' + Date.now();
  await fs.promises.copyFile(file, backupFile);
  await fs.promises.writeFile(file, updated, 'utf8');
  console.log(`.env.development updated (backup saved to ${backupFile}).`);
  console.log('Restart your dev server to pick up the new env vars.');
})();
