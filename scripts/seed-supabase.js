const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://irmympafzvngxguosycm.supabase.co',
  'sb_publishable_tYXkp_ZGxqC9Vxi3XMRWaw_ixRiPKaD'
);

async function seedSupabase() {
  console.log('Checking Supabase doubts table...');
  const { data: existingDoubts, error: checkErr } = await supabase.from('doubts').select('id');
  if (checkErr) {
    console.error('Error checking doubts:', checkErr);
    return;
  }

  if (existingDoubts && existingDoubts.length > 0) {
    console.log(`Supabase already has ${existingDoubts.length} doubts. Skipping seed.`);
    return;
  }

  console.log('Seeding initial community outreach doubts into Supabase...');

  const sampleDoubts = [
    {
      id: 'dbt-101',
      reference_code: 'EMP-7821',
      category_id: 'cat-cyber-safety',
      handle: 'SafeSurfer_09',
      content: 'How do I create a password that is impossible for hackers to guess, but easy for me to remember?',
      status: 'answered',
      created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    },
    {
      id: 'dbt-102',
      reference_code: 'EMP-4390',
      category_id: 'cat-comp-basics',
      handle: 'TechCurious',
      content: 'What is the actual difference between RAM and Storage (SSD/Hard Drive)? My phone has 6GB RAM and 128GB Storage.',
      status: 'answered',
      created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    },
    {
      id: 'dbt-103',
      reference_code: 'EMP-9125',
      category_id: 'cat-ai-ml',
      handle: 'FutureCoder',
      content: 'Can Artificial Intelligence think like a human brain, or is it just calculating math numbers really fast?',
      status: 'answered',
      created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    },
    {
      id: 'dbt-104',
      reference_code: 'EMP-6042',
      category_id: 'cat-stem-careers',
      handle: 'AstroGirl',
      content: 'I am in class 9 and want to work in space exploration (like ISRO or NASA). What stream and subjects should I prepare for?',
      status: 'answered',
      created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 6).toISOString(),
    },
    {
      id: 'dbt-105',
      reference_code: 'EMP-3158',
      category_id: 'cat-school-subjects',
      handle: 'MathWizard',
      content: 'Why do computers only understand 1s and 0s (binary)? Why not 0 to 9 like normal numbers?',
      status: 'pending',
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: 'dbt-106',
      reference_code: 'EMP-5520',
      category_id: 'cat-comp-basics',
      handle: 'LinuxNovice',
      content: 'My computer screen turns completely black for 2 seconds whenever I plug in the HDMI monitor. Is my graphics card broken?',
      status: 'clarification_needed',
      created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    },
  ];

  const sampleResponses = [
    {
      id: 'resp-dbt-101',
      doubt_id: 'dbt-101',
      mentor_id: 'usr-mentor-1',
      content: 'Great question! Instead of using a short complex word with random symbols (like P@$$w0rd), use a "Passphrase" made of 4 unrelated everyday words: for example, "BluePencilDancingMango!". It has over 20 characters making it virtually impossible for computers to brute-force crack, yet your brain remembers the funny visual story. Also, never share your password with friends or write it on your school notebooks!',
    },
    {
      id: 'resp-dbt-102',
      doubt_id: 'dbt-102',
      mentor_id: 'usr-mentor-1',
      content: 'Think of your brain and your school backpack! Storage (128GB) is your backpack: it stores all your heavy books, notebooks, and photos permanently, even when your phone is turned off. RAM (6GB) is your school desk surface: when you are actively studying a subject, you take that one book out of your bag and put it on your desk. More RAM means a bigger study desk so you can keep multiple apps open simultaneously without things lagging!',
    },
    {
      id: 'resp-dbt-103',
      doubt_id: 'dbt-103',
      mentor_id: 'usr-mentor-1',
      content: 'AI does not "think", feel emotions, or have consciousness like humans. At its core, modern AI (like ChatGPT or image generators) uses complex mathematical probability and neural network matrices. It has examined billions of sentences or pictures and learned statistical patterns: "When word A appears, word B is 85% likely to follow". It is incredible pattern recognition powered by fast math calculations!',
    },
    {
      id: 'resp-dbt-104',
      doubt_id: 'dbt-104',
      mentor_id: 'usr-mentor-1',
      content: 'That is an inspiring goal! To prepare for space agencies like ISRO, you should choose the Science stream (PCM: Physics, Chemistry, Mathematics) in 11th and 12th. Aerospace engineering, Mechanical, Electronics, and Computer Science are the top engineering degrees sought after by space organizations. Focus heavily on building a solid foundation in Mathematics and Physics right now, and try participating in astronomy clubs or model rocket competitions!',
    },
    {
      id: 'resp-dbt-106',
      doubt_id: 'dbt-106',
      mentor_id: 'usr-mentor-1',
      content: 'Hello! This is usually normal as the display driver resets resolution, but could you tell us: does the display stay stable afterward, or does it keep flickering repeatedly? Also, is this a laptop or desktop?',
    },
  ];

  const { error: insertDbtErr } = await supabase.from('doubts').insert(sampleDoubts);
  if (insertDbtErr) {
    console.error('Error inserting doubts:', insertDbtErr);
    return;
  }

  const { error: insertRespErr } = await supabase.from('responses').insert(sampleResponses);
  if (insertRespErr) {
    console.error('Error inserting responses:', insertRespErr);
    return;
  }

  console.log('Supabase initial seed completed successfully!');
}

seedSupabase().catch(console.error);
