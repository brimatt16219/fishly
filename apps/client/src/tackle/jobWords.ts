import { RARITIES, type RodJob, type TimeOfDay, type Weather } from '@fishly/content';
import { placeWords } from '../ui/gear';

export const HOURS: Record<TimeOfDay, string> = {
  dawn: 'at dawn',
  day: 'by day',
  dusk: 'at dusk',
  night: 'at night',
};
export const SKIES: Record<Weather, string> = {
  clear: 'a clear sky',
  rain: 'rain',
  fog: 'fog',
  wind: 'wind',
  storm: 'a storm',
  rainbow: 'a rainbow',
  eclipse: 'an eclipse',
  stars: 'falling stars',
  aurora: 'the aurora',
};

/** What one of a rod's three small jobs asks for, such as "Land 20 fish in rain or fog". */
export function jobWords(job: RodJob): string {
  const { goal, time, weather, area, rarity, size } = job;
  const count = goal.toLocaleString('en-GB');
  const kind = size ? { giant: 'Giants', tiny: 'Tiny ones' }[size] : 'fish';
  const rare = rarity && RARITIES.find(({ id }) => id === rarity)?.name;
  return [
    job.kilos ? `Land ${count} kg of fish` : `Land ${count} ${kind}`,
    ...(rare ? [`that are ${rare} or rarer`] : []),
    ...(job.coat ? ['that wear a coat'] : []),
    ...(job.baited ? ['on bait'] : []),
    ...(job.shoal ? ['out of a shoal'] : []),
    ...(job.lava ? ['out of lava'] : []),
    ...(time ? [time.map((one) => HOURS[one]).join(' or ')] : []),
    ...(weather ? [`in ${weather.map((one) => SKIES[one]).join(' or ')}`] : []),
    ...(area ? [placeWords(area)] : []),
    ...(job.clean ? [job.inARow ? 'cleanly, one after another' : 'cleanly'] : []),
  ].join(' ');
}

/** With how far it has come. */
export const jobLine = (job: RodJob, count: number): string =>
  count >= job.goal
    ? `Done: ${jobWords(job)}`
    : `${jobWords(job)}: ${count.toLocaleString('en-GB')} of ${job.goal.toLocaleString('en-GB')}`;
