import React, { useState, useEffect } from 'react';
import { getAllPrograms } from '../services/programService';

function Programs() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const data = await getAllPrograms();
        setPrograms(data);
        setLoading(false);
      } catch (err) {
        setError(err);
        setLoading(false);
      }
    };

    fetchPrograms();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div className="programs-container">
      <h1>Programs</h1>
      {programs.map(program => (
        <div key={program.id} className="card">
          <h2>{program.name}</h2>
          <p>University: {program.University.name}</p>
        </div>
      ))}
    </div>
  );
}

export default Programs;