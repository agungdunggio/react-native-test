import calculateOvertime from '../src/utils/overtime';

// TZ-stable: construct timestamps in local time, inject `now` for "current month".
const ts = (year, month, day, h = 0, m = 0) => ({
  toDate: () => new Date(year, month, day, h, m),
});

it('counts only full overtime hours from same-day records in the selected month', () => {
  const now = new Date(2026, 6, 15, 12, 0); // July 15, 2026 (local)
  const records = [
    { type: 'in', timestamp: ts(2026, 6, 1, 8, 0) },
    { type: 'out', timestamp: ts(2026, 6, 1, 17, 0) }, // 9h -> +1
    { type: 'in', timestamp: ts(2026, 6, 2, 8, 0) },
    { type: 'out', timestamp: ts(2026, 6, 2, 18, 30) }, // 10.5h -> +2
    { type: 'in', timestamp: ts(2026, 6, 3, 8, 0) },
    { type: 'out', timestamp: ts(2026, 6, 4, 12, 0) }, // cross-day -> +0
    { type: 'in', timestamp: ts(2026, 5, 30, 8, 0) }, // June, excluded
    { type: 'out', timestamp: ts(2026, 5, 30, 18, 0) },
  ];

  expect(calculateOvertime(records, now)).toBe(3);
});
