import { useState, useEffect } from 'react';
import { useAuth } from '../store/AuthContext';
import { saveJournalEntry, listRecentEntries } from '../api/journal';
import { analyzeText } from '../api/textAnalysis';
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
  const [textAnalysis, setTextAnalysis] = useState(null);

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
              onChange={e => {
                setNotes(e.target.value);
                // Analyze text as user types (debounced)
                if (e.target.value.trim().length > 10) {
                  const analysis = analyzeText(e.target.value);
                  setTextAnalysis(analysis);
                } else {
                  setTextAnalysis(null);
                }
              }}
              rows={5}
              placeholder="Write a few thoughts..."
              className="notes-area"
            />
          </label>
          
          {/* Text Analysis Results */}
          {textAnalysis && notes.trim().length > 10 && (
            <div style={{
              marginTop: 12,
              padding: 16,
              background: 'var(--surface)',
              borderRadius: 8,
              border: '1px solid var(--border)'
            }}>
              <h4 style={{ marginTop: 0, marginBottom: 12, fontSize: 14, fontWeight: 600 }}>
                📊 Text Analysis
              </h4>
              <div style={{ display: 'grid', gap: 12 }}>
                {/* Emotion Analysis */}
                <div style={{
                  padding: 12,
                  background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
                  borderRadius: 6,
                  border: '1px solid #0ea5e9'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <strong style={{ fontSize: 13 }}>Emotion:</strong>
                    <span style={{
                      padding: '4px 8px',
                      background: '#0ea5e9',
                      color: 'white',
                      borderRadius: 4,
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: 'capitalize'
                    }}>
                      {textAnalysis.emotion.emotion} ({textAnalysis.emotion.confidence}%)
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {Object.entries(textAnalysis.emotion.scores)
                      .filter(([_, score]) => parseFloat(score) > 5)
                      .sort(([_, a], [__, b]) => b - a)
                      .slice(0, 4)
                      .map(([emotion, score]) => (
                        <span key={emotion} style={{
                          padding: '2px 6px',
                          background: emotion === textAnalysis.emotion.emotion ? '#0ea5e9' : '#e0f2fe',
                          color: emotion === textAnalysis.emotion.emotion ? 'white' : '#666',
                          borderRadius: 4,
                          fontSize: 11,
                          textTransform: 'capitalize'
                        }}>
                          {emotion}: {parseFloat(score).toFixed(1)}%
                        </span>
                      ))}
                  </div>
                </div>
                
                {/* Wellness Analysis */}
                <div style={{
                  padding: 12,
                  background: textAnalysis.wellness.wellness === 'well' || textAnalysis.wellness.wellness === 'mostly_well'
                    ? '#dcfce7'
                    : textAnalysis.wellness.wellness === 'not_well' || textAnalysis.wellness.wellness === 'poor'
                    ? '#fee2e2'
                    : '#fef3c7',
                  borderRadius: 6,
                  border: `1px solid ${
                    textAnalysis.wellness.wellness === 'well' || textAnalysis.wellness.wellness === 'mostly_well'
                      ? '#22c55e'
                      : textAnalysis.wellness.wellness === 'not_well' || textAnalysis.wellness.wellness === 'poor'
                      ? '#ef4444'
                      : '#f59e0b'
                  }`
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <strong style={{ fontSize: 13 }}>Wellness:</strong>
                    <span style={{
                      padding: '4px 8px',
                      background: textAnalysis.wellness.wellness === 'well' || textAnalysis.wellness.wellness === 'mostly_well'
                        ? '#22c55e'
                        : textAnalysis.wellness.wellness === 'not_well' || textAnalysis.wellness.wellness === 'poor'
                        ? '#ef4444'
                        : '#f59e0b',
                      color: 'white',
                      borderRadius: 4,
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: 'capitalize'
                    }}>
                      {textAnalysis.wellness.wellness.replace('_', ' ')} ({textAnalysis.wellness.score}%)
                    </span>
                  </div>
                  {textAnalysis.wellness.indicators.length > 0 && (
                    <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>
                      <strong>Key indicators:</strong>{' '}
                      {textAnalysis.wellness.indicators.map((ind, i) => (
                        <span key={i} style={{
                          color: ind.type === 'positive' ? '#22c55e' : '#ef4444',
                          marginLeft: i > 0 ? 4 : 0
                        }}>
                          {i > 0 && ', '}
                          {ind.word}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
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


