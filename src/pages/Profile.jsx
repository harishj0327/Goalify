import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { User, Mail, Phone, Calendar, Save, Loader2 } from 'lucide-react';

const Profile = () => {
  const { currentUser } = useAuth();
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: currentUser?.email || '',
    createdAt: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!currentUser) return;
      try {
        const docRef = doc(db, 'users', currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfileData(prev => ({ ...prev, ...data }));
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      }
      setLoading(false);
    };
    fetchProfile();
  }, [currentUser]);

  const handleChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        phone: profileData.phone,
      });
      setIsEditing(false);
    } catch (err) {
      console.error("Error updating profile:", err);
    }
    setSaving(false);
  };

  if (loading) return <div className="p-8 flex justify-center mt-20"><Loader2 className="animate-spin text-brand-500 border" size={40} /></div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
          <User className="text-brand-500" size={32} />
          Your Profile
        </h1>
        <p className="text-gray-500 dark:text-gray-400">Manage your personal information</p>
      </header>

      <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
        
        <div className="flex justify-between items-center mb-8 border-b border-gray-100 dark:border-gray-700 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-brand-100 dark:bg-brand-900/40 rounded-full flex items-center justify-center text-brand-600 dark:text-brand-400 text-3xl font-bold uppercase ring-4 ring-white dark:ring-gray-800 shadow-md">
               {profileData.firstName?.charAt(0) || currentUser?.email?.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {profileData.firstName} {profileData.lastName}
              </h2>
              <p className="text-gray-500 dark:text-gray-400">Goalify Member</p>
            </div>
          </div>
          <button 
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            disabled={saving}
            className={`px-6 py-2 rounded-xl font-semibold transition-colors flex items-center gap-2 shadow-sm ${
              isEditing ? 'bg-brand-500 text-white hover:bg-brand-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {isEditing ? (saving ? 'Saving...' : <><Save size={18}/> Save Changes</>) : 'Edit Profile'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
             <div>
               <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">First Name</label>
               {isEditing ? (
                 <input 
                   name="firstName"
                   value={profileData.firstName}
                   onChange={handleChange}
                   className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl p-3 outline-none focus:ring-2 focus:ring-brand-500 text-gray-900 dark:text-white transition-all shadow-sm"
                 />
               ) : (
                 <p className="text-lg font-medium text-gray-900 dark:text-white py-2">{profileData.firstName}</p>
               )}
             </div>

             <div>
               <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">Mobile Number</label>
               {isEditing ? (
                 <input 
                   name="phone"
                   value={profileData.phone}
                   onChange={handleChange}
                   className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl p-3 outline-none focus:ring-2 focus:ring-brand-500 text-gray-900 dark:text-white transition-all shadow-sm"
                 />
               ) : (
                 <p className="text-lg font-medium text-gray-900 dark:text-white py-2 flex items-center gap-2">
                   <Phone size={18} className="text-gray-400" />
                   {profileData.phone || 'Not provided'}
                 </p>
               )}
             </div>
          </div>

          <div className="space-y-6">
             <div>
               <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">Last Name</label>
               {isEditing ? (
                 <input 
                   name="lastName"
                   value={profileData.lastName}
                   onChange={handleChange}
                   className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl p-3 outline-none focus:ring-2 focus:ring-brand-500 text-gray-900 dark:text-white transition-all shadow-sm"
                 />
               ) : (
                 <p className="text-lg font-medium text-gray-900 dark:text-white py-2">{profileData.lastName}</p>
               )}
             </div>

             <div>
               <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">Email Address (Read-only)</label>
               <p className="text-lg font-medium text-gray-900 dark:text-white py-2 flex items-center gap-2 opacity-70">
                 <Mail size={18} className="text-gray-400" />
                 {profileData.email}
               </p>
             </div>
          </div>
        </div>

        {profileData.createdAt && (
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
             <Calendar size={16} />
             Member since {new Date(profileData.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
