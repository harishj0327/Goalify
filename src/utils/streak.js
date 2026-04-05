import { differenceInDays, parseISO, isToday, isYesterday } from 'date-fns';

/**
 * Calculates current streak based on progress logs
 * @param {Array} logs - Array of objects with a date string property (e.g. { date: "2023-10-01T12:00:00Z" })
 * @returns {Number} the calculated streak in days
 */
export function calculateStreak(logs) {
  if (!logs || logs.length === 0) return 0;
  
  // Sort logs descending
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  let currentStreak = 0;
  let previousDate = null;
  
  for (const log of sortedLogs) {
    const logDate = parseISO(log.date);
    
    // For the most recent log, if it's not today or yesterday, streak is broken
    if (previousDate === null) {
      if (isToday(logDate) || isYesterday(logDate)) {
        currentStreak = 1;
        previousDate = logDate;
      } else {
        return 0; // The last log is older than yesterday
      }
    } else {
      // difference in days from previous log
      // we take rounded end of day to not have hour mismatch issues
      const diff = differenceInDays(
        new Date(previousDate.getFullYear(), previousDate.getMonth(), previousDate.getDate()),
        new Date(logDate.getFullYear(), logDate.getMonth(), logDate.getDate())
      );
      
      if (diff === 1) {
        currentStreak++;
        previousDate = logDate;
      } else if (diff === 0) {
        // Multiple logs on the same day, ignore
      } else {
        // Streak broken
        break;
      }
    }
  }
  
  return currentStreak;
}
