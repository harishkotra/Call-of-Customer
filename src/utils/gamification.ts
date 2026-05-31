/**
 * Call of Customer - Gamification Core Engine
 * Manages Operator XP, Levels, and Unlocked Badges in local storage.
 */

export interface Badge {
  id: string;
  name: string;
  description: string;
  emoji: string;
  criteria: string;
  color: string;
}

export const ACCOMPANYING_BADGES: Badge[] = [
  {
    id: 'rookie',
    name: 'Complaint Rookie',
    description: 'Began your journey as a CX operator by completing a service call.',
    emoji: '🥉',
    criteria: 'Register any score > 0',
    color: 'from-amber-600 to-amber-800 text-amber-100 shadow-[0_0_10px_rgba(217,119,6,0.2)]'
  },
  {
    id: 'expert',
    name: 'Escalation Expert',
    description: 'Kept your cool and handled at least 5 client evaluations.',
    emoji: '🥈',
    criteria: 'Complete 5 total rounds',
    color: 'from-slate-400 to-slate-600 text-slate-100 shadow-[0_0_10px_rgba(148,163,184,0.2)]'
  },
  {
    id: 'whisperer',
    name: 'Customer Whisperer',
    description: 'Demonstrated professional control with high ratings under strain.',
    emoji: '🥇',
    criteria: 'Score 85+ on Med or higher...',
    color: 'from-yellow-400 to-amber-500 text-amber-950 shadow-[0_0_15px_rgba(245,158,11,0.3)] border-yellow-300'
  },
  {
    id: 'retention',
    name: 'Retention God',
    description: 'Persuaded a customer to stay who was on the verge of canceling.',
    emoji: '👑',
    criteria: '95+ Customer Retention Score',
    color: 'from-purple-500 to-indigo-600 text-purple-100 shadow-[0_0_15px_rgba(168,85,247,0.3)] border-purple-400 animate-pulse'
  },
  {
    id: 'speed',
    name: 'Speed Demon',
    description: 'Delivered an iron-clad compromise speed with instant resolve.',
    emoji: '⚡',
    criteria: '90+ Resolution Score',
    color: 'from-amber-400 to-orange-500 text-orange-950 shadow-[0_0_12px_rgba(251,191,36,0.3)] border-amber-300'
  },
  {
    id: 'empathy',
    name: 'Empathy King',
    description: 'Showed authentic emotional feedback and absolute care.',
    emoji: '❤️',
    criteria: '95+ Empathy Score',
    color: 'from-rose-500 to-red-600 text-rose-100 shadow-[0_0_15px_rgba(244,63,94,0.3)] border-rose-450'
  },
  {
    id: 'veteran',
    name: 'Service Veteran',
    description: 'Accumulated extensive service credits working customer queues.',
    emoji: '🎖️',
    criteria: 'Reach 1,500+ total accumulated XP',
    color: 'from-emerald-500 to-teal-600 text-emerald-100 shadow-[0_0_12px_rgba(16,185,129,0.25)] border-emerald-400'
  },
  {
    id: 'onfire',
    name: 'On Fire',
    description: 'Saved a client with near absolute perfect customer operations.',
    emoji: '🔥',
    criteria: 'Overall Score of 95+ on any difficulty',
    color: 'from-red-500 via-orange-500 to-yellow-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)] border-red-400 animate-pulse'
  }
];

export interface PlayerStats {
  xp: number;
  level: number;
  unlockedBadges: string[]; // List of badge IDs
}

/**
 * Returns total XP required to level up from current level.
 * Simple level progression ramp: Each level is level * 200 XP
 */
export function getXpRequiredForNextLevel(level: number): number {
  return level * 200;
}

/**
 * Recalculates stats based on current levels and handles unlocks
 */
