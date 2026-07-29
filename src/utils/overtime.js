const NORMAL_WORK_HOURS = 8;

const isSameMonth = (date, now) =>
  date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();

const dayKey = (date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

// ponytail: overtime scoped to current calendar month (device TZ), same-day
// in/out pairing only. Cross-midnight shifts and forgotten checkouts count
// as 0 overtime for that day. `now` is injectable for tests. Add explicit
// day/shift model if business rules need cross-midnight sessions.
const calculateOvertime = (records, now = new Date()) => {
  const events = records
    .filter((record) => record.timestamp?.toDate)
    .map((record) => ({ type: record.type, time: record.timestamp.toDate() }))
    .filter((event) => isSameMonth(event.time, now))
    .sort((a, b) => a.time - b.time);

  const byDay = {};
  events.forEach((event) => {
    const key = dayKey(event.time);
    if (!byDay[key]) byDay[key] = [];
    byDay[key].push(event);
  });

  return Object.values(byDay).reduce((total, dayEvents) => {
    const pendingIns = [];
    return dayEvents.reduce((dayTotal, event) => {
      if (event.type === 'in') {
        pendingIns.push(event.time);
        return dayTotal;
      }

      const inTime = pendingIns.shift();
      if (!inTime) return dayTotal;

      const workedHours = (event.time - inTime) / 3600000;
      return workedHours > NORMAL_WORK_HOURS
        ? dayTotal + Math.floor(workedHours - NORMAL_WORK_HOURS)
        : dayTotal;
    }, total);
  }, 0);
};

export default calculateOvertime;
