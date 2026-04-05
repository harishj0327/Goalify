import React, { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, User, LogOut, Sun, Moon, Target } from 'lucide-react';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';

const Sidebar = () => {
  const navigate = useNavigate();
  const [isDark, setIsDark] = React.useState(false);

  useEffect(() => {
    // Check local storage or system preference
    const darkModePref = localStorage.getItem('theme') === 'dark' || 
          (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setIsDark(darkModePref);
    if(darkModePref) document.documentElement.classList.add('dark');
  }, []);

  const toggleDarkMode = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <div className="w-64 h-full bg-white dark:bg-gray-800 shadow-xl border-r border-gray-100 dark:border-gray-700 flex flex-col transition-colors duration-300 z-10">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-brand-500 p-2 rounded-lg text-white">
          <Target size={24} />
        </div>
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-500 to-brand-700 dark:from-brand-400 dark:to-brand-200">
          Goalify
        </h1>
      </div>

      <nav className="flex-1 flex flex-col gap-2 px-4 mt-6">
        <NavLink 
          to="/dashboard" 
          className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-300 font-semibold' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>
        
        <NavLink 
          to="/profile" 
          className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-300 font-semibold' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
        >
          <User size={20} />
          <span>Profile</span>
        </NavLink>
      </nav>

      <div className="p-4 border-t border-gray-100 dark:border-gray-700 flex flex-col gap-2">
        <button 
          onClick={toggleDarkMode} 
          className="flex items-center gap-3 px-4 py-3 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors w-full"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        <button 
          onClick={handleLogout} 
          className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors w-full"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
