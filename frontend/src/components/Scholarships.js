import React, { useState, useEffect } from 'react';
import { getAllScholarships } from '../services/scholarshipService';

function Scholarships() {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchScholarships = async () => {
      try {
        const data = await getAllScholarships();
        setScholarships(data);
        setLoading(false);
      } catch (err) {
        setError(err);
        setLoading(false);
      }
    };

    fetchScholarships();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div className="scholarships-container">
      <h1>Scholarships</h1>
      {scholarships.map(scholarship => (
        <div key={scholarship.id} className="card">
          <h2>{scholarship.name}</h2>
          <p>Type: {scholarship.type}</p>
          <p>University: {scholarship.University.name}</p>
        </div>
      ))}
    </div>
  );
}

export default Scholarships;