import { useState, useEffect } from 'react';
import { useAuth } from '../store/AuthContext';
import { saveJournalEntry, listRecentEntries } from '../api/journal';
import Page from '../components/Page';

function MoodEmoji({ value }) {
  const emojis = ['😢', '😕', '😐', '🙂', '😊'];
  return <span className="mood-emoji">{emojis[value - 1]}</span>;
}

function JournalEntry({ date, mood, notes }) {
  return (
    <div className="journal-entry">
      <div className="entry-header">
        <div className="entry-date">
          <span className="date-day">{new Date(date).toLocaleDateString('en-US', { day: 'numeric' })}</span>
          <span className="date-month">{new Date(date).toLocaleDateString('en-US', { month: 'short' })}</span>
        </div>
        <div className="entry-mood">
          <MoodEmoji value={mood} />
          <span className="mood-value">{mood}/5</span>
        </div>
      </div>
      {notes && <p className="entry-notes">{notes}</p>}
    </div>
  );
}

export default function MoodJournal() {
  const { user } = useAuth();
  const [mood, setMood] = useState(3);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const existing = JSON.parse(localStorage.getItem('journal') || '{}')[today];
    if (existing) {
      setMood(existing.mood);
      setNotes(existing.notes || '');
    }
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      if (user) {
        const res = await saveJournalEntry({ userId: user.id, date: today, mood, notes });
        if (!res.ok) console.warn('Supabase save failed, falling back to localStorage:', res.error);
      }
      const all = JSON.parse(localStorage.getItem('journal') || '{}');
      all[today] = { mood, notes, date: today };
      localStorage.setItem('journal', JSON.stringify(all));
      setSaved(true);
      setTimeout(() => setSaved(false), 1200);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page 
      title="Mood Journal"
      actions={
        <button 
          className={`btn btn-primary ${saving ? 'loading' : ''}`}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Entry'}
        </button>
      }
    >
      <div className="journal-form">
        <div className="mood-input">
          <label>
            <span className="input-label">How is your mood today?</span>
            <div className="mood-selector">
              <input 
                type="range" 
                min={1} 
                max={5} 
                value={mood} 
                onChange={e => setMood(parseInt(e.target.value))} 
                className="mood-slider"
              />
              <div className="mood-value">
                <MoodEmoji value={mood} />
                <span>{mood}/5</span>
              </div>
            </div>
          </label>
        </div>

        <div className="notes-input">
          <label>
            <span className="input-label">Notes</span>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={5}
              placeholder="Write a few thoughts..."
              className="notes-area"
            />
          </label>
        </div>
      </div>

      <History />
    </Page>
  );
}

function History() {
  const [items, setItems] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    async function loadEntries() {
      if (user) {
        const res = await listRecentEntries(user.id, 7);
        if (res.ok && res.data.length) {
          setItems(res.data);
          return;
        }
      }
      const all = JSON.parse(localStorage.getItem('journal') || '{}');
      const arr = Object.values(all).sort((a, b) => (a.date < b.date ? 1 : -1));
      setItems(arr);
    }
    loadEntries();
  }, [user]);

  if (!items.length) return null;

  return (
    <section className="journal-history">
      <h2>Recent Entries</h2>
      <div className="history-list">
        {items.slice(0, 7).map((entry) => (
          <JournalEntry key={entry.date} {...entry} />
        ))}
      </div>
    </section>
  );
}


