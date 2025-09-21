import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

const Profile = ({ user, token }) => {
  const navigate = useNavigate();

  const handleBackToHome = () => {
    navigate('/');
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <button 
          className="back-button"
          onClick={handleBackToHome}
          title="Back to Home"
        >
          ← Back to Home
        </button>
      </div>
      
      <div className="profile-content">
        <h2>Profile Page</h2>
        <div className="profile-info">
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Token Status:</strong> {token ? 'Present' : 'Not found'}</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
