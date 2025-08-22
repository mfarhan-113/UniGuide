import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';

function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <h1>Welcome to <span>UniGuide</span></h1>
          <p className="hero-subtitle">Your ultimate guide to universities, programs, and scholarships</p>
          <div className="hero-cta">
            {isAuthenticated ? (
              <Link to="/chatbot" className="cta-button primary">Start Using Chatbot <span className="arrow">→</span></Link>
            ) : (
              <Link to="/login" className="cta-button primary">Login to Use Chatbot <span className="arrow">→</span></Link>
            )}
            <Link to="/universities" className="cta-button secondary">Explore Universities <span className="arrow">→</span></Link>
          </div>
          
          {/* <div className="student-info">
            <div className="student-avatars">
              <div className="avatar-group">
                <div className="student-avatar" aria-label="Student">S</div>
                <div className="student-avatar" aria-label="Student">A</div>
                <div className="student-avatar" aria-label="Student">M</div>
              </div>
            </div>
            <div className="student-count">
              <span className="count">2k+</span> Students
              <span className="caption">Join Our Platform</span>
            </div>
          </div> */}
        </div>
      </section>

      <section className="features-section">
        <h2 className="section-title">What We Offer</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>AI Chatbot</h3>
            <p>Get personalized university recommendations based on your preferences and qualifications.</p>
            <Link to="/chatbot" className="feature-link">Try Chatbot</Link>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🏛️</div>
            <h3>Universities</h3>
            <p>Browse universities from around the world with detailed information about their programs.</p>
            <Link to="/universities" className="feature-link">View Universities</Link>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🎓</div>
            <h3>Programs</h3>
            <p>Explore various academic programs and find the perfect match for your career goals.</p>
            <Link to="/programs" className="feature-link">Discover Programs</Link>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">💰</div>
            <h3>Scholarships</h3>
            <p>Find scholarships to help fund your education and achieve your academic dreams.</p>
            <Link to="/scholarships" className="feature-link">Find Scholarships</Link>
          </div>
        </div>
      </section>

      <section className="info-section">
        <div className="info-content">
          <h2 className="section-title">Why Choose UniGuide?</h2>
          <p>UniGuide provides comprehensive information about universities, programs, and scholarships to help you make informed decisions about your education. Our AI-powered chatbot offers personalized recommendations based on your preferences, qualifications, and goals.</p>
          
          <div className="info-stats">
            <div className="stat-item">
              <span className="stat-number">10+</span>
              <span className="stat-label">Universities</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">4+</span>
              <span className="stat-label">Programs</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">30+</span>
              <span className="stat-label">Scholarships</span>
            </div>
          </div>
          
          <div className="info-features">
            {/* <div className="info-feature">✓ Expert Trainers</div> */}
            <div className="info-feature">✓ Personalized Recommendations</div>
            <div className="info-feature">✓ Comprehensive Database</div>
            <div className="info-feature">✓ User-Friendly Interface</div>
          </div>
          
          {/* <Link to="/about" className="more-about-link">More About <span className="arrow">→</span></Link> */}
        </div>
      </section>
      
      <section className="cta-section">
        <h2>Ready to find your perfect university?</h2>
        <p>Start using our AI chatbot to get personalized recommendations.</p>
        {isAuthenticated ? (
          <Link to="/chatbot" className="cta-button primary">Start Chatbot <span className="arrow">→</span></Link>
        ) : (
          <div className="cta-buttons">
            <Link to="/signup" className="cta-button primary">Sign Up Now <span className="arrow">→</span></Link>
            <Link to="/login" className="cta-button secondary">Login <span className="arrow">→</span></Link>
          </div>
        )}
      </section>
      
      <section className="stats-section">
        <div className="stats-container">
          <div className="stat-box">
            <div className="stat-icon">🏛️</div>
            <div className="stat-content">
              <h3>10+ Universities</h3>
              <p>Detailed information & resources</p>
            </div>
          </div>
          
          <div className="stat-box">
            <div className="stat-icon">👨‍🏫</div>
            <div className="stat-content">
              <h3>Expert Guidance</h3>
              <p>Personalized recommendations</p>
            </div>
          </div>
          
          <div className="stat-box">
            <div className="stat-icon">🎓</div>
            <div className="stat-content">
              <h3>Multiple Programs</h3>
              <p>Find your perfect match</p>
            </div>
          </div>
          
          <div className="stat-box">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <h3>Scholarship Info</h3>
              <p>Fund your education</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;