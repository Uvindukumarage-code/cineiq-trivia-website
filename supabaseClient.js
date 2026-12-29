import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_...';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

export async function saveQuizMarks({ userId = null, guestName = null, genre, score, totalQuestions }) {
  const safeTotal = Math.max(1, Number(totalQuestions) || 1);
  const safeScore = Math.min(safeTotal, Math.max(0, Number(score) || 0));

  const { data, error } = await supabase
    .from('quiz_attempts')
    .insert({
      user_id: userId,
      guest_name: userId ? null : (guestName?.trim() || 'Anonymous'),
      genre,
      score: safeScore,
      total_questions: safeTotal,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getLeaderboard(genre) {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('player, genre, best_score, attempts')
    .eq('genre', genre)
    .order('best_score', { ascending: false })
    .limit(10);

  if (error) throw error;
  return data ?? [];
}