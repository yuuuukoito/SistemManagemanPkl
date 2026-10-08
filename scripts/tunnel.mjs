import { spawn } from 'child_process';
import os from 'os';
import path from 'path';

function getLocalIp() {
  try {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name] || []) {
        if (iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
  } catch {}
  return '127.0.0.1';
}

const localIp = getLocalIp();
const cloudflaredPath = path.resolve(process.cwd(), 'cloudflared.exe');

console.log('\n⏳ Menyiapkan Cloudflare Tunnel untuk akses HP...');

const tunnel = spawn(cloudflaredPath, ['tunnel', '--url', 'http://localhost:3000'], {
  stdio: ['ignore', 'pipe', 'pipe'],
  windowsHide: true,
});

let urlFound = false;

function handleData(data) {
  const text = data.toString();

  // Search for the trycloudflare URL
  const match = text.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
  if (match && !urlFound) {
    urlFound = true;
    const tunnelUrl = match[0];

    console.log('\n' + '='.repeat(64));
    console.log('📱 CARA AKSES DARI HP:');
    console.log('='.repeat(64));
    console.log(`🌐 OPSI 1 (Internet / Di mana saja - Cloudflare Tunnel):`);
    console.log(`   👉 \x1b[32m\x1b[1m${tunnelUrl}\x1b[0m`);
    console.log(`\n📶 OPSI 2 (Satu jaringan Wi-Fi / Hotspot yang sama):`);
    console.log(`   👉 \x1b[36m\x1b[1mhttp://${localIp}:3000\x1b[0m`);
    console.log('='.repeat(64));
    console.log('💡 Tips: Buka link di atas pada Google Chrome / Safari di HP Anda.\n');
  }

  // Print errors or disconnects clearly
  if (text.includes('ERR') || text.includes('error') || text.includes('Connection terminated')) {
    process.stderr.write(text);
  }
}

tunnel.stdout.on('data', handleData);
tunnel.stderr.on('data', handleData);

tunnel.on('close', (code) => {
  if (code !== 0) {
    console.log(`\n⚠️ Tunnel Cloudflare terputus (exit code ${code}).`);
    console.log(`📶 Jika HP masih satu Wi-Fi dengan laptop, Anda tetap bisa buka: http://${localIp}:3000\n`);
  }
});

process.on('SIGINT', () => {
  tunnel.kill();
  process.exit();
});

process.on('SIGTERM', () => {
  tunnel.kill();
  process.exit();
});
