import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ChatbotPage from './pages/ChatbotPage';
import UniversitiesPage from './pages/UniversitiesPage';
import ProgramsPage from './pages/ProgramsPage';
import ScholarshipsPage from './pages/ScholarshipsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import UserProfilePage from './pages/UserProfilePage';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import './App.css';

// Header component with conditional rendering based on auth state
function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="app-header">
      <div className="logo">
        <Link to="/">UniGuide</Link>
      </div>
      <nav className="main-nav">
        <ul>
          <li><Link to="/" className={location.pathname === '/' ? 'highlight' : ''}>Home</Link></li>
          <li><Link to="/universities" className={location.pathname === '/universities' ? 'highlight' : ''}>Universities</Link></li>
          <li><Link to="/programs" className={location.pathname === '/programs' ? 'highlight' : ''}>Programs</Link></li>
          <li><Link to="/scholarships" className={location.pathname === '/scholarships' ? 'highlight' : ''}>Scholarships</Link></li>
          <li><Link to="/chatbot" className={location.pathname === '/chatbot' ? 'highlight' : ''}>Chatbot</Link></li>
        </ul>
      </nav>
      <div className="auth-links">
        {isAuthenticated ? (
          <div className="user-menu">
            <div className="user-icon">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="user-dropdown">
              <div className="user-dropdown-name">{user?.name}</div>
              <Link to="/profile" className="user-dropdown-item">My Profile</Link>
              <div 
                className="user-dropdown-item logout"
                onClick={handleLogout}
              >
                Logout
              </div>
            </div>
          </div>
        ) : (
          <>
            <Link to="/login" className="btn-login">Login</Link>
            <Link to="/signup" className="btn-signup"><span>Sign Up</span></Link>
          </>
        )}
      </div>
    </header>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route
              path="*"
              element={
                <>
                  <Header />
                  <main className="app-content">
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/signup" element={<SignupPage />} />
                      <Route path="/universities" element={<UniversitiesPage />} />
                      <Route path="/programs" element={<ProgramsPage />} />
                      <Route path="/scholarships" element={<ScholarshipsPage />} />
                      <Route path="/profile" element={
                        <ProtectedRoute>
                          <UserProfilePage />
                        </ProtectedRoute>
                      } />
                      <Route path="/chatbot" element={
                        <ProtectedRoute>
                          <ChatbotPage />
                        </ProtectedRoute>
                      } />
                    </Routes>
                  </main>
                  
                  <footer className="app-footer">
                    <p>&copy; {new Date().getFullYear()} UniGuide. All rights reserved.</p>
                  </footer>
                </>
              }
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;