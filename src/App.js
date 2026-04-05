import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Sidebar from './components/Sidebar';
import { AuthProvider, useAuth } from './context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useAuth();
  if (currentUser === undefined) return <div>Loading...</div>;
  if (!currentUser) {
    return <Login />;
  }
  return children; // For now we keep it simple, it might redirect otherwise but rendering Login is fine
};

function Layout() {
  const { currentUser } = useAuth();
  return (
    <div className="flex h-screen overflow-hidden dark:bg-gray-900">
      {currentUser && <Sidebar />}
      <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 transition-colors duration-300 relative">
         <Routes>
            <Route path="/" element={!currentUser ? <Login /> : <Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
         </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Layout />
    </AuthProvider>
  );
}

export default App;
