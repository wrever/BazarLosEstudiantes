const TZ = "America/Santiago";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function partsInSantiago(date: Date) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const map = Object.fromEntries(
    fmt.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour: map.hour,
    minute: map.minute,
    second: map.second,
  };
}

function stamp(date: Date) {
  const p = partsInSantiago(date);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
}

/** Instante UTC en que empieza ese reloj en Santiago. */
function utcForSantiago(ymd: string, hour = 0, minute = 0, second = 0) {
  const target = `${ymd}T${pad(hour)}:${pad(minute)}:${pad(second)}`;
  const [year, month, day] = ymd.split("-").map(Number);
  let lo = Date.UTC(year, month - 1, day) - 14 * 60 * 60 * 1000;
  let hi = Date.UTC(year, month - 1, day) + 38 * 60 * 60 * 1000;

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (stamp(new Date(mid)) < target) lo = mid + 1;
    else hi = mid;
  }

  return new Date(lo);
}

export function todayInSantiago(now = new Date()) {
  const p = partsInSantiago(now);
  return `${p.year}-${p.month}-${p.day}`;
}

export function monthInSantiago(now = new Date()) {
  return todayInSantiago(now).slice(0, 7);
}

export function addDaysYmd(ymd: string, days: number) {
  const [year, month, day] = ymd.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return next.toISOString().slice(0, 10);
}

export function santiagoDayRange(ymd: string) {
  return {
    start: utcForSantiago(ymd),
    end: utcForSantiago(addDaysYmd(ymd, 1)),
  };
}

export function santiagoMonthRange(ym: string) {
  const [year, month] = ym.split("-").map(Number);
  const startYmd = `${ym}-01`;
  const next =
    month === 12
      ? `${year + 1}-01-01`
      : `${year}-${pad(month + 1)}-01`;
  return {
    start: utcForSantiago(startYmd),
    end: utcForSantiago(next),
  };
}

export function santiagoYearRange(year: number) {
  return {
    start: utcForSantiago(`${year}-01-01`),
    end: utcForSantiago(`${year + 1}-01-01`),
  };
}

/** Semana de lunes a domingo, según el calendario de Santiago. */
export function santiagoWeekRange(now = new Date()) {
  const today = todayInSantiago(now);
  const [year, month, day] = today.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const monday = addDaysYmd(today, mondayOffset);
  return {
    start: utcForSantiago(monday),
    end: utcForSantiago(addDaysYmd(monday, 7)),
    monday,
  };
}

export function formatSantiagoDateTime(date: Date) {
  return date.toLocaleString("es-CL", {
    timeZone: TZ,
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function isYmd(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function isYm(value: string) {
  return /^\d{4}-\d{2}$/.test(value);
}
