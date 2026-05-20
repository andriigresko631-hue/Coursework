/**
 * Розклад «один автобус»: чергування A→B і B→A.
 * Після відправлення з кінцевої A о {t} автобус прибуває на B о {t+D};
 * зворотний рейс може початися не раніше ніж о {t+D} (той самий момент прибуття).
 * Наступне відправлення з A — о {t+2D} (після кола A→B→A).
 */

function parseServiceWindow(scheduleStr) {
  if (!scheduleStr || typeof scheduleStr !== 'string') {
    return null;
  }
  const m = scheduleStr.trim().match(/(\d{1,2}):(\d{2})\s*[-–—]\s*(\d{1,2}):(\d{2})/);
  if (!m) {
    return null;
  }
  return {
    startMin: Number(m[1]) * 60 + Number(m[2]),
    endMin: Number(m[3]) * 60 + Number(m[4])
  };
}

function extractTimesMinutes(str) {
  if (!str || typeof str !== 'string') {
    return [];
  }
  const re = /\b(\d{1,2}):(\d{2})\b/g;
  const out = [];
  let match;
  while ((match = re.exec(str)) !== null) {
    out.push(Number(match[1]) * 60 + Number(match[2]));
  }
  return out;
}

export function parseTripDurationMinutes(durationStr) {
  if (!durationStr || typeof durationStr !== 'string') {
    return 0;
  }
  const n = parseInt(durationStr, 10);
  return Number.isNaN(n) ? 0 : n;
}

function minutesToClock(min) {
  const h = Math.floor(min / 60) % 24;
  const mi = Math.round(min % 60);
  return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
}

/**
 * Еталон першого відправлення «з першої кінцевої» (прямий напрямок), вирівняний до вікна руху.
 */
function getAnchoredFirstDepartureFromA(route, window, tripMin) {
  const S = window.startMin;
  const startTimes = extractTimesMinutes(route?.departures?.start);
  let baseA = startTimes.length ? startTimes[0] : S;
  while (baseA < S) {
    baseA += 2 * tripMin;
  }
  return baseA;
}

/** Усі відправлення з кінцевої A та з кінцевої B у межах [S, E] для одного автобуса */
function buildFullDayDepartures(route, window, tripMin) {
  const S = window.startMin;
  const E = window.endMin;
  const baseA = getAnchoredFirstDepartureFromA(route, window, tripMin);

  const fromA = [];
  const fromB = [];

  for (let k = 0; ; k++) {
    const depA = baseA + 2 * k * tripMin;
    if (depA > E) {
      break;
    }
    fromA.push(depA);
  }

  for (let k = 0; ; k++) {
    const depB = baseA + (2 * k + 1) * tripMin;
    if (depB > E) {
      break;
    }
    fromB.push(depB);
  }

  return { fromA, fromB };
}

function mapDeparturesToSlots(depMinutes, tripMin) {
  return depMinutes.map((dep) => ({
    departureMin: dep,
    departureTime: minutesToClock(dep),
    arrivalMin: dep + tripMin,
    arrivalTime: minutesToClock(dep + tripMin)
  }));
}

/**
 * @param {object} route
 * @param {Date} [now]
 * @param {number} [count] — скільки найближчих рейсів показати з кожної кінцевої після cutoff
 */
export function computeLiveSchedule(route, now = new Date(), count = 4) {
  const window = parseServiceWindow(route?.schedule);
  const departures = route?.departures;
  const tripMin = parseTripDurationMinutes(departures?.duration);

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const currentTimeLabel = now.toLocaleTimeString('uk-UA', {
    hour: '2-digit',
    minute: '2-digit'
  });

  if (!window || !departures || tripMin <= 0) {
    return {
      currentTimeLabel,
      inService: false,
      message: 'Недостатньо даних для розрахунку.',
      tripDurationMinutes: tripMin,
      fromTerminusA: [],
      fromTerminusB: []
    };
  }

  const inService = nowMin >= window.startMin && nowMin <= window.endMin;

  const { fromA, fromB } = buildFullDayDepartures(route, window, tripMin);

  /* Наступні рейси після «зараз»; до початку вікна показуємо найраніші у межах дня */
  const cutoff = nowMin < window.startMin ? window.startMin : nowMin;

  const sliceAfter = (arr) => arr.filter((d) => d >= cutoff && d <= window.endMin).slice(0, count);

  let message = '';
  if (!inService) {
    if (nowMin < window.startMin) {
      message = `Рух з ${minutesToClock(window.startMin)}. Зараз — поза робочим часом.`;
    } else {
      message = `Рух до ${minutesToClock(window.endMin)}. На сьогодні рейси завершено.`;
    }
  }

  return {
    currentTimeLabel,
    inService,
    message,
    tripDurationMinutes: tripMin,
    singleVehicleModel: true,
    fromTerminusA: mapDeparturesToSlots(sliceAfter(fromA), tripMin),
    fromTerminusB: mapDeparturesToSlots(sliceAfter(fromB), tripMin)
  };
}

/** Найближча хвилина відправлення (прямий або зворотний), модель одного автобуса */
export function getSoonestNextDepartureMinute(route, now = new Date()) {
  const live = computeLiveSchedule(route, now, 24);
  const times = [
    live.fromTerminusA[0]?.departureMin,
    live.fromTerminusB[0]?.departureMin
  ].filter((x) => typeof x === 'number' && !Number.isNaN(x));
  if (times.length === 0) {
    return Number.POSITIVE_INFINITY;
  }
  return Math.min(...times);
}

export function getSoonestDepartureMinuteForSort(route, now = new Date()) {
  const m = getSoonestNextDepartureMinute(route, now);
  return Number.isFinite(m) ? m : Number.MAX_SAFE_INTEGER;
}

/**
 * Найближчий рейс для квитка (прямий або зворотний).
 * @returns {{ slot: object, kind: 'forward'|'return' } | null}
 */
export function getSoonestDepartureDetails(route, now = new Date()) {
  const live = computeLiveSchedule(route, now, 24);
  const a = live.fromTerminusA[0];
  const b = live.fromTerminusB[0];
  if (!a && !b) {
    return null;
  }
  if (!a) {
    return { slot: b, kind: 'return' };
  }
  if (!b) {
    return { slot: a, kind: 'forward' };
  }
  return a.departureMin <= b.departureMin
    ? { slot: a, kind: 'forward' }
    : { slot: b, kind: 'return' };
}
