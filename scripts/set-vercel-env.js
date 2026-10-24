const { execSync } = require('child_process');

const envs = [
  { name: 'NEXT_PUBLIC_SUPABASE_URL', val: 'https://irmympafzvngxguosycm.supabase.co' },
  { name: 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', val: 'sb_publishable_tYXkp_ZGxqC9Vxi3XMRWaw_ixRiPKaD' },
  { name: 'SUPABASE_SERVICE_ROLE_KEY', val: 'sb_publishable_tYXkp_ZGxqC9Vxi3XMRWaw_ixRiPKaD' },
  { name: 'JWT_SECRET', val: 'empower-csc399-community-outreach-secret-key-2026' },
];

for (const { name, val } of envs) {
  try {
    console.log(`Setting clean ${name} on Vercel...`);
    // Remove if exists
    try {
      execSync(`npx vercel@latest env rm ${name} production --yes`, { stdio: 'ignore' });
    } catch {}

    // Add with clean input
    execSync(`npx vercel@latest env add ${name} production`, {
      input: Buffer.from(val, 'utf8'),
      stdio: ['pipe', 'inherit', 'inherit'],
    });
  } catch (err) {
    console.error(`Error setting ${name}:`, err.message);
  }
}

console.log('Clean Vercel env vars set successfully!');
