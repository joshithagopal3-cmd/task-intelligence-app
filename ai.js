// ================================
// ai.js — Task Selection Logic
// ================================

const AI = (() => {

  // Energy → difficulty preference mapping
  const ENERGY_PROFILES = {
    low: {
      preferredDifficulty: ['easy'],
      maxTime: 30,
      label: 'Low Energy',
      description: 'Short, simple tasks that won\'t drain you further',
    },
    medium: {
      preferredDifficulty: ['easy', 'medium'],
      maxTime: 60,
      label: 'Medium Energy',
      description: 'Balanced tasks — steady progress without overexertion',
    },
    high: {
      preferredDifficulty: ['medium', 'hard'],
      maxTime: Infinity,
      label: 'High Energy',
      description: 'Challenging, impactful tasks — make the most of your peak',
    },
  };

  // Score a task based on energy level
  function scoreTask(task, energy) {
    const profile = ENERGY_PROFILES[energy];
    let score = 0;

    // Difficulty match
    if (profile.preferredDifficulty.includes(task.difficulty)) {
      score += profile.preferredDifficulty.indexOf(task.difficulty) === 0 ? 60 : 40;
    } else {
      score += 10; // small score even if not ideal
    }

    // Time match
    const estimatedTime = Number(task.estimatedTime) || 30;
    if (estimatedTime <= profile.maxTime) {
      const timeFactor = Math.max(0, 1 - estimatedTime / (profile.maxTime + 1));
      score += Math.round(timeFactor * 30);
    }

    // Prefer todo over in-progress
    if (task.status === 'todo') score += 10;

    // Slight randomness to avoid always picking same task
    score += Math.random() * 8;

    return Math.min(score, 100);
  }

  function buildReason(task, energy, score) {
    const profile = ENERGY_PROFILES[energy];
    const time = task.estimatedTime ? `~${task.estimatedTime} min` : 'quick';
    const diffMap = { easy: 'an easy', medium: 'a medium-difficulty', hard: 'a challenging' };
    const diffLabel = diffMap[task.difficulty] || 'a';

    const reasons = {
      low: `With low energy, this ${diffLabel} ${task.category.toLowerCase()} task (${time}) is ideal. It's achievable without overloading you, helping you stay productive while preserving your energy.`,
      medium: `At medium energy, this ${diffLabel} ${task.category.toLowerCase()} task (${time}) hits the sweet spot — meaningful progress without burnout.`,
      high: `You're firing on all cylinders! This ${diffLabel} ${task.category.toLowerCase()} task (${time}) leverages your peak focus for maximum impact.`,
    };

    return reasons[energy] || profile.description;
  }

  function suggestTask(energy) {
    const activeTasks = Storage.getAll().filter(t => t.status !== 'completed');

    if (!activeTasks.length) {
      return null;
    }

    // Score all tasks
    const scored = activeTasks.map(task => ({
      task,
      score: scoreTask(task, energy),
    }));

    // Sort by score descending
    scored.sort((a, b) => b.score - a.score);

    const best = scored[0];
    const confidence = Math.round(Math.min(95, Math.max(45, best.score)));
    const reason = buildReason(best.task, energy, confidence);

    return {
      task: best.task,
      confidence,
      reason,
    };
  }

  return { suggestTask };
})();