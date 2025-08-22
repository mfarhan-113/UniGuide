import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './PageStyles.css';

function ProgramsPage() {
  const [programs, setPrograms] = useState([]);
  const [filteredPrograms, setFilteredPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProgram, setSelectedProgram] = useState('');

  const programTypes = [
    'All Programs',
    'Data Science',
    'Computer Science',
    'Software Engineering',
    'Information Technology',
    'Artificial Intelligence',
    'Cyber Security'
  ];

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/programs');
        setPrograms(response.data);
        setFilteredPrograms(response.data);
        setError(null);
      } catch (error) {
        console.error('Error fetching programs:', error);
        setError('Failed to fetch programs. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPrograms();
  }, []);

  useEffect(() => {
    if (selectedProgram === '' || selectedProgram === 'All Programs') {
      setFilteredPrograms(programs);
    } else {
      const filtered = programs.filter(program => 
        program.name.toLowerCase().includes(selectedProgram.toLowerCase())
      );
      setFilteredPrograms(filtered);
    }
  }, [selectedProgram, programs]);

  const handleProgramFilter = (e) => {
    setSelectedProgram(e.target.value);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading programs...</p>
      </div>
    );
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="page-container">
      <h1 className="page-title">University Programs</h1>
      <p className="page-description">
        Browse programs offered by universities worldwide. Filter by program type and click "Get More Info" to visit the university's program page.
      </p>
      
      <div className="filter-container">
        <label htmlFor="program-filter">Filter by Program Type:</label>
        <select 
          id="program-filter" 
          value={selectedProgram} 
          onChange={handleProgramFilter}
          className="filter-dropdown"
        >
          {programTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>
      
      {filteredPrograms.length === 0 ? (
        <div className="no-data-message">No programs found for the selected filter.</div>
      ) : (
        <div className="card-grid">
          {filteredPrograms.map((program) => (
            <div key={program.id} className="card">
              <div className="card-content">
                <h2 className="card-title">{program.name}</h2>
                <p className="card-subtitle">
                  <strong>University:</strong> {program.University?.name || 'Not specified'}
                </p>
                <div className="card-actions">
                  <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(program.name)}+${encodeURIComponent(program.University?.name || '')}+program`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn"
                  >
                    Get More Info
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

export default ProgramsPage;