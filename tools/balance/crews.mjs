// What the crews of Lashings pay, how long their ranks take, and what haggling saves.
//
// `pnpm crews` prints for each crew and rank what an hour of its jobs brings, beside an hour
// of fishing; how many jobs and hours it takes to each rank, for somebody who does three at
// a time and takes them as they come; and what Jethro's things go for. `pnpm crews jobs`
// lists every job. The minutes are written with the jobs (`places/crews`), as is what a
// catch takes (`steps.ts`): they are guesses from the distances, not measured.

import { CREW_RULES, HAGGLE, WEEK } from '../../packages/content/src/index.ts';
import {
  anHour,
  crewPay,
  crewRank,
  fillJobs,
  layOut,
  makeOffer,
  newCrewState,
  turnAway,
} from '../../packages/shared/src/index.ts';

const RUNS = 400;
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const share = (n) => `${Math.round(n * 100)}%`;
const mean = (list) => list.reduce((sum, n) => sum + n, 0) / list.length;
const who = { level: 100, hasBoat: true, visited: ['coral-steps', 'lashings'] };
const hour = anHour(WEEK, 0);

/** What a job brings in all, with the fish landed for it, as a share of fishing for as long. */
function worth(job, by = hour) {
  const { fishing, away } = job.minutes;
  const pay = crewPay(job, CREW_RULES, by);
  return (pay.coins + (by.coins * fishing) / 60) / ((by.coins * (fishing + away)) / 60);
}

if (process.argv.includes('jobs')) {
  console.table(
    CREW_RULES.jobs.map((job) => ({
      job: job.quest.id,
      name: job.quest.name,
      fishing: job.minutes.fishing,
      away: job.minutes.away,
      trust: job.trust,
      'at Lanternquay': `${fmt(crewPay(job, CREW_RULES, hour).coins)} coins`,
      'beside fishing': share(worth(job)),
    })),
  );
}

console.log(
  '\nWhat an hour of jobs brings, the fish landed for them included, beside an hour of fishing.\n',
);
console.table(
  CREW_RULES.crews.flatMap(({ id, ranks }) =>
    ranks.map(({ title }, i) => {
      const jobs = CREW_RULES.jobs.filter((job) => job.crew === id && job.rank === i + 1);
      return {
        crew: id,
        rank: `${i + 1} ${title}`,
        jobs: jobs.length,
        'minutes each': mean(jobs.map(({ minutes }) => minutes.fishing + minutes.away)).toFixed(1),
        trust: mean(jobs.map(({ trust }) => trust)).toFixed(1),
        'beside fishing': share(mean(jobs.map((job) => worth(job)))),
        least: share(Math.min(...jobs.map((job) => worth(job)))),
        most: share(Math.max(...jobs.map((job) => worth(job)))),
      };
    }),
  ),
);

console.log('\nWhat ten minutes on foot pay, by the farthest place a player fishes in.\n');
console.table(
  WEEK.bands.map(({ area }, band) => {
    const pay = crewPay({ minutes: { fishing: 0, away: 10 } }, CREW_RULES, anHour(WEEK, band));
    return { area, coins: fmt(pay.coins), xp: fmt(pay.xp) };
  }),
);

/** Does jobs as they come, one of the three after another, until the last rank. */
function climb(crew, seed) {
  let state = newCrewState();
  let [jobs, minutes] = [0, 0];
  const at = [];
  for (let last; crewRank(crew, state.trust) < crew.ranks.length; jobs++) {
    const open = fillJobs(CREW_RULES, crew, state, who, seed * 1_000 + jobs, last ? [last] : []);
    const { id } = open[jobs % open.length];
    const next = CREW_RULES.jobs.find(({ quest }) => quest.id === id);
    last = next.quest.id;
    minutes += next.minutes.fishing + next.minutes.away;
    const trust = state.trust + next.trust;
    state = { ...state, trust, open: open.filter(({ id }) => id !== last) };
    while (at.length < crewRank(crew, trust)) at.push({ jobs: jobs + 1, hours: minutes / 60 });
  }
  return at;
}

console.log('\nJobs done and hours spent on them by the time each rank is reached.\n');
console.table(
  CREW_RULES.crews.map((crew) => {
    const runs = Array.from({ length: RUNS }, (_, seed) => climb(crew, seed));
    const row = { crew: crew.id };
    crew.ranks.forEach((_, i) => {
      const [jobs, hours] = ['jobs', 'hours'].map((key) => mean(runs.map((run) => run[i][key])));
      row[`rank ${i + 1}`] = `${Math.round(jobs)} jobs, ${hours.toFixed(1)} h`;
    });
    return row;
  }),
);

/** Ways to haggle: what is said, for as long as he can surely stand it, and whether one turns to go. */
const MANNERS = {
  'pays what he asks': [],
  'turns to go': ['go'],
  'polite, 4 times': ['polite', 'polite', 'polite', 'polite', 'go'],
  'cheeky, twice': ['cheeky', 'cheeky', 'go'],
  'polite, 7 times': [...Array(7).fill('polite'), 'go'],
  'rude, twice': ['rude', 'rude', 'go'],
};
function haggle(seed, coins, says) {
  let barrow = layOut(HAGGLE, { level: 100, coins }, seed, seed * 7 + 1);
  const { ware } = barrow.wares[0];
  const { worth: fair } = HAGGLE.goods.find(({ id }) => id === ware);
  for (const word of says) {
    const one = barrow.wares[0];
    if (word === 'go') {
      barrow = turnAway(HAGGLE, barrow, one) ?? barrow;
      continue;
    }
    const offer = HAGGLE.offers.find(({ id }) => id === word);
    const came = makeOffer(HAGGLE, barrow, one, offer);
    if (came.is === 'sold') return came.price / fair;
    if (came.is === 'covered') return undefined;
    barrow = came.barrow;
  }
  return barrow.wares[0].price / fair;
}
console.log(
  "\nWhat Jethro's things go for, as a share of what they cost elsewhere; and how often he covers the barrow.\n",
);
console.table(
  Object.entries(MANNERS).map(([manner, says]) => {
    const row = { manner };
    for (const [purse, coins] of [
      ['empty purse', 0],
      ['full purse', 1e9],
    ]) {
      const runs = Array.from({ length: RUNS }, (_, seed) => haggle(seed, coins, says));
      const sold = runs.filter((price) => price !== undefined);
      row[purse] = sold.length > 0 ? share(mean(sold)) : 'never';
      row.covered = share(1 - sold.length / RUNS);
    }
    return row;
  }),
);
