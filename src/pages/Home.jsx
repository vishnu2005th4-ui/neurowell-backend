import { Link } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home-page">
      <header className="hero-section">
        <div className="container">
          <div className="hero-content">
            <h1>Your Mental Wellness Companion</h1>
            <p className="hero-lead">
              Track your mood, get personalized insights, and build healthy mental habits with AI-powered support.
            </p>
            <div className="cta-buttons">
              <Link 
                to={user ? "/app/journal" : "/login"} 
                className="btn btn-primary btn-large"
              >
                {user ? 'Open Journal' : 'Get Started — It\'s Free'}
              </Link>
              <a href="#features" className="btn btn-ghost btn-large">
                Learn More
              </a>
            </div>
            <p className="trust-badge">
              Trusted by professionals · Privacy-first · HIPAA-aware
            </p>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="app-preview">
              <svg width="480" height="320" viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="480" height="320" rx="24" fill="#f5f8ff" />
                <circle cx="120" cy="120" r="60" fill="#e6f0ff" />
                <rect x="200" y="80" width="200" height="40" rx="12" fill="#dbe9ff" />
                <rect x="200" y="140" width="160" height="24" rx="8" fill="#eef6ff" />
                <rect x="40" y="220" width="400" height="60" rx="16" fill="#ffffff" stroke="#e7eefc" />
              </svg>
            </div>
          </div>
        </div>
      </header>

      <section id="features" className="features-section">
        <div className="container">
          <h2>Key Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📝</div>
              <h3>Daily Mood Journal</h3>
              <p>Track your emotional wellbeing with guided check-ins and personalized insights.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🤖</div>
              <h3>AI Chat Support</h3>
              <p>Get 24/7 emotional support and coping strategies from our AI companion.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Progress Analytics</h3>
              <p>Visualize your mental health journey with detailed trends and patterns.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Privacy First</h3>
              <p>Your data is encrypted and secured with enterprise-grade protection.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <h2>Start Your Mental Wellness Journey</h2>
          <p>Join thousands of users who've improved their mental wellbeing with NeuroWell.</p>
          <Link 
            to={user ? "/app/journal" : "/login"}
            className="btn btn-primary btn-large"
          >
            {user ? 'Open Journal' : 'Get Started Now'}
          </Link>
        </div>
      </section>
    </div>
  );
}