export function processGamificationUpdate(
  score: number,
  breakdown: {
    empathy: number;
    resolution: number;
    retention: number;
  },
  difficulty: string,
  totalRoundsCount: number
): { stats: PlayerStats; newlyUnlocked: string[]; didLevelUp: boolean } {
  // Load current stats
  let xp = 0;
  let level = 1;
  let unlockedBadges: string[] = [];

  try {
    xp = Number(localStorage.getItem('call_of_customer_total_xp')) || 0;
    level = Number(localStorage.getItem('call_of_customer_player_level')) || 1;
    const badgesRaw = localStorage.getItem('call_of_customer_unlocked_badges');
    if (badgesRaw) {
      unlockedBadges = JSON.parse(badgesRaw);
    }
  } catch (err) {
    console.error('Failed to charge stats: ', err);
  }

  // Record old metrics
  const oldLevel = level;
  
  // Update XP directly with overall score
  xp += score;

  // Determine levels (Iterative leveling up)
  let xpNeeded = getXpRequiredForNextLevel(level);
  let tempXp = xp;
  // Calculate level based on accumulated incremental values
  let currentAccumulated = 0;
  let l = 1;
  while (xp >= currentAccumulated + getXpRequiredForNextLevel(l)) {
    currentAccumulated += getXpRequiredForNextLevel(l);
    l += 1;
  }
  level = l;
  const didLevelUp = level > oldLevel;

  // Evaluate badge eligibility
  const newlyUnlocked: string[] = [];
  const checkUnlock = (badgeId: string, isEligible: boolean) => {
    if (isEligible && !unlockedBadges.includes(badgeId)) {
      unlockedBadges.push(badgeId);
      newlyUnlocked.push(badgeId);
    }
  };

  // 1. Rookie (Any score > 0)
  checkUnlock('rookie', score > 0);

  // 2. Escalation Expert (total completed rounds >= 5)
  // We add 1 for current evaluation
  checkUnlock('expert', (totalRoundsCount + 1) >= 5);

  // 3. Customer Whisperer (85+ on medium, hard, nightmare)
  const isMedOrAbove = ['medium', 'hard', 'nightmare'].includes(difficulty);
  checkUnlock('whisperer', score >= 85 && isMedOrAbove);

  // 4. Retention God (95+ customer retention score)
  checkUnlock('retention', breakdown.retention >= 95);

  // 5. Speed Demon (90+ resolution speed)
  checkUnlock('speed', breakdown.resolution >= 90);

  // 6. Empathy King (95+ Empathy score)
  checkUnlock('empathy', breakdown.empathy >= 95);

  // 7. Veteran (1,500+ accumulated XP)
  checkUnlock('veteran', xp >= 1500);

  // 8. On Fire (Score >= 95)
  checkUnlock('onfire', score >= 95);

  // Save everything back to persistent storage
  try {
    localStorage.setItem('call_of_customer_total_xp', String(xp));
    localStorage.setItem('call_of_customer_player_level', String(level));
    localStorage.setItem('call_of_customer_unlocked_badges', JSON.stringify(unlockedBadges));
  } catch (err) {
    console.error('Failed to write gamification data: ', err);
  }

  return {
    stats: {
      xp,
      level,
      unlockedBadges
    },
    newlyUnlocked,
    didLevelUp
  };
}

/**
 * Directly load stats from persistent storage
 */
export function getSavedStats(): PlayerStats {
  try {
    const xp = Number(localStorage.getItem('call_of_customer_total_xp')) || 0;
    const level = Number(localStorage.getItem('call_of_customer_player_level')) || 1;
    const badgesRaw = localStorage.getItem('call_of_customer_unlocked_badges');
    const unlockedBadges = badgesRaw ? JSON.parse(badgesRaw) : [];
    return { xp, level, unlockedBadges };
  } catch (e) {
    return { xp: 0, level: 1, unlockedBadges: [] };
  }
}

export interface XPProgress {
  currentLevelXp: number;
  nextLevelThreshold: number;
  percentage: number;
}

export function getLevelProgress(totalXp: number, level: number): XPProgress {
  let prevAccumulatedXp = 0;
  for (let i = 1; i < level; i++) {
    prevAccumulatedXp += getXpRequiredForNextLevel(i);
  }
  const currentLevelXp = totalXp - prevAccumulatedXp;
  const nextLevelThreshold = getXpRequiredForNextLevel(level);
  const percentage = Math.min(100, Math.max(0, (currentLevelXp / nextLevelThreshold) * 100));

  return {
    currentLevelXp,
    nextLevelThreshold,
    percentage
  };
}
