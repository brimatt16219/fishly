import type { Season, Weather, WeatherRules } from '@fishly/content';
import { DAWN_HOUR, DUSK_HOUR, halfDay, weatherKind } from '@fishly/shared';
import { DAY_LENGTH_SECONDS, HOURS_PER_DAY } from '../sky/dayCycle';
import { PALETTE } from './palette';
import { paint, type Sprite } from './pixelArt';
import { seasonIcon, weatherIcon } from './weatherIcons';

/** What the room has said about the sky. */
export interface SkyNews {
  hour: number;
  weather: Weather;
  /** The weathers to come, soonest first. */
  forecast: readonly Weather[];
  season: Season;
  /** Whole minutes until the season turns. */
  seasonMinutes: number;
}

/** One line of the forecast: a picture, a heading, and what it means. */
export interface ForecastLine {
  icon: Sprite;
  title: string;
  note: string;
}

/** Hours from `hour` to the next `to`, both on a 24-hour clock. */
const hoursUntil = (hour: number, to: number): number =>
  (to - hour + HOURS_PER_DAY) % HOURS_PER_DAY || HOURS_PER_DAY;

/** A stretch of real time in words: "in 5 min", "in 3 h 20 min". */
export function inTime(minutes: number): string {
  const whole = Math.max(1, Math.round(minutes));
  if (whole < 60) return `in ${whole} min`;
  const rest = whole % 60;
  return `in ${Math.floor(whole / 60)} h${rest > 0 ? ` ${rest} min` : ''}`;
}

/**
 * What the notice board says of the sky: the weather now, the next few, and
 * the season.
 */
export function forecastLines(news: SkyNews, rules: WeatherRules): ForecastLine[] {
  const now = weatherKind(rules, news.weather);
  const lines: ForecastLine[] = [
    { icon: weatherIcon(news.weather), title: `Now: ${now.name}`, note: now.note },
  ];
  let toDawn = halfDay(news.hour) === 'night';
  let hours = hoursUntil(news.hour, toDawn ? DAWN_HOUR : DUSK_HOUR);
  for (const weather of news.forecast) {
    const kind = weatherKind(rules, weather);
    const minutes = (hours * DAY_LENGTH_SECONDS) / HOURS_PER_DAY / 60;
    lines.push({
      icon: weatherIcon(weather),
      title: `${toDawn ? 'Dawn' : 'Dusk'}, ${inTime(minutes)}: ${kind.name}`,
      note: kind.note,
    });
    hours += toDawn ? hoursUntil(DAWN_HOUR, DUSK_HOUR) : hoursUntil(DUSK_HOUR, DAWN_HOUR);
    toDawn = !toDawn;
  }
  const at = rules.seasons.findIndex((entry) => entry.id === news.season);
  const next = rules.seasons[(at + 1) % rules.seasons.length];
  lines.push({
    icon: seasonIcon(news.season),
    title: `Season: ${rules.seasons[at]?.name ?? news.season}`,
    note: `${next?.name ?? 'The next'} comes ${inTime(news.seasonMinutes)}. Some fish bite less out of their season.`,
  });
  return lines;
}

/** The lines as part of a panel. `pixel` is how many screen pixels each interface pixel takes. */
export function forecastElement(
  lines: readonly ForecastLine[],
  pixel: number,
  devicePixelRatio: number,
): HTMLElement {
  const list = document.createElement('ul');
  list.className = 'forecast';
  for (const line of lines) {
    const item = document.createElement('li');
    const canvas = document.createElement('canvas');
    canvas.className = 'picture';
    paint(canvas, line.icon, PALETTE, pixel, devicePixelRatio);
    const words = document.createElement('div');
    const title = document.createElement('b');
    title.textContent = line.title;
    const note = document.createElement('span');
    note.textContent = line.note;
    words.append(title, note);
    item.append(canvas, words);
    list.append(item);
  }
  return list;
}
