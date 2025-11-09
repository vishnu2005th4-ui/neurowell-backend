import { supabase } from '../lib/supabase'

export async function saveJournalEntry({ userId, date, mood, notes }){
  try{
    const { error } = await supabase.from('journal_entries').upsert({ user_id: userId, date, mood, notes }, { onConflict: 'user_id,date' })
    if(error) throw error
    return { ok: true }
  }catch(err){
    return { ok: false, error: err.message }
  }
}

export async function listRecentEntries(userId, limit=10){
  try{
    const { data, error } = await supabase.from('journal_entries').select('date,mood,notes').eq('user_id', userId).order('date', { ascending: false }).limit(limit)
    if(error) throw error
    return { ok: true, data }
  }catch(err){
    return { ok: false, error: err.message, data: [] }
  }
}


