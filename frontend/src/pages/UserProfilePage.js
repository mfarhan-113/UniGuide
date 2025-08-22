import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './PageStyles.css';

const UserProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="page-container">
      <div className="profile-container">
        <h1 className="page-title">User Profile</h1>
        
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2 className="profile-name">{user?.name || 'User'}</h2>
          </div>
          
          <div className="profile-details">
            <div className="profile-detail">
              <span className="detail-label">Email:</span>
              <span className="detail-value">{user?.email || 'No email provided'}</span>
            </div>
            
            <div className="profile-detail">
              <span className="detail-label">Account ID:</span>
              <span className="detail-value">{user?.id || 'Unknown'}</span>
            </div>
          </div>
          
          <div className="profile-actions">
            <button 
              className="btn btn-outline"
              onClick={() => navigate('/chatbot')}
            >
              Go to Chatbot
            </button>
            <button 
              className="btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfilePage; 