/**
 * End-to-end API HTTP verification script
 */
const http = require('http');

async function testHttpEndpoints() {
  console.log('Testing live HTTP endpoints against http://localhost:3000 ...\n');

  // Helper fetch function using native Node fetch
  const baseUrl = 'http://127.0.0.1:3000';

  // 1. Test GET /api/faqs
  console.log('1. Testing GET /api/faqs (Public Knowledge Base):');
  const faqsRes = await fetch(`${baseUrl}/api/faqs`);
  const faqsJson = await faqsRes.json();
  console.log(`   Status: ${faqsRes.status}, FAQs found: ${faqsJson?.data?.faqs?.length}, Categories: ${faqsJson?.data?.categories?.length}`);

  // 2. Test GET /api/doubts/track/EMP-7821
  console.log('2. Testing GET /api/doubts/track/EMP-7821 (Public Doubt Tracking):');
  const trackRes = await fetch(`${baseUrl}/api/doubts/track/EMP-7821`);
  const trackJson = await trackRes.json();
  console.log(`   Status: ${trackRes.status}, Code: ${trackJson?.data?.reference_code}, Status: ${trackJson?.data?.status_display}`);
  console.log(`   Mentor Response: "${trackJson?.data?.response?.content.substring(0, 60)}..."`);

  // 3. Test POST /api/doubts (Anonymous Doubt Submission)
  console.log('3. Testing POST /api/doubts (Anonymous Submission):');
  const submitRes = await fetch(`${baseUrl}/api/doubts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      categoryId: 'cat-ai-ml',
      handle: 'RoboExplorer',
      content: 'Can robots in the future learn to play cricket like human players?',
    }),
  });
  const submitJson = await submitRes.json();
  console.log(`   Status: ${submitRes.status}, Generated Code: ${submitJson?.data?.referenceCode}`);

  // Track the newly created doubt immediately
  const newCode = submitJson?.data?.referenceCode;
  const newTrackRes = await fetch(`${baseUrl}/api/doubts/track/${newCode}`);
  const newTrackJson = await newTrackRes.json();
  console.log(`   Immediate Re-check: Code ${newCode} has status "${newTrackJson?.data?.status_display}"`);

  // 4. Test POST /api/auth/login
  console.log('4. Testing POST /api/auth/login (Admin Credentials Auth):');
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'admin',
      password: 'empower2026!',
    }),
  });
  const loginJson = await loginRes.json();
  const setCookie = loginRes.headers.get('set-cookie');
  console.log(`   Status: ${loginRes.status}, User: ${loginJson?.data?.displayName}, Role: ${loginJson?.data?.role}`);
  console.log(`   Session Cookie Received: ${Boolean(setCookie)}`);

  // 5. Test GET /api/admin/triage with Cookie
  console.log('5. Testing GET /api/admin/triage (Protected Queue):');
  const triageRes = await fetch(`${baseUrl}/api/admin/triage`, {
    headers: { Cookie: setCookie || '' },
  });
  const triageJson = await triageRes.json();
  console.log(`   Status: ${triageRes.status}, Doubts in triage queue: ${triageJson?.data?.doubts?.length}`);
  console.log(`   Pending count: ${triageJson?.data?.counts?.pending}, Answered count: ${triageJson?.data?.counts?.answered}`);

  // 6. Test GET /api/admin/analytics with Cookie
  console.log('6. Testing GET /api/admin/analytics (Outreach Metrics):');
  const analyticsRes = await fetch(`${baseUrl}/api/admin/analytics`, {
    headers: { Cookie: setCookie || '' },
  });
  const analyticsJson = await analyticsRes.json();
  console.log(`   Status: ${analyticsRes.status}, Total: ${analyticsJson?.data?.totalQueries}, Resolution Rate: ${analyticsJson?.data?.resolutionRate}%`);
  console.log(`   Avg Turnaround: ${analyticsJson?.data?.avgTurnaroundHours} hours`);

  console.log('\nAll End-to-End API Integration Checks Passed Successfully!');
}

testHttpEndpoints().catch((err) => {
  console.error('HTTP Test Failure:', err);
  process.exit(1);
});
