import { isSupabaseConfigured, getSupabase } from './supabase';
import { getDb } from './db';
import { DoubtStatus } from './types';

export const repository = {
  // 1. Categories
  async getCategories() {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, slug, description, sort_order')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data || [];
    } else {
      const db = getDb();
      return db.prepare('SELECT id, name, slug, description, sort_order FROM categories ORDER BY sort_order ASC').all();
    }
  },

  // 2. Public FAQs (Answered doubts only)
  async getFaqs(options: { category?: string | null; search?: string | null }) {
    const { category, search } = options;

    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      let query = supabase
        .from('doubts')
        .select(`
          id, reference_code, handle, content, category_id, created_at,
          categories!inner ( id, name, slug ),
          responses!inner (
            content, created_at,
            users ( display_name )
          )
        `)
        .eq('status', 'answered')
        .order('created_at', { ascending: false })
        .limit(50);

      if (category && category !== 'all') {
        query = query.or(`slug.eq.${category},id.eq.${category}`, { foreignTable: 'categories' });
      }

      if (search && search.trim().length > 0) {
        query = query.ilike('content', `%${search.trim()}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      return (data || []).map((row: any) => ({
        id: row.id,
        reference_code: row.reference_code,
        handle: row.handle,
        question: row.content,
        category_id: row.category_id,
        category_name: row.categories?.name,
        category_slug: row.categories?.slug,
        created_at: row.created_at,
        response: {
          content: row.responses?.[0]?.content || row.responses?.content,
          mentor_name: row.responses?.[0]?.users?.display_name || row.responses?.users?.display_name || 'Community Mentor',
          created_at: row.responses?.[0]?.created_at || row.responses?.created_at,
        },
      }));
    } else {
      const db = getDb();
      let query = `
        SELECT 
          d.id,
          d.reference_code,
          d.handle,
          d.content,
          d.category_id,
          d.created_at,
          c.name AS category_name,
          c.slug AS category_slug,
          r.content AS response_content,
          r.created_at AS response_created_at,
          u.display_name AS mentor_name
        FROM doubts d
        JOIN categories c ON d.category_id = c.id
        JOIN responses r ON d.id = r.doubt_id
        LEFT JOIN users u ON r.mentor_id = u.id
        WHERE d.status = 'answered'
      `;

      const params: any[] = [];
      if (category && category !== 'all') {
        query += ` AND (c.slug = ? OR c.id = ?)`;
        params.push(category, category);
      }
      if (search && search.trim().length > 0) {
        query += ` AND (d.content LIKE ? OR r.content LIKE ? OR c.name LIKE ?)`;
        const term = `%${search.trim()}%`;
        params.push(term, term, term);
      }
      query += ` ORDER BY d.created_at DESC LIMIT 50`;

      const rows = db.prepare(query).all(...params) as any[];
      return rows.map((r) => ({
        id: r.id,
        reference_code: r.reference_code,
        handle: r.handle,
        question: r.content,
        category_id: r.category_id,
        category_name: r.category_name,
        category_slug: r.category_slug,
        created_at: r.created_at,
        response: {
          content: r.response_content,
          mentor_name: r.mentor_name || 'Community Mentor',
          created_at: r.response_created_at,
        },
      }));
    }
  },

  // 3. Track Doubt by Reference Code
  async getDoubtByReferenceCode(code: string) {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('doubts')
        .select(`
          id, reference_code, handle, content, status, created_at, updated_at,
          categories ( name ),
          responses (
            content, created_at,
            users ( display_name )
          )
        `)
        .ilike('reference_code', code)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      const resp = Array.isArray(data.responses) ? data.responses[0] : data.responses;
      return {
        id: data.id,
        reference_code: data.reference_code,
        handle: data.handle,
        content: data.content,
        status: data.status,
        created_at: data.created_at,
        updated_at: data.updated_at,
        category_name: data.categories?.name,
        response: resp
          ? {
              content: resp.content,
              mentor_name: resp.users?.display_name || 'Community Mentor',
              created_at: resp.created_at,
            }
          : null,
      };
    } else {
      const db = getDb();
      const query = `
        SELECT 
          d.id,
          d.reference_code,
          d.handle,
          d.content,
          d.status,
          d.created_at,
          d.updated_at,
          c.name AS category_name,
          r.content AS response_content,
          r.created_at AS response_created_at,
          u.display_name AS mentor_name
        FROM doubts d
        JOIN categories c ON d.category_id = c.id
        LEFT JOIN responses r ON d.id = r.doubt_id
        LEFT JOIN users u ON r.mentor_id = u.id
        WHERE d.reference_code = ? COLLATE NOCASE
      `;
      const row = db.prepare(query).get(code) as any;
      if (!row) return null;

      return {
        id: row.id,
        reference_code: row.reference_code,
        handle: row.handle,
        content: row.content,
        status: row.status,
        created_at: row.created_at,
        updated_at: row.updated_at,
        category_name: row.category_name,
        response: row.response_content
          ? {
              content: row.response_content,
              mentor_name: row.mentor_name || 'Community Mentor',
              created_at: row.response_created_at,
            }
          : null,
      };
    }
  },

  // 4. Create Doubt
  async createDoubt(data: {
    id: string;
    referenceCode: string;
    categoryId: string;
    handle: string;
    content: string;
  }) {
    const now = new Date().toISOString();

    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data: record, error } = await supabase
        .from('doubts')
        .insert({
          id: data.id,
          reference_code: data.referenceCode,
          category_id: data.categoryId,
          handle: data.handle,
          content: data.content,
          status: 'pending',
          created_at: now,
          updated_at: now,
        })
        .select('*, categories ( name )')
        .single();

      if (error) throw error;
      return {
        id: record.id,
        referenceCode: record.reference_code,
        categoryName: record.categories?.name,
        handle: record.handle,
        status: record.status,
        createdAt: record.created_at,
      };
    } else {
      const db = getDb();
      const category = db.prepare('SELECT name FROM categories WHERE id = ?').get(data.categoryId) as any;
      db.prepare(`
        INSERT INTO doubts (id, reference_code, category_id, handle, content, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)
      `).run(data.id, data.referenceCode, data.categoryId, data.handle, data.content, now, now);

      return {
        id: data.id,
        referenceCode: data.referenceCode,
        categoryName: category?.name,
        handle: data.handle,
        status: 'pending',
        createdAt: now,
      };
    }
  },

  // 5. Get User by Username (for Auth)
  async getUserByUsername(username: string) {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('users')
        .select('id, username, password_hash, display_name, role')
        .ilike('username', username)
        .maybeSingle();

      if (error) throw error;
      return data;
    } else {
      const db = getDb();
      return db.prepare('SELECT id, username, password_hash, display_name, role FROM users WHERE username = ? COLLATE NOCASE').get(username) as any;
    }
  },

  // 6. Admin Triage Queue
  async getTriageDoubts(options: { status?: string; category?: string | null; search?: string | null }) {
    const { status = 'all', category, search } = options;

    if (isSupabaseConfigured) {
      const supabase = getSupabase();

      // Counts query
      const { data: allDoubts } = await supabase.from('doubts').select('status');
      const counts = {
        total: allDoubts?.length || 0,
        pending: allDoubts?.filter((d: any) => d.status === 'pending').length || 0,
        answered: allDoubts?.filter((d: any) => d.status === 'answered').length || 0,
        clarification_needed: allDoubts?.filter((d: any) => d.status === 'clarification_needed').length || 0,
        flagged: allDoubts?.filter((d: any) => d.status === 'flagged').length || 0,
      };

      let query = supabase
        .from('doubts')
        .select(`
          id, reference_code, handle, content, status, category_id, created_at, updated_at,
          categories ( name, slug ),
          responses ( id, content, created_at, users ( display_name ) )
        `)
        .order('created_at', { ascending: false });

      if (status !== 'all') {
        query = query.eq('status', status);
      }
      if (category && category !== 'all') {
        query = query.or(`slug.eq.${category},id.eq.${category}`, { foreignTable: 'categories' });
      }
      if (search && search.trim().length > 0) {
        query = query.or(`content.ilike.%${search.trim()}%,reference_code.ilike.%${search.trim()}%,handle.ilike.%${search.trim()}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      const formatted = (data || []).map((r: any) => {
        const resp = Array.isArray(r.responses) ? r.responses[0] : r.responses;
        return {
          id: r.id,
          reference_code: r.reference_code,
          handle: r.handle,
          content: r.content,
          status: r.status,
          category_id: r.category_id,
          category_name: r.categories?.name,
          created_at: r.created_at,
          updated_at: r.updated_at,
          response: resp
            ? {
                id: resp.id,
                content: resp.content,
                mentor_name: resp.users?.display_name || 'Mentor',
                created_at: resp.created_at,
              }
            : null,
        };
      });

      return { doubts: formatted, counts };
    } else {
      const db = getDb();
      let query = `
        SELECT 
          d.id,
          d.reference_code,
          d.handle,
          d.content,
          d.status,
          d.category_id,
          d.created_at,
          d.updated_at,
          c.name AS category_name,
          r.id AS response_id,
          r.content AS response_content,
          r.created_at AS response_created_at,
          u.display_name AS mentor_name
        FROM doubts d
        JOIN categories c ON d.category_id = c.id
        LEFT JOIN responses r ON d.id = r.doubt_id
        LEFT JOIN users u ON r.mentor_id = u.id
        WHERE 1=1
      `;
      const params: any[] = [];
      if (status !== 'all') {
        query += ` AND d.status = ?`;
        params.push(status);
      }
      if (category && category !== 'all') {
        query += ` AND (c.slug = ? OR c.id = ?)`;
        params.push(category, category);
      }
      if (search && search.trim().length > 0) {
        query += ` AND (d.content LIKE ? OR d.reference_code LIKE ? OR d.handle LIKE ?)`;
        const term = `%${search.trim()}%`;
        params.push(term, term, term);
      }
      query += ` ORDER BY d.created_at DESC`;

      const rows = db.prepare(query).all(...params) as any[];
      const counts = db.prepare(`
        SELECT 
          count(*) as total,
          sum(case when status = 'pending' then 1 else 0 end) as pending,
          sum(case when status = 'answered' then 1 else 0 end) as answered,
          sum(case when status = 'clarification_needed' then 1 else 0 end) as clarification_needed,
          sum(case when status = 'flagged' then 1 else 0 end) as flagged
        FROM doubts
      `).get() as any;

      const formatted = rows.map((r) => ({
        id: r.id,
        reference_code: r.reference_code,
        handle: r.handle,
        content: r.content,
        status: r.status,
        category_id: r.category_id,
        category_name: r.category_name,
        created_at: r.created_at,
        updated_at: r.updated_at,
        response: r.response_content
          ? {
              id: r.response_id,
              content: r.response_content,
              mentor_name: r.mentor_name || 'Mentor',
              created_at: r.response_created_at,
            }
          : null,
      }));

      return { doubts: formatted, counts };
    }
  },

  // 7. Respond to Doubt
  async respondToDoubt(data: {
    doubtId: string;
    content: string;
    status: 'answered' | 'clarification_needed';
    mentorId: string;
  }) {
    const now = new Date().toISOString();

    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { error: updateDoubtErr } = await supabase
        .from('doubts')
        .update({ status: data.status, updated_at: now })
        .eq('id', data.doubtId);

      if (updateDoubtErr) {
        console.error('[Supabase update doubt error]:', updateDoubtErr);
        throw updateDoubtErr;
      }

      // Check existing response
      const { data: existingResp, error: fetchRespErr } = await supabase
        .from('responses')
        .select('id')
        .eq('doubt_id', data.doubtId)
        .maybeSingle();

      if (fetchRespErr) {
        console.error('[Supabase check response error]:', fetchRespErr);
        throw fetchRespErr;
      }

      if (existingResp) {
        const { error: updateRespErr } = await supabase
          .from('responses')
          .update({
            mentor_id: data.mentorId,
            content: data.content,
            updated_at: now,
          })
          .eq('id', existingResp.id);

        if (updateRespErr) {
          console.error('[Supabase update response error]:', updateRespErr);
          throw updateRespErr;
        }
      } else {
        const { error: insertRespErr } = await supabase
          .from('responses')
          .insert({
            id: 'resp-' + crypto.randomUUID(),
            doubt_id: data.doubtId,
            mentor_id: data.mentorId,
            content: data.content,
            created_at: now,
            updated_at: now,
          });

        if (insertRespErr) {
          console.error('[Supabase insert response error]:', insertRespErr);
          throw insertRespErr;
        }
      }
    } else {
      const db = getDb();
      db.prepare(`UPDATE doubts SET status = ?, updated_at = ? WHERE id = ?`).run(data.status, now, data.doubtId);

      const existingResp = db.prepare('SELECT id FROM responses WHERE doubt_id = ?').get(data.doubtId) as any;
      if (existingResp) {
        db.prepare(`UPDATE responses SET mentor_id = ?, content = ?, updated_at = ? WHERE id = ?`).run(
          data.mentorId,
          data.content,
          now,
          existingResp.id
        );
      } else {
        const responseId = 'resp-' + crypto.randomUUID();
        db.prepare(`INSERT INTO responses (id, doubt_id, mentor_id, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`).run(
          responseId,
          data.doubtId,
          data.mentorId,
          data.content,
          now,
          now
        );
      }
    }
  },

  // 8. Toggle Flag Doubt
  async toggleFlagDoubt(doubtId: string, nextStatus: 'pending' | 'flagged') {
    const now = new Date().toISOString();

    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { error } = await supabase
        .from('doubts')
        .update({ status: nextStatus, updated_at: now })
        .eq('id', doubtId);

      if (error) throw error;
    } else {
      const db = getDb();
      db.prepare(`UPDATE doubts SET status = ?, updated_at = ? WHERE id = ?`).run(nextStatus, now, doubtId);
    }
  },

  // 9. Analytics
  async getAnalytics() {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data: allDoubts } = await supabase.from('doubts').select('id, status, category_id, created_at');
      const { data: allResponses } = await supabase.from('responses').select('doubt_id, created_at');
      const { data: allCategories } = await supabase.from('categories').select('id, name');

      const total = allDoubts?.length || 0;
      const answered = allDoubts?.filter((d: any) => d.status === 'answered').length || 0;
      const pending = allDoubts?.filter((d: any) => d.status === 'pending').length || 0;
      const clarification = allDoubts?.filter((d: any) => d.status === 'clarification_needed').length || 0;
      const flagged = allDoubts?.filter((d: any) => d.status === 'flagged').length || 0;
      const resolutionRate = total > 0 ? Math.round((answered / total) * 100) : 0;

      // Turnaround
      let totalMinutes = 0;
      let turnaroundCount = 0;
      if (allDoubts && allResponses) {
        const respMap = new Map<string, string>(allResponses.map((r: any) => [r.doubt_id, r.created_at]));
        for (const d of allDoubts) {
          if (d.status === 'answered' && respMap.has(d.id)) {
            const respTime = respMap.get(d.id);
            if (respTime) {
              const diff = (new Date(respTime).getTime() - new Date(d.created_at).getTime()) / 60000;
              if (diff > 0) {
                totalMinutes += diff;
                turnaroundCount++;
              }
            }
          }
        }
      }
      const avgTurnaroundMinutes = turnaroundCount > 0 ? Math.round(totalMinutes / turnaroundCount) : 0;

      // Category breakdown
      const catCountMap = new Map<string, number>();
      for (const d of allDoubts || []) {
        catCountMap.set(d.category_id, (catCountMap.get(d.category_id) || 0) + 1);
      }

      const categoryStats = (allCategories || []).map((cat: any) => {
        const count = catCountMap.get(cat.id) || 0;
        return {
          category_id: cat.id,
          category_name: cat.name,
          count,
          percentage: total > 0 ? Math.round((count / total) * 100) : 0,
        };
      });

      return {
        totalQueries: total,
        pendingQueries: pending,
        answeredQueries: answered,
        clarificationQueries: clarification,
        flaggedQueries: flagged,
        resolutionRate,
        avgTurnaroundMinutes,
        avgTurnaroundHours: (avgTurnaroundMinutes / 60).toFixed(1),
        categoryDistribution: categoryStats,
      };
    } else {
      const db = getDb();
      const statusCounts = db.prepare(`
        SELECT 
          count(*) as total,
          sum(case when status = 'pending' then 1 else 0 end) as pending,
          sum(case when status = 'answered' then 1 else 0 end) as answered,
          sum(case when status = 'clarification_needed' then 1 else 0 end) as clarification_needed,
          sum(case when status = 'flagged' then 1 else 0 end) as flagged
        FROM doubts
      `).get() as any;

      const total = statusCounts.total || 0;
      const answered = statusCounts.answered || 0;
      const pending = statusCounts.pending || 0;
      const clarification = statusCounts.clarification_needed || 0;
      const flagged = statusCounts.flagged || 0;
      const resolutionRate = total > 0 ? Math.round((answered / total) * 100) : 0;

      const turnaround = db.prepare(`
        SELECT avg((julianday(r.created_at) - julianday(d.created_at)) * 24 * 60) as avg_minutes
        FROM responses r
        JOIN doubts d ON r.doubt_id = d.id
        WHERE d.status = 'answered'
      `).get() as any;

      const avgTurnaroundMinutes = turnaround?.avg_minutes ? Math.round(turnaround.avg_minutes) : 0;

      const catDistribution = db.prepare(`
        SELECT c.id as category_id, c.name as category_name, count(d.id) as count
        FROM categories c
        LEFT JOIN doubts d ON c.id = d.category_id
        GROUP BY c.id, c.name
        ORDER BY count DESC
      `).all() as any[];

      const categoryStats = catDistribution.map((c) => ({
        category_id: c.category_id,
        category_name: c.category_name,
        count: c.count,
        percentage: total > 0 ? Math.round((c.count / total) * 100) : 0,
      }));

      return {
        totalQueries: total,
        pendingQueries: pending,
        answeredQueries: answered,
        clarificationQueries: clarification,
        flaggedQueries: flagged,
        resolutionRate,
        avgTurnaroundMinutes,
        avgTurnaroundHours: (avgTurnaroundMinutes / 60).toFixed(1),
        categoryDistribution: categoryStats,
      };
    }
  },
};
