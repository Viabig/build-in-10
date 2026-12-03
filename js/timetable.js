// Calendar data rules and time conversions.
const Timetable = (() => {
  const DAYS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const START = 7 * 60,
    END = 20 * 60,
    SLOT = 30;

  const COLORS = [
    "#c7d4a5",
    "#efaa78",
    "#a8c8c8",
    "#dfaeb4",
    "#f1d46d",
    "#b9b2cc",
  ];

  const toMinutes = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };

  const toInput = (m) =>
    `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

  const format = (m) => {
    const h = Math.floor(m / 60),
      min = m % 60;
    return `${h % 12 || 12}:${String(min).padStart(2, "0")}${h >= 12 ? "pm" : "am"}`;
  };

  const valid = (a) =>
    a.name.trim() &&
    a.day >= 0 &&
    a.day < 7 &&
    a.start >= START &&
    a.end <= END &&
    a.end > a.start &&
    a.start % SLOT === 0 &&
    a.end % SLOT === 0;

  const overlaps = (a, b) =>
    a.day === b.day && a.start < b.end && b.start < a.end;

  const conflicts = (a, list) =>
    list.filter((b) => b.id !== a.id && overlaps(a, b));

  const color = (i) => COLORS[i % COLORS.length];

  return {
    DAYS,
    START,
    END,
    SLOT,
    toMinutes,
    toInput,
    format,
    valid,
    overlaps,
    conflicts,
    color,
  };
})();