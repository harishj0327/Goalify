import React, { useState } from 'react';
import { X } from 'lucide-react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';

const GoalModal = ({ isOpen, onClose, onGoalAdded }) => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Fitness',
    deadline: '',
    targetValue: '',
  });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const docRef = await addDoc(collection(db, "goals"), {
        userId: currentUser.uid,
        title: formData.title,
        category: formData.category,
        deadline: new Date(formData.deadline).toISOString(),
        targetValue: Number(formData.targetValue),
        currentValue: 0,
        createdAt: new Date().toISOString(),
        logs: []
      });
      
      onGoalAdded({ id: docRef.id, ...formData, currentValue: 0, logs: [], targetValue: Number(formData.targetValue) });
      setFormData({ title: '', category: 'Fitness', deadline: '', targetValue: '' });
      onClose();
    } catch (err) {
      console.error("Error creating goal: ", err);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-bold dark:text-white">Create New Goal</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Goal Title</label>
              <input 
                required 
                type="text" 
                placeholder="e.g. Run 100 km" 
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-3 outline-none focus:ring-2 focus:ring-brand-500 dark:text-gray-100"
                value={formData.title} 
                onChange={(e) => setFormData({...formData, title: e.target.value})} 
              />
            </div>
            
            <div className="flex gap-4">
              <div className="flex-1">
                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                 <select 
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-3 outline-none focus:ring-2 focus:ring-brand-500 dark:text-gray-100"
                    value={formData.category} 
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                 >
                   <option>Fitness</option>
                   <option>Study</option>
                   <option>Savings</option>
                   <option>Skills</option>
                   <option>Health</option>
                 </select>
              </div>
              <div className="flex-1">
                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deadline</label>
                 <input 
                    required 
                    type="date" 
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-3 outline-none focus:ring-2 focus:ring-brand-500 dark:text-gray-100"
                    value={formData.deadline} 
                    onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                 />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Value</label>
              <div className="flex items-center gap-2">
                 <input 
                    required 
                    type="number" 
                    min="1"
                    placeholder="e.g. 100" 
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-3 outline-none focus:ring-2 focus:ring-brand-500 dark:text-gray-100"
                    value={formData.targetValue} 
                    onChange={(e) => setFormData({...formData, targetValue: e.target.value})}
                 />
              </div>
            </div>

            <button 
              disabled={loading}
              type="submit" 
              className="w-full mt-6 bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 px-4 rounded-xl transition-colors shadow-lg shadow-brand-500/30"
            >
              {loading ? 'Adding Goal...' : 'Add Goal'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default GoalModal;
