import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://useacerfxpnorpzohbwc.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_S38Xqj0lUkjgHwD5nimMug__WOJT-el';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

export async function saveQuizAttempt({ genre, score, totalQuestions, guestName }) {
  const { data: { user } } = await supabase.auth.getUser();

  const safeTotal = Math.max(1, Number(totalQuestions) || 1);
  const safeScore = Math.min(safeTotal, Math.max(0, Number(score) || 0));

  const payload = {
    user_id: user ? user.id : null,
    guest_name: user ? null : (guestName?.trim() || 'Anonymous'),
    genre,
    score: safeScore,
    total_questions: safeTotal
  };

  const { data, error } = await supabase
    .from('quiz_attempts')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchLeaderboard(genre = 'All') {
  let query = supabase
    .from('leaderboard')
    .select('player, genre, best_score, attempts')
    .order('best_score', { ascending: false })
    .limit(10);

  if (genre && genre !== 'All') {
    query = query.eq('genre', genre);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}