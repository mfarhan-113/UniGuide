import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './PageStyles.css';

function ScholarshipsPage() {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchScholarships = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/scholarships');
        setScholarships(response.data);
        setError(null);
      } catch (error) {
        console.error('Error fetching scholarships:', error);
        setError('Failed to fetch scholarships. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchScholarships();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading scholarships...</p>
      </div>
    );
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Scholarships</h1>
      <p className="page-description">
        Discover scholarships offered by universities around the world. Click "Read More" to learn about eligibility requirements and application details.
      </p>
      
        {scholarships.length === 0 ? (
        <div className="no-data-message">No scholarships found.</div>
      ) : (
        <div className="card-grid">
          {scholarships.map((scholarship) => (
            <div key={scholarship.id} className="card">
              <div className="card-content">
                <h2 className="card-title">{scholarship.name}</h2>
                <p className="card-subtitle">
                  <strong>University:</strong> {scholarship.University?.name || 'Multiple Universities'}
                </p>
                <p className="card-text">
                  <strong>Type:</strong> {scholarship.type || 'Not specified'}
                </p>
                <div className="card-actions">
                  <a 
                    href={scholarship.sourceUrl || `https://www.google.com/search?q=${encodeURIComponent(scholarship.name)}+scholarship`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn"
                  >
                    Read More
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
    </div>
  );
}

export default ScholarshipsPage;