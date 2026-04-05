import { differenceInDays } from 'date-fns';

/**
 * Predicts days remaining until goal completion
 * formula: average progress per day = total progress / days passed
 * remaining work / avg progress = estimated days left
 * 
 * @param {Date|String} startDate - when the goal was created
 * @param {Number} target - the goal's target value
 * @param {Number} currentProgress - current progress value
 * @returns {Number} Estimated days remaining, or Infinity if no progress
 */
export function predictCompletionDays(startDate, target, currentProgress) {
  if (currentProgress <= 0) return Infinity; // No data yet to predict
  if (currentProgress >= target) return 0; // Already completed
  
  const start = new Date(startDate);
  const now = new Date();
  
  let daysPassed = differenceInDays(now, start);
  
  // If they just created it today, daysPassed might be 0, round to at least 1 for math
  if (daysPassed <= 0) daysPassed = 1;
  
  const avgProgressPerDay = currentProgress / daysPassed;
  const remainingWork = target - currentProgress;
  
  const estimatedDaysLeft = Math.ceil(remainingWork / avgProgressPerDay);
  
  return estimatedDaysLeft;
}
