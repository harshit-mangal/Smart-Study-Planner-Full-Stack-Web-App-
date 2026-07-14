const MS_PER_DAY = 1000 * 60 * 60 * 24;
const MAX_SESSION_HOURS = 2;
const MIN_SESSION_HOURS = 0.5;

function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysUntil(date, from = new Date()) {
  return Math.max(0.5, (new Date(date) - from) / MS_PER_DAY);
}

function urgencyMultiplier(daysLeft) {
  if (daysLeft <= 0) return 2.5;
  if (daysLeft <= 1) return 2;
  if (daysLeft <= 3) return 1.5;
  if (daysLeft <= 7) return 1.2;
  return 1;
}

function isWeekend(date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function nextStudyDay(date, skipWeekends) {
  const next = new Date(date);
  next.setDate(next.getDate() + 1);
  if (skipWeekends) {
    while (isWeekend(next)) {
      next.setDate(next.getDate() + 1);
    }
  }
  return next;
}

function calculatePriority(subject, now = new Date()) {
  const remainingHours = subject.estimatedHours - subject.completedHours;
  if (remainingHours <= 0) return null;

  const daysLeft = daysUntil(subject.deadline, now);
  const urgency = urgencyMultiplier(daysLeft);
  const progressGap = remainingHours / Math.max(subject.estimatedHours, 1);

  const priorityScore =
    (subject.difficulty * remainingHours * urgency * (1 + progressGap * 0.3)) / daysLeft;

  return {
    ...subject,
    remainingHours,
    daysLeft: Math.ceil(daysLeft),
    priorityScore,
    urgency,
  };
}

function chunkHours(hours, maxChunk = MAX_SESSION_HOURS) {
  const chunks = [];
  let left = hours;
  while (left > 0.01) {
    const chunk = Math.min(left, maxChunk);
    if (chunk < MIN_SESSION_HOURS && left > MIN_SESSION_HOURS) {
      chunks.push(MIN_SESSION_HOURS);
      left -= MIN_SESSION_HOURS;
    } else {
      const rounded = Math.round(chunk * 2) / 2;
      if (rounded >= MIN_SESSION_HOURS) {
        chunks.push(rounded);
      } else if (chunks.length > 0) {
        chunks[chunks.length - 1] += rounded;
      } else {
        chunks.push(MIN_SESSION_HOURS);
      }
      left -= chunk;
    }
  }
  return chunks;
}

function buildSchedule(tasks, options = {}) {
  const {
    hoursPerDay = 4,
    maxSessionHours = MAX_SESSION_HOURS,
    skipWeekends = false,
    startDate = new Date(),
  } = options;

  const sorted = [...tasks].sort((a, b) => b.priorityScore - a.priorityScore);
  const sessions = [];
  let currentDate = new Date(startDate);
  currentDate.setHours(0, 0, 0, 0);

  if (skipWeekends && isWeekend(currentDate)) {
    currentDate = nextStudyDay(currentDate, true);
  }

  let dayUsed = 0;

  for (const task of sorted) {
    const chunks = chunkHours(task.remainingHours, maxSessionHours);

    for (const hours of chunks) {
      if (dayUsed + hours > hoursPerDay) {
        currentDate = nextStudyDay(currentDate, skipWeekends);
        dayUsed = 0;
      }

      sessions.push({
        date: toDateString(currentDate),
        allocatedHours: hours,
        subjectId: task.id,
        subjectName: task.name,
        priorityScore: task.priorityScore,
      });

      dayUsed += hours;
    }
  }

  return sessions;
}

function generateInsights(subjects, sessions) {
  const insights = [];
  const now = new Date();

  if (subjects.length === 0) {
    insights.push({
      type: 'info',
      message: 'Add your first subject to get a personalized study plan.',
    });
    return insights;
  }

  const active = subjects.filter((s) => s.completedHours < s.estimatedHours);

  if (active.length === 0) {
    insights.push({
      type: 'success',
      message: 'All subjects complete! Great work — add new goals to stay on track.',
    });
    return insights;
  }

  const overdue = active.filter((s) => new Date(s.deadline) < now);
  if (overdue.length > 0) {
    insights.push({
      type: 'warning',
      message: `${overdue.length} subject(s) are past deadline. Prioritize ${overdue[0].name} first.`,
    });
  }

  const urgent = active
    .filter((s) => daysUntil(s.deadline, now) <= 3)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  if (urgent.length > 0 && overdue.length === 0) {
    insights.push({
      type: 'warning',
      message: `${urgent[0].name} is due soon. Focus on it today.`,
    });
  }

  const hardest = [...active].sort((a, b) => b.difficulty - a.difficulty)[0];
  if (hardest && hardest.difficulty >= 7) {
    insights.push({
      type: 'tip',
      message: `${hardest.name} is high difficulty — study it when you're most alert (morning works best).`,
    });
  }

  const totalRemaining = active.reduce(
    (sum, s) => sum + (s.estimatedHours - s.completedHours),
    0
  );
  const completedToday = sessions.filter(
    (s) => s.date === toDateString(now) && s.completed
  ).length;

  if (completedToday === 0 && sessions.some((s) => s.date === toDateString(now))) {
    insights.push({
      type: 'tip',
      message: `You have ${totalRemaining.toFixed(1)}h left across all subjects. Start with today's first session.`,
    });
  }

  const lowProgress = active.filter(
    (s) => s.completedHours / s.estimatedHours < 0.25 && daysUntil(s.deadline, now) <= 14
  );
  if (lowProgress.length > 0) {
    insights.push({
      type: 'info',
      message: `${lowProgress[0].name} is under 25% done with a near deadline. Increase daily time on it.`,
    });
  }

  if (insights.length === 0) {
    insights.push({
      type: 'success',
      message: 'Your schedule looks balanced. Keep completing sessions to stay on track.',
    });
  }

  return insights.slice(0, 4);
}

function buildStats(subjects, sessions) {
  const totalEstimated = subjects.reduce((s, sub) => s + sub.estimatedHours, 0);
  const totalCompleted = subjects.reduce((s, sub) => s + sub.completedHours, 0);
  const progressPercent = totalEstimated > 0 ? (totalCompleted / totalEstimated) * 100 : 0;

  const now = new Date();
  const today = toDateString(now);
  const todaySessions = sessions.filter((s) => s.date === today);
  const todayHours = todaySessions.reduce((s, sess) => s + sess.allocatedHours, 0);
  const todayDone = todaySessions.filter((s) => s.completed).length;

  const weekMap = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const key = toDateString(d);
    weekMap[key] = { date: key, planned: 0, completed: 0 };
  }

  sessions.forEach((s) => {
    if (weekMap[s.date]) {
      weekMap[s.date].planned += s.allocatedHours;
      if (s.completed) weekMap[s.date].completed += s.allocatedHours;
    }
  });

  const subjectProgress = subjects.map((sub) => ({
    id: sub.id,
    name: sub.name,
    progress: sub.estimatedHours > 0 ? (sub.completedHours / sub.estimatedHours) * 100 : 0,
    completedHours: sub.completedHours,
    estimatedHours: sub.estimatedHours,
    deadline: sub.deadline,
    difficulty: sub.difficulty,
  }));

  return {
    totalSubjects: subjects.length,
    totalSessions: sessions.length,
    completedSessions: sessions.filter((s) => s.completed).length,
    totalEstimated,
    totalCompleted,
    progressPercent: Math.round(progressPercent),
    todayHours,
    todayDone,
    todayTotal: todaySessions.length,
    weeklyPlan: Object.values(weekMap),
    subjectProgress,
  };
}

module.exports = {
  calculatePriority,
  buildSchedule,
  generateInsights,
  buildStats,
};
