import { useState } from 'react';
import Page from '../components/Page';

const resources = [
  {
    id: 1,
    title: 'Understanding Anxiety',
    category: 'Anxiety',
    type: 'Article',
    icon: '📖',
    description: 'Learn about anxiety symptoms, causes, and coping strategies',
    link: 'https://www.nimh.nih.gov/health/topics/anxiety-disorders',
    readTime: '5 min read'
  },
  {
    id: 2,
    title: 'Managing Stress',
    category: 'Stress',
    type: 'Article',
    icon: '🧘',
    description: 'Practical techniques for managing daily stress',
    link: 'https://www.mayoclinic.org/healthy-lifestyle/stress-management/in-depth/stress-management/art-20044151',
    readTime: '7 min read'
  },
  {
    id: 3,
    title: 'Sleep Hygiene Guide',
    category: 'Sleep',
    type: 'Guide',
    icon: '😴',
    description: 'Tips for better sleep and restful nights',
    link: 'https://www.cdc.gov/sleep/about_sleep/sleep_hygiene.html',
    readTime: '10 min read'
  },
  {
    id: 4,
    title: 'Mindfulness Basics',
    category: 'Mindfulness',
    type: 'Article',
    icon: '🧠',
    description: 'Introduction to mindfulness and meditation practices',
    link: 'https://www.mindful.org/meditation/mindfulness-getting-started/',
    readTime: '6 min read'
  },
  {
    id: 5,
    title: 'Building Resilience',
    category: 'Resilience',
    type: 'Article',
    icon: '💪',
    description: 'Develop mental strength and bounce back from challenges',
    link: 'https://www.apa.org/topics/resilience',
    readTime: '8 min read'
  },
  {
    id: 6,
    title: 'Crisis Support',
    category: 'Support',
    type: 'Resource',
    icon: '🆘',
    description: 'Emergency mental health resources and hotlines',
    link: 'https://988lifeline.org/',
    readTime: '2 min read'
  },
  {
    id: 7,
    title: 'Depression: Signs and Support',
    category: 'Support',
    type: 'Article',
    icon: '💙',
    description: 'Recognize signs of depression and find support resources',
    link: 'https://www.nimh.nih.gov/health/topics/depression',
    readTime: '9 min read'
  },
  {
    id: 8,
    title: 'Self-Care Strategies',
    category: 'Resilience',
    type: 'Guide',
    icon: '🌸',
    description: 'Practical self-care activities for mental wellness',
    link: 'https://www.nami.org/Your-Journey/Individuals-with-Mental-Illness/Taking-Care-of-Your-Body/8-Tips-for-Self-Care',
    readTime: '6 min read'
  },
];

const typeIcons = {
  'Article': '📄',
  'Guide': '📚',
  'Resource': '🔗',
  'Video': '🎥',
  'Podcast': '🎙️'
};

export default function Resources() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const categories = ['All', 'Anxiety', 'Stress', 'Sleep', 'Mindfulness', 'Resilience', 'Support'];

  const filtered = resources.filter(resource => {
    const matchesCategory = selectedCategory === 'All' || resource.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <Page title="Mental Health Resources">
      <div style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <input
            type="text"
            placeholder="Search resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              maxWidth: 400,
              padding: '12px 16px',
              border: '1px solid #ddd',
              borderRadius: 8,
              fontSize: 16,
              fontFamily: 'inherit'
            }}
          />
        </div>
        
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button
              key={cat}
              className={`btn ${selectedCategory === cat ? 'btn-primary' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="feature-card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', fontSize: 18 }}>No resources found.</p>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>
            Try adjusting your search or category filter.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {filtered.map(resource => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      )}

      <div className="feature-card" style={{ padding: 24, marginTop: 32, background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', border: 'none' }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'start' }}>
          <div style={{ fontSize: 32 }}>🆘</div>
          <div style={{ flex: 1 }}>
            <h3 style={{ marginTop: 0, marginBottom: 12, color: '#92400e' }}>Need Immediate Help?</h3>
            <p style={{ color: '#78350f', marginBottom: 16, lineHeight: 1.6 }}>
              If you're experiencing a mental health crisis, please reach out to:
            </p>
            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ padding: 12, background: 'rgba(255,255,255,0.7)', borderRadius: 8 }}>
                <strong style={{ color: '#78350f' }}>National Suicide Prevention Lifeline:</strong>
                <span style={{ color: '#92400e', marginLeft: 8, fontSize: 18, fontWeight: 'bold' }}>988</span>
              </div>
              <div style={{ padding: 12, background: 'rgba(255,255,255,0.7)', borderRadius: 8 }}>
                <strong style={{ color: '#78350f' }}>Crisis Text Line:</strong>
                <span style={{ color: '#92400e', marginLeft: 8 }}>Text HOME to 741741</span>
              </div>
              <div style={{ padding: 12, background: 'rgba(255,255,255,0.7)', borderRadius: 8 }}>
                <strong style={{ color: '#78350f' }}>Emergency Services:</strong>
                <span style={{ color: '#92400e', marginLeft: 8, fontSize: 18, fontWeight: 'bold' }}>911</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}

function ResourceCard({ resource }) {
  return (
    <div className="feature-card" style={{ padding: 24, transition: 'transform 0.2s, box-shadow 0.2s' }}>
      <div style={{ display: 'flex', gap: 20, alignItems: 'start' }}>
        <div style={{ 
          fontSize: 40, 
          width: 60, 
          height: 60, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: 'linear-gradient(135deg, var(--brand) 0%, #e6f0ff 100%)',
          borderRadius: 12,
          flexShrink: 0
        }}>
          {resource.icon}
        </div>
        
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, fontSize: 20, color:'#000000' }}>{resource.title}</h3>
            <span style={{
              padding: '4px 10px',
              background: 'var(--brand)',
              color: 'white',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 600
            }}>
              {typeIcons[resource.type] || '📄'} {resource.type}
            </span>
            {resource.readTime && (
              <span style={{
                padding: '4px 10px',
                background: '#f0f0f0',
                color: 'var(--muted)',
                borderRadius: 6,
                fontSize: 12
              }}>
                ⏱️ {resource.readTime}
              </span>
            )}
          </div>
          
          <p style={{ color: 'var(--muted)', margin: '8px 0 16px', lineHeight: 1.6 }}>
            {resource.description}
          </p>
          
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{
              padding: '6px 12px',
              background: '#f0f0f0',
              borderRadius: 6,
              fontSize: 13,
              color: '#000000',
              fontWeight: 500
            }}>
              {resource.category}
            </span>
            
            <button 
              className="btn btn-primary"
              onClick={() => {
                if (resource.link && resource.link !== '#') {
                  window.open(resource.link, '_blank', 'noopener,noreferrer');
                } else {
                  alert('Resource link coming soon!');
                }
              }}
              style={{ marginLeft: 'auto' }}
            >
              Read More →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

