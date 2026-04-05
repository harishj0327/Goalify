import React, { useState, useEffect } from 'react';
import { Plus, Target, TrendingUp, Award, Flame, Clock } from 'lucide-react';
import { collection, query, where, onSnapshot, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import ProgressChart from '../components/ProgressChart';
import GoalModal from '../components/GoalModal';
import { calculateStreak } from '../utils/streak';
import { predictCompletionDays } from '../utils/prediction';

const Dashboard = () => {
  const { currentUser } = useAuth();
  const [goals, setGoals] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeGoal, setActiveGoal] = useState(null);
  const [updateValue, setUpdateValue] = useState('');
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);

  // Fetch Goals
  useEffect(() => {
    if (!currentUser) return;
    
    const q = query(collection(db, "goals"), where("userId", "==", currentUser.uid));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const goalsData = [];
      querySnapshot.forEach((doc) => {
        goalsData.push({ id: doc.id, ...doc.data() });
      });
      // Sort by creation date
      goalsData.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
      setGoals(goalsData);
      
      setActiveGoal(prev => {
        if (goalsData.length > 0 && !prev) {
          return goalsData[0];
        } else if (prev) {
          const updated = goalsData.find(g => g.id === prev.id);
          return updated ? updated : prev;
        }
        return prev;
      });
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleUpdateProgress = async (e) => {
    e.preventDefault();
    if (!activeGoal || !updateValue) return;
    
    const val = Number(updateValue);
    if (val <= 0) return;
    
    const newProgress = Math.min(activeGoal.currentValue + val, activeGoal.targetValue);
    const selectedDate = new Date(logDate);
    // If selected date is today, preserve actual current time, else set to noon of that day
    const isToday = selectedDate.toDateString() === new Date().toDateString();
    const finalDate = isToday ? new Date().toISOString() : new Date(selectedDate.setHours(12)).toISOString();

    const newLog = {
      date: finalDate,
      valueAdded: val,
      totalProgress: newProgress
    };

    try {
      await updateDoc(doc(db, "goals", activeGoal.id), {
        currentValue: newProgress,
        logs: arrayUnion(newLog)
      });
      setUpdateValue('');
    } catch (error) {
      console.error("Error updating progress:", error);
    }
  };

  // Compute metrics for active goal
  let currentStreak = 0;
  let predictionMsg = "Not enough data to predict";
  let chartLabels = [];
  let chartData = [];
  let completionPct = 0;

  if (activeGoal) {
    currentStreak = calculateStreak(activeGoal.logs || []);
    
    const daysLeft = predictCompletionDays(activeGoal.createdAt, activeGoal.targetValue, activeGoal.currentValue);
    if (activeGoal.currentValue >= activeGoal.targetValue) {
      predictionMsg = "Goal Completed! 🎉";
    } else if (daysLeft !== Infinity) {
      predictionMsg = `Estimated to finish in ${daysLeft} days`;
    }

    completionPct = Math.round((activeGoal.currentValue / activeGoal.targetValue) * 100) || 0;

    // Prepare chart data (last 7 logs)
    const logs = [...(activeGoal.logs || [])].sort((a,b) => new Date(a.date) - new Date(b.date));
    const recentLogs = logs.slice(-7);
    
    if (recentLogs.length > 0) {
      chartLabels = recentLogs.map(l => {
        const d = new Date(l.date);
        return `${d.getMonth()+1}/${d.getDate()}`;
      });
      chartData = recentLogs.map(l => l.totalProgress);
    } else {
      chartLabels = ['Start'];
      chartData = [0];
    }
  }

  // Calculate Badges (Beginner, Consistent, Champion)
  const completedGoalsCount = goals.filter(g => g.currentValue >= g.targetValue).length;
  const hasBeginnerBadge = goals.length > 0;
  const hasConsistentBadge = currentStreak >= 5;
  const hasChampionBadge = completedGoalsCount > 0;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Track your progress and stay motivated</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-500 hover:bg-brand-600 text-white px-5 py-3 rounded-xl font-semibold flex items-center gap-2 transition-colors shadow-lg shadow-brand-500/30"
        >
          <Plus size={20} />
          <span>New Goal</span>
        </button>
      </header>

      {goals.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <Target className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Goals Yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Create your first goal to start tracking progress.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400 px-6 py-2 rounded-xl font-semibold hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors"
          >
            Add an Active Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Visualizations */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            {/* Active Goal Overview */}
            {activeGoal && (
              <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Target size={120} className="text-brand-500" />
                </div>
                
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="inline-block px-3 py-1 bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-300 text-sm font-semibold rounded-lg mb-3">
                        {activeGoal.category}
                      </span>
                      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{activeGoal.title}</h2>
                    </div>
                  </div>

                  <div className="flex items-end gap-3 mb-8">
                    <span className="text-5xl font-bold text-gray-900 dark:text-white">{activeGoal.currentValue}</span>
                    <span className="text-xl text-gray-400 dark:text-gray-500 mb-1">/ {activeGoal.targetValue}</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3 mb-3 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-brand-400 to-brand-600 h-3 rounded-full transition-all duration-1000 ease-out relative" 
                      style={{ width: `${completionPct}%` }}
                    >
                      <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 font-medium">
                    <span>{completionPct}% Completed</span>
                    {activeGoal.deadline && <span>Due: {new Date(activeGoal.deadline).toLocaleDateString()}</span>}
                  </div>
                </div>
              </div>
            )}

            {/* Analytics Chart */}
            {activeGoal && (
               <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 h-[400px] flex flex-col">
                 <div className="flex items-center gap-3 mb-6">
                   <TrendingUp className="text-brand-500" />
                   <h3 className="text-xl font-bold text-gray-900 dark:text-white">Progress Timeline</h3>
                 </div>
                 <div className="flex-1 relative w-full border-t border-gray-50 dark:border-gray-700/50 pt-4 mt-2">
                   <ProgressChart labels={chartLabels} dataPoints={chartData} />
                 </div>
               </div>
            )}
          </div>

          {/* Side Panel */}
          <div className="flex flex-col gap-6">
            
            {/* Update Progress Card */}
            {activeGoal && (
               <div className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-3xl p-6 text-white shadow-lg shadow-brand-500/20">
                 <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Plus size={20} /> Record Progress</h3>
                 <form onSubmit={handleUpdateProgress} className="flex flex-col gap-3">
                   <div className="flex gap-2">
                     <input 
                       type="number"
                       min="1"
                       required
                       className="flex-1 bg-white/20 border border-white/30 rounded-xl px-4 py-3 placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 text-white"
                       placeholder="Amount to add"
                       value={updateValue}
                       onChange={(e) => setUpdateValue(e.target.value)}
                     />
                     <button type="submit" className="bg-white text-brand-600 font-bold px-5 py-3 rounded-xl hover:bg-brand-50 transition-colors shadow-sm">
                       Add
                     </button>
                   </div>
                   <div className="flex items-center gap-2 px-1">
                      <Clock size={16} className="text-white/70" />
                      <span className="text-white/80 text-sm font-medium">Record for:</span>
                      <input 
                        type="date"
                        required
                        className="bg-transparent text-white focus:outline-none border-b border-white/30 text-sm cursor-pointer"
                        value={logDate}
                        onChange={(e) => setLogDate(e.target.value)}
                        max={new Date().toISOString().split('T')[0]}
                      />
                   </div>
                 </form>
               </div>
            )}

            {activeGoal && (
              <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-1">
                  <Clock className="text-blue-500" />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Smart Prediction</h3>
                </div>
                <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">
                   {predictionMsg}
                </p>
              </div>
            )}

            {/* Streak engine */}
            {activeGoal && (
              <div className={`rounded-3xl p-6 shadow-sm border transition-colors ${currentStreak > 0 ? 'bg-orange-50 border-orange-100 dark:bg-orange-900/20 dark:border-orange-500/30' : 'bg-gray-50 border-gray-200 dark:bg-gray-800/50 dark:border-gray-700'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                       <Flame className={currentStreak > 0 ? 'text-orange-500' : 'text-gray-400'} /> 
                       Current Streak
                    </h3>
                    <p className={`mt-1 font-medium ${currentStreak > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-gray-500 dark:text-gray-400'}`}>
                      {currentStreak > 0 ? `You're on fire! ${currentStreak} days in a row.` : 'Log progress to start your streak!'}
                    </p>
                  </div>
                  <span className={`text-4xl font-black ${currentStreak > 0 ? 'text-orange-500' : 'text-gray-300 dark:text-gray-600'}`}>{currentStreak}</span>
                </div>
              </div>
            )}

            {/* Application Badges */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                 <Award className="text-purple-500" /> Achievements
              </h3>
              <div className="flex flex-col gap-3">
                 <div className={`p-3 rounded-xl flex items-center gap-3 ${hasBeginnerBadge ? 'bg-purple-50 dark:bg-purple-900/30' : 'bg-gray-50 dark:bg-gray-900/30 opacity-50'}`}>
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center ${hasBeginnerBadge ? 'bg-purple-200 dark:bg-purple-500/50' : 'bg-gray-200 dark:bg-gray-700'}`}>🏁</div>
                   <div>
                     <p className="font-bold text-gray-900 dark:text-white text-sm">Beginner</p>
                     <p className="text-xs text-gray-500">Create your first goal</p>
                   </div>
                 </div>
                 
                 <div className={`p-3 rounded-xl flex items-center gap-3 ${hasConsistentBadge ? 'bg-orange-50 dark:bg-orange-900/30' : 'bg-gray-50 dark:bg-gray-900/30 opacity-50'}`}>
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center ${hasConsistentBadge ? 'bg-orange-200 dark:bg-orange-500/50' : 'bg-gray-200 dark:bg-gray-700'}`}>🔥</div>
                   <div>
                     <p className="font-bold text-gray-900 dark:text-white text-sm">Consistent</p>
                     <p className="text-xs text-gray-500">Reach a 5-day streak</p>
                   </div>
                 </div>

                 <div className={`p-3 rounded-xl flex items-center gap-3 ${hasChampionBadge ? 'bg-yellow-50 dark:bg-yellow-900/30' : 'bg-gray-50 dark:bg-gray-900/30 opacity-50'}`}>
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center ${hasChampionBadge ? 'bg-yellow-200 dark:bg-yellow-500/50' : 'bg-gray-200 dark:bg-gray-700'}`}>👑</div>
                   <div>
                     <p className="font-bold text-gray-900 dark:text-white text-sm">Champion</p>
                     <p className="text-xs text-gray-500">Complete a goal</p>
                   </div>
                 </div>
              </div>
            </div>

            {/* Goals List Navigation */}
            {goals.length > 1 && (
               <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                 <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Your Goals</h3>
                 <div className="flex flex-col gap-2">
                   {goals.map(g => (
                     <button
                       key={g.id}
                       onClick={() => setActiveGoal(g)}
                       className={`text-left px-4 py-3 rounded-xl transition-colors ${activeGoal?.id === g.id ? 'bg-brand-50 dark:bg-brand-900/40 border-brand-200 dark:border-brand-500/30 border' : 'hover:bg-gray-50 dark:hover:bg-gray-700 border-transparent border'}`}
                     >
                       <p className={`font-semibold ${activeGoal?.id === g.id ? 'text-brand-600 dark:text-brand-400' : 'text-gray-700 dark:text-gray-300'}`}>{g.title}</p>
                       <p className="flex justify-between text-xs mt-1 text-gray-500 dark:text-gray-400">
                          <span>{g.currentValue} / {g.targetValue}</span>
                          <span>{Math.round((g.currentValue / g.targetValue) * 100) || 0}%</span>
                       </p>
                     </button>
                   ))}
                 </div>
               </div>
            )}

          </div>
        </div>
      )}

      <GoalModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onGoalAdded={(newGoal) => {
          if (goals.length === 0) setActiveGoal(newGoal);
        }}
      />
    </div>
  );
};

export default Dashboard;
