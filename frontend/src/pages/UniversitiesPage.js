import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './PageStyles.css';

const UniversitiesPage = () => {
    const [universities, setUniversities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchUniversities = async () => {
            try {
                setLoading(true);
                console.log('Fetching universities from:', axios.defaults.baseURL + '/api/universities');
                const response = await axios.get('/api/universities');
                
                // Log the exact data received to debug
                console.log('Universities data received:', JSON.stringify(response.data));
                
                // Map through universities to ensure correct budget display
                const universitiesWithBudget = response.data.map(university => {
                    console.log(`University ${university.name} has budget:`, university.budget);
                    return university;
                });
                
                setUniversities(universitiesWithBudget);
                setError(null);
            } catch (error) {
                console.error('Error fetching universities:', error);
                setError(
                  `Failed to fetch universities. ${error.message}. ` + 
                  `Status: ${error.response?.status}. ` +
                  `Details: ${JSON.stringify(error.response?.data || {})}`
                );
            } finally {
                setLoading(false);
            }
        };

        fetchUniversities();
    }, []);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading universities...</p>
            </div>
        );
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    return (
        <div className="page-container">
            <h1 className="page-title">Universities</h1>
            <p className="page-description">
                Explore universities from around the world. Click "Get Information" to learn more about each institution.
            </p>
            
            {!universities || universities.length === 0 ? (
                <div className="no-data-message">No universities found.</div>
            ) : (
                <div className="card-grid">
                    {universities.map((university) => {
                        console.log('Rendering university:', university.name, 'budget:', university.budget);
                        return (
                            <div key={university.id} className="card">
                                <div className="card-content">
                                    <h2 className="card-title">{university.name}</h2>
                                    <p className="card-text">
                                        <strong>Fee Range:</strong> PKR {university.budget || 'Not specified'} per semester
                                    </p>
                                    <div className="card-actions">
                                        <a 
                                            href={`https://www.google.com/search?q=${encodeURIComponent(university.name)}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            className="btn"
                                        >
                                            Get Information
                                        </a>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default UniversitiesPage;