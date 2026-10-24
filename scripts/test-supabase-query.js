const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://irmympafzvngxguosycm.supabase.co',
  'sb_publishable_tYXkp_ZGxqC9Vxi3XMRWaw_ixRiPKaD'
);

async function testQuery() {
  console.log('Testing query on Supabase...');

  // 1. Categories
  const { data: cats, error: catErr } = await supabase.from('categories').select('*');
  console.log('Categories:', cats?.length, catErr);

  // 2. Query doubts with categories and responses
  const { data: doubts, error: dbtErr } = await supabase
    .from('doubts')
    .select(`
      id, reference_code, handle, content, category_id, created_at,
      categories!inner ( id, name, slug ),
      responses!inner (
        content, created_at,
        users ( display_name )
      )
    `)
    .eq('status', 'answered');

  console.log('Doubts with !inner joins:', doubts?.length, dbtErr);

  // 3. Simple join
  const { data: simpleDoubts, error: simpleErr } = await supabase
    .from('doubts')
    .select(`
      id, reference_code, handle, content, category_id, created_at,
      categories ( id, name, slug ),
      responses (
        content, created_at,
        users ( display_name )
      )
    `)
    .eq('status', 'answered');

  console.log('Doubts with simple join:', simpleDoubts?.length, simpleErr);
}

testQuery().catch(console.error);
