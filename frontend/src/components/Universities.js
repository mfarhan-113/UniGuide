import React, { useState, useEffect } from 'react';
import { getAllUniversities } from '../services/universityService';

function Universities() {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUniversities = async () => {
      try {
        const data = await getAllUniversities();
        setUniversities(data);
        setLoading(false);
      } catch (err) {
        setError(err);
        setLoading(false);
      }
    };

    fetchUniversities();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div className="universities-container">
      <h1>Universities</h1>
      {universities.map(university => (
        <div key={university.id} className="card">
          <h2>{university.name}</h2>
          <p>Budget: {university.budget}</p>
          <p>Tier: {university.tier}</p>
        </div>
      ))}
    </div>
  );
}

export default Universities;