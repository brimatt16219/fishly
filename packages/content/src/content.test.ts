import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { placeNamed } from './districts.ts';
import { FISH, GOOD_NIGHTS, GREAT_PAGE, PUZZLES, pageOf, RODS, SUNK_LAMPS } from './index.ts';
import stair from './maps/coralSteps.json' with { type: 'json' };
import footprints from './maps/footprints.json' with { type: 'json' };
import { ISLETS } from './maps/islets.ts';
import { QUAY_PLACES } from './maps/quayPlaces.ts';
import { MORE_BOATS } from './moreBoats.ts';
import { CONTENT, type Content, validate } from './secret.ts';

/** The shipped data with one thing changed, without touching the real lists. */
function changed(change: (content: Mutable<Content>) => void): string[] {
  const copy = structuredClone(CONTENT) as Mutable<Content>;
  change(copy);
  return validate(copy);
}

type Mutable<T> = { -readonly [K in keyof T]: Mutable<T[K]> };

function fish(content: Mutable<Content>, id: string) {
  const found = content.fish.find((species) => species.id === id);
  if (!found) throw new Error(`No fish ${id}`);
  return found;
}

function secret(content: Mutable<Content>, id: string) {
  const found = content.secrets[id];
  if (!found) throw new Error(`No secret ${id}`);
  return found;
}

function quest(content: Mutable<Content>, id: string) {
  const found = content.quests.find((entry) => entry.id === id);
  if (!found) throw new Error(`No quest ${id}`);
  return found;
}

function rod(content: Mutable<Content>, id: string) {
  const found = content.rods.find((entry) => entry.id === id);
  if (!found) throw new Error(`No rod ${id}`);
  return found;
}

describe('the shipped data', () => {
  it('breaks no rule', () => {
    expect(validate(CONTENT)).toEqual([]);
  });

  it('has seventeen fish on the page of Lanternquay, mostly common', () => {
    const page = pageOf(FISH, 'lanternquay');
    const count = (rarity: string): number =>
      page.filter((species) => species.rarity === rarity).length;
    expect(page).toHaveLength(17);
    expect(count('common')).toBe(5);
    expect(count('uncommon')).toBe(5);
    expect(count('rare')).toBe(3);
    expect(count('epic')).toBe(2);
    expect(count('legendary')).toBe(1);
    expect(count('mythic')).toBe(1);
  });

  it('has twelve fish of the open sea on a page of their own, down to one Mythic', () => {
    const sea = pageOf(FISH, 'open-sea');
    expect(sea).toHaveLength(12);
    expect(sea.filter((species) => species.rarity === 'mythic')).toHaveLength(1);
    const land = CONTENT.areas.filter((area) => area.levels);
    expect(land).toHaveLength(8);
    // One is too heavy for every rod Lanternquay sells: it waits for Coral Steps'.
    const best = (from: string) =>
      Math.max(
        ...CONTENT.rods.filter((rod) => rod.soldIn === from).map((rod) => rod.stats.strength),
      );
    const tooHeavy = (strength: number) =>
      sea.filter((species) => species.weight.min > strength).map(({ id }) => id);
    expect(tooHeavy(best('lanternquay'))).toEqual(['isleback']);
    expect(tooHeavy(best('coral-steps'))).toEqual([]);
  });

  it('has seventeen fish of Mistmere Fen, three of which bite only while the bell rings', () => {
    const fen = FISH.filter((species) => species.area === 'mistmere-fen');
    const count = (rarity: string) => fen.filter((species) => species.rarity === rarity).length;
    expect(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'].map(count)).toEqual([
      5, 5, 3, 2, 1, 1,
    ]);
    const past = fen.filter(({ id }) => CONTENT.secrets[id]?.only === 'bell');
    expect(past.map(({ id }) => id)).toEqual(['lingerling', 'staybehind', 'wedding-guest']);
    // They wish for a bait at most, so that the bell never has to wait for the weather.
    for (const { id } of past) {
      expect(Object.keys(CONTENT.secrets[id]?.prefers ?? {}), id).toEqual(['bait']);
    }
    // Nobody has to buy a rod to finish the page.
    const reefheart = RODS.find((rod) => rod.id === 'reefheart-rod')?.stats.strength ?? 0;
    for (const { id, weight } of fen) expect(weight.min, id).toBeLessThanOrEqual(reefheart);
  });

  it('has a main path of rods, each dearer and better than the last', () => {
    const main = RODS.filter((rod) => rod.path === 'main');
    expect(main.map((rod) => rod.price)).toEqual([
      0, 500, 2500, 10_000, 30_000, 75_000, 200_000, 400_000, 800_000, 1_600_000, 3_500_000,
      7_000_000, 14_000_000,
    ]);
    main.slice(1).forEach((rod, index) => {
      const before = main[index];
      for (const stat of ['lure', 'luck', 'control', 'calm', 'strength'] as const) {
        expect(rod.stats[stat], `${rod.id} ${stat}`).toBeGreaterThanOrEqual(
          before?.stats[stat] ?? 0,
        );
      }
    });
  });

  it.each([
    ['coral-steps', 'reefheart-rod', 'lamplighter-rod'],
    ['mistmere-fen', 'moonrake-rod', 'reefheart-rod'],
    ['emberjaw-caldera', 'hundredheat-rod', 'moonrake-rod'],
    ['frostspire-reach', 'slowfrost-rod', 'hundredheat-rod'],
  ])(
    'has three rods at %s that each lead in one thing and lag in another',
    (area, dearest, before) => {
      // All that were sold before it, and its shop's own but the last on the main path,
      // which is dearer and asks for half the page.
      const known = RODS.slice(
        0,
        RODS.findIndex((rod) => rod.id === dearest),
      );
      // What came to the shop later than the three is of `lateGear.ts`.
      const special = known.filter((rod) => rod.path === 'sidegrade' && rod.soldIn === area);
      expect(special).toHaveLength(3);
      for (const rod of special) {
        const stats = ['lure', 'luck', 'control', 'calm', 'strength'] as const;
        const leads = (stat: (typeof stats)[number]) =>
          known.every((other) => other === rod || other.stats[stat] < rod.stats[stat]);
        const lags = (stat: (typeof stats)[number]) =>
          rod.stats[stat] < (RODS.find((other) => other.id === before)?.stats[stat] ?? 0);
        expect(stats.some(leads), rod.id).toBe(true);
        expect(stats.some(lags), rod.id).toBe(true);
      }
    },
  );

  it('gives a rod light only from the dearer ones up, and never to the first three', () => {
    const lit = RODS.filter((rod) => rod.effect).map((rod) => rod.worth ?? rod.price);
    expect(Math.min(...lit)).toBeGreaterThan(10_000);
  });
});

describe('the parts only some fish have', () => {
  const godsash = (content: Mutable<Content>) => {
    const found = content.fish.find((entry) => entry.id === 'godsash');
    if (!found) throw new Error('No godsash');
    return found.look;
  };

  it('refuses a profile out of order, a spine too short and a band back to front', () => {
    expect(
      changed(
        (content) =>
          (godsash(content).profile = [
            [0, 0.5],
            [0.6, 1],
            [0.4, 1],
            [1, 0.2],
          ]),
      ),
    ).toContain('Fish "godsash": look.profile must list its places in order, from nose to tail.');
    expect(
      changed(
        (content) =>
          (godsash(content).spine = [
            [0, 0],
            [1, 0],
          ]),
      ),
    ).toContain(
      'Fish "godsash": look.spine needs at least 3 corners. Leave it out for a straight fish.',
    );
    expect(
      changed((content) => (godsash(content).marks = [{ color: 0xffffff, from: 0.5, to: 0.2 }])),
    ).toContain('Fish "godsash": look.marks[0].from (0.5) must be below look.marks[0].to (0.2).');
  });
});

describe('boats', () => {
  const boat = (content: Mutable<Content>, id: string) => {
    const found = content.boats.find((entry) => entry.id === id);
    if (!found) throw new Error(`No boat ${id}`);
    return found;
  };

  it('come in fleets: the odd ones earned, the rest for coins, and none for anything else', () => {
    // On top of them the three crews of Lashings give a ship each, and no other crew has one.
    const crews = CONTENT.boats.filter(({ earn }) => earn?.by === 'crew');
    expect(crews).toHaveLength(3);
    const rest = CONTENT.boats.filter((entry) => !crews.includes(entry));
    const sizes = ['working', 'fast', 'deck', 'odd', 'joke'].map(
      (fleet) => rest.filter((entry) => entry.fleet === fleet).length,
    );
    expect(sizes).toEqual([5, 3, 7, 18, 4]);
    for (const entry of CONTENT.boats) expect(entry.soldIn === null).toBe(entry.fleet === 'odd');
  });

  it('are none of them worthless beside another that costs no more', () => {
    const sold = CONTENT.boats.filter((entry) => entry.soldIn !== null && entry.fleet !== 'joke');
    for (const one of sold) {
      const better = sold.filter(
        (other) =>
          other !== one &&
          other.price <= one.price &&
          other.level <= one.level &&
          other.speed >= one.speed &&
          other.turn >= one.turn &&
          other.gather <= one.gather &&
          other.places >= one.places,
      );
      expect(better, one.id).toEqual([]);
    }
    // And none of the twenty is the fastest at its price, or as fast as the second best of all.
    const old = sold.filter(({ id }) => !MORE_BOATS.some((entry) => entry.id === id));
    for (const { id, speed, price, soldIn } of MORE_BOATS) {
      const before = old.filter((other) => other.price <= price).map((other) => other.speed);
      expect(speed, id).toBeLessThan(soldIn === null ? 9 : Math.max(...before));
    }
  });

  it('are earned in many ways, none of them twice', () => {
    const ways = MORE_BOATS.flatMap(({ earn }) => (earn ? [JSON.stringify(earn)] : []));
    expect(ways).toHaveLength(14);
    expect(new Set(ways).size).toBe(14);
  });

  it('refuses a joke boat that is better than the usual one of its price', () => {
    expect(changed((content) => (boat(content, 'sailing-teapot').speed = 9))).toContain(
      'Boat "sailing-teapot": it is better than every usual boat of its price.',
    );
    expect(changed((content) => (boat(content, 'melon-slice').price = 20_000))).toContain(
      'Boat "melon-slice": it is better than every usual boat of its price.',
    );
  });

  it('refuses a helm off the deck, a deck in two parts or outside the hull', () => {
    expect(changed((content) => (boat(content, 'rowboat').helm = { x: 0, z: 3 }))).toContain(
      'Boat "rowboat": its helm is not on its deck.',
    );
    // Without the step, the forecastle is out of reach.
    expect(
      changed((content) => {
        const galleon = boat(content, 'old-galleon');
        galleon.deck = galleon.deck.filter((piece) => piece[0] !== -0.5);
      }),
    ).toContain('Boat "old-galleon": part of its deck cannot be walked to.');
    expect(changed((content) => (boat(content, 'ketch').beam = 2))).toContain(
      'Boat "ketch": a piece of its deck is outside its hull.',
    );
  });

  it('refuses a boat that no mooring takes, or that is sold where no one sells', () => {
    expect(changed((content) => (boat(content, 'old-galleon').length = 18))).toContain(
      'Boat "old-galleon": no mooring at the Boatyard is large enough for it.',
    );
    expect(
      changed((content) => {
        for (const dock of content.boatDocks) dock.sells = false;
      }),
    ).toContain('Boat "rowboat": it is sold in lanternquay, where no dock sells boats.');
  });
});

describe('the sea', () => {
  it('calls every area by the name its id says', () => {
    for (const { id, name } of CONTENT.areas) {
      const said = name.toLowerCase().replace(/^the /, '').replaceAll(' ', '-');
      expect(said).toBe(id.replace(/^the-/, ''));
    }
  });

  it('refuses places too close, too far out or with no landing, and a shop out on the water', () => {
    expect(
      changed((content) => {
        const [home, stack] = content.sea.places;
        if (home && stack) Object.assign(stack, { x: 80, z: 0 });
      }),
    ).toEqual(
      expect.arrayContaining([
        'Place "lanternquay": it is too near Pedlar\'s Stack.',
        'Place "pedlars-stack": no boat can be called there.',
        'Sea: Tamsin Rook at 98.6, 189.6 is in none of its places.',
      ]),
    );
    expect(
      changed((content) => {
        const steps = placeNamed(content.sea, 'coral-steps');
        if (steps) steps.z = 1240;
      }),
    ).toContain('Place "coral-steps": it is too near the edge of the sea to sail round.');
  });
});

describe('bait, charms and bobbers', () => {
  const at = <T extends { id: string }>(list: T[], id: string): T => {
    const found = list.find((entry) => entry.id === id);
    if (!found) throw new Error(`No ${id}`);
    return found;
  };

  it('are as many as the owner asked for', () => {
    expect(CONTENT.baits.length).toBeGreaterThanOrEqual(10);
    // Prizes of quests are on top of these, and what a guild or a stall of Raftmarket gives.
    const own = <T extends { earn?: { by: string } | undefined }>(list: readonly T[]) =>
      list.filter(
        ({ earn }) =>
          ![
            'quest',
            'made',
            'blown',
            'swap',
            'cards',
            'guild',
            'hunt',
            'fish',
            'whiteout',
            'unlanded',
            'stall',
            'festival',
            'homes',
            'dreams',
            'bargains',
            'boss',
            'asked',
          ].includes(earn?.by ?? ''),
      );
    expect(own(CONTENT.charms)).toHaveLength(10);
    // And so are those that belong to the small places, and to the late areas.
    const local = CONTENT.bobbers.filter(({ soldIn, earn }) =>
      ['midway-isles', 'frostspire-reach', 'undersold'].includes(
        soldIn ?? (earn?.by === 'page' ? earn.area : ''),
      ),
    );
    expect(own(CONTENT.bobbers).filter((bobber) => !local.includes(bobber))).toHaveLength(25);
    expect(CONTENT.baits.filter((bait) => bait.coat).length).toBeGreaterThanOrEqual(5);
  });

  it('gives every fish a bait it likes, and says so nowhere a browser can read', () => {
    // A great fish takes any hook, and what only the bird brings up takes none: they like no bait.
    const without: readonly string[] = [GREAT_PAGE, CONTENT.bird.only.area];
    for (const species of FISH.filter(({ area }) => !without.includes(area))) {
      expect(CONTENT.secrets[species.id]?.prefers.bait?.length, species.id).toBeGreaterThan(0);
      expect(JSON.stringify(species)).not.toContain('bait');
    }
  });

  it('refuses a bait that does nothing, or draws nothing', () => {
    expect(changed((content) => delete at(content.baits, 'bread-crust').stats)).toContain(
      'Bait "bread-crust": it does nothing.',
    );
    expect(changed((content) => (at(content.baits, 'bread-crust').draw = 50))).toContain(
      'Bait "bread-crust": it has a draw, but no fish prefers it.',
    );
    expect(changed((content) => (at(content.baits, 'lugworm').draw = 150))).toContain(
      'Bait "lugworm": draw is 150 but must be from 1 to 100.',
    );
  });

  it('refuses a fish that prefers a bait there is none of', () => {
    expect(
      changed((content) => (secret(content, 'wickfish').prefers.bait = ['moon-cheese'])),
    ).toContain('Loadout: a fish prefers the bait "moon-cheese", which does not exist.');
  });

  it("refuses a bait's coat that is worth too much, is missing, or comes without it", () => {
    expect(
      changed((content) => {
        const { coat } = at(content.baits, 'bloodmoon-leech');
        if (coat) coat.chance = 0.1;
      }),
    ).toContain(
      'Bait "bloodmoon-leech": its coat adds 70% to the average price but may add at most 15%.',
    );
    expect(
      changed((content) => (at(content.baits, 'glowpaste').coat = { id: 'velvet', chance: 0.01 })),
    ).toEqual([
      'Bait "glowpaste": its coat "velvet" does not exist.',
      'Coat neon: has no odds, and no bait, rod or enchant gives it.',
    ]);
    expect(changed((content) => (content.rules.variants.coats.neon = { chance: 0.001 }))).toContain(
      'Bait "glowpaste": its coat "neon" also comes without bait.',
    );
  });

  it('refuses a charm that is more than a small bonus, or can never be earned', () => {
    expect(
      changed((content) => (at(content.charms, 'worn-cork').stats = { control: 40 })),
    ).toContain(
      'Charm "worn-cork": stats.control is 40 but must be up to 20 either way, and not 0.',
    );
    expect(
      changed((content) => {
        for (const mythic of [
          'isleback',
          'godsash',
          'harbourlight',
          'bourdon',
          'threadbare',
          'longvigil',
          'grandmoth',
          'the-sky-he-meant',
          'blackdamp',
          'sundog',
          'last-ferry-home',
          'undelivered-morning',
          'what-they-asked-for',
          'quittance',
          'reward-offered',
          'barefoot',
          'somebody-home',
          'ninth-wave',
          'fairweather',
          'the-answer',
          'the-little-sleeper',
          'the-absent-moon',
          'first-of-all',
          'titbit',
          'the-great-low',
          'the-whole-rest',
          'the-counterpane',
          'what-was-quiet',
        ])
          fish(content, mythic).rarity = 'legendary';
        at(content.charms, 'moth-jar').earn = { by: 'rarity', rarity: 'mythic' };
      }),
    ).toContain(
      'Charm "moth-jar": earn needs a fish of rarity mythic or rarer, and there is none.',
    );
    expect(
      changed((content) => {
        content.fish = content.fish.filter(({ area }) => area !== 'godsdeep');
        at(content.charms, 'harbour-knot').earn = { by: 'page', area: 'godsdeep' };
      }),
    ).toContain('Charm "harbour-knot": earn names the page of godsdeep, which has no fish.');
  });

  it('refuses no starting bobber, and a charm slot that no level-up announces', () => {
    expect(changed((content) => content.bobbers.reverse())).toContain(
      'Loadout: the first bobber must be the one everyone starts with: not sold, not earned.',
    );
    expect(changed((content) => (content.levels.charmSlots = [10, 45, 100]))).toContain(
      'Loadout: a charm slot opens at level 45, but no unlock says so.',
    );
  });
});

describe('variants that do not add up are refused', () => {
  const first = <T>(list: T[]): T => {
    const [entry] = list;
    if (!entry) throw new Error('Empty list');
    return entry;
  };

  it('names a coat with no odds, and odds with no coat', () => {
    const problems = changed((content) => {
      first(content.variants.coats).id = 'velvet';
    });
    expect(problems.join()).toContain('Coat velvet');
    expect(problems.join()).toContain('mossback, which is not a coat');
  });

  it('refuses a price past the limit, and a fish nobody could see', () => {
    const problems = changed((content) => {
      const coat = first(content.variants.coats);
      coat.price = 30;
      coat.look.seeThrough = 0.9;
    });
    expect(problems).toHaveLength(2);
  });

  it('refuses coats so common that none is special', () => {
    const problems = changed((content) => {
      const odds = content.rules.variants.coats.glass;
      if (odds) odds.chance = 0.3;
    });
    expect(problems.join()).toContain('at most 33%');
  });
});

describe('bad data is refused in plain words', () => {
  it('names the fish and the field when a number is out of range', () => {
    const problems = changed((content) => {
      fish(content, 'pier-darter').look.belly = 2;
    });
    expect(problems).toEqual(['Fish "pier-darter": look.belly is 2 but must be from 0.1 to 0.9.']);
  });

  it('refuses a lightest weight above the heaviest', () => {
    const problems = changed((content) => {
      fish(content, 'dock-sprat').weight = { min: 2, max: 1 };
    });
    expect(problems).toEqual([
      'Fish "dock-sprat": weight.min (2 kg) must be below weight.max (1 kg).',
    ]);
  });

  it('refuses an id used twice, a badly formed id and a repeated name', () => {
    const problems = changed((content) => {
      fish(content, 'dock-sprat').id = 'pier-darter';
      delete content.secrets['dock-sprat'];
      fish(content, 'tide-gudgeon').name = 'Pebble Perch';
      rod(content, 'quayside-rod').id = 'Quayside Rod';
    });
    expect(problems).toContain('Fish: the id "pier-darter" is used twice across fish and rods.');
    expect(problems).toContain('Fish: two fish are both named "Pebble Perch".');
    expect(problems).toContain(
      'Rod "Quayside Rod": id is "Quayside Rod" but must be lower-case words joined by hyphens, such as "pier-darter".',
    );
  });

  it('refuses a name too long for a menu row or with a character the font lacks', () => {
    const problems = changed((content) => {
      fish(content, 'wickfish').name = 'The Exceedingly Long Wickfish';
      fish(content, 'tidewarden').name = 'Tidewärden';
      fish(content, 'kelp-wrasse').hint = ' ';
    });
    expect(problems).toEqual([
      'Fish "kelp-wrasse": hint is empty.',
      'Fish "wickfish": name is 29 characters but the most is 24.',
      'Fish "tidewarden": name has a character the pixel font cannot draw: "Tidewärden".',
    ]);
  });

  it('refuses a rarity, tail or pattern that does not exist', () => {
    const problems = changed((content) => {
      const species = fish(content, 'rain-mullet');
      (species as { rarity: string }).rarity = 'ultra';
      (species.look.tail as { shape: string }).shape = 'whip';
      species.look.pattern = { kind: 'bars', color: 0x1000000, amount: 2.5 };
    });
    expect(problems).toEqual([
      'Fish "rain-mullet": rarity is "ultra" but must be one of: common, uncommon, rare, epic, legendary, mythic, exotic, prismatic, secret, divine.',
      'Fish "rain-mullet": look.tail.shape is "whip" but must be one of: fork, fan, point, lyre, three, sickle, flukes, none.',
      'Fish "rain-mullet": look.pattern.color is 16777216 but must be a colour from 0x000000 to 0xffffff.',
      'Fish "rain-mullet": look.pattern.amount (bars) is 2.5 but must be a whole number from 1 to 8.',
    ]);
  });

  it('refuses a part with a size out of range, a shape it cannot have, or legs that end before they start', () => {
    const problems = changed((content) => {
      fish(content, 'bollard-crab').look.parts = [
        { part: 'legs', pairs: 9, from: 0.8, to: 0.3, length: 0.5, color: 0 },
        { part: 'claws', at: 2, length: 0.5, size: 0.4, color: -1 },
        { part: 'shell', shape: 'cube' as 'dome', at: 0, size: 1, width: 0.5, color: 0, mark: 0 },
      ];
    });
    expect(problems).toEqual([
      'Fish "bollard-crab": look.parts[0] (legs).pairs is 9 but must be a whole number from 1 to 8.',
      'Fish "bollard-crab": look.parts[0] (legs).from (0.8) must be below look.parts[0] (legs).to (0.3).',
      'Fish "bollard-crab": look.parts[1] (claws).at is 2 but must be from 0 to 1.',
      'Fish "bollard-crab": look.parts[1] (claws).color is -1 but must be a colour from 0x000000 to 0xffffff.',
      'Fish "bollard-crab": look.parts[2] (shell).shape is "cube" but must be one of: dome, spiral, turret, fan.',
    ]);
  });

  it('refuses a fin that ends before it starts', () => {
    const problems = changed((content) => {
      fish(content, 'pebble-perch').look.dorsal = {
        shape: 'sail',
        from: 0.8,
        to: 0.3,
        height: 0.1,
      };
    });
    expect(problems).toEqual([
      'Fish "pebble-perch": look.dorsal.from (0.8) must be below look.dorsal.to (0.3).',
    ]);
  });

  it('refuses a fish with no secret half, and a secret with no fish', () => {
    const problems = changed((content) => {
      content.secrets['ghost-fish'] = secret(content, 'wickfish');
      delete content.secrets.wickfish;
    });
    expect(problems).toEqual([
      'Secret "ghost-fish": there is no fish with this id.',
      'Fish "wickfish": it has no secret half. Add it to the secret file for its area.',
    ]);
  });

  it('refuses a water the area does not have', () => {
    const problems = changed((content) => {
      secret(content, 'kelp-wrasse').habitats = ['lagoon'];
    });
    expect(problems).toEqual([
      'Fish "kelp-wrasse": habitats entry is "lagoon" but must be one of: shallows, harbour, rocks, pond.',
    ]);
  });

  it('refuses a water where nothing is certain to bite', () => {
    const problems = changed((content) => {
      secret(content, 'pebble-perch').habitats = ['shallows'];
      secret(content, 'bollard-crab').habitats = ['harbour'];
    });
    expect(problems).toEqual([
      'Area "lanternquay": habitat "rocks" needs a Common fish with no preferences that the weakest rod (10 kg) can hook, so a cast there always has something to catch.',
    ]);
  });

  it('refuses a water where the weakest rod can hook nothing certain', () => {
    // The harbour's three Common fish, all made too heavy for the 10 kg starter rod.
    const problems = changed((content) => {
      for (const id of ['pier-darter', 'dock-sprat', 'bollard-crab']) {
        fish(content, id).weight = { min: 11, max: 14 };
      }
    });
    expect(problems).toEqual([
      'Area "lanternquay": habitat "harbour" needs a Common fish with no preferences that the weakest rod (10 kg) can hook, so a cast there always has something to catch.',
    ]);
  });

  it('refuses a fish whose behaviour is not built yet', () => {
    const problems = changed((content) => {
      secret(content, 'pier-darter').fight.behaviours = ['leaper', 'darter'];
      delete (content.fight.moves as Partial<Record<string, unknown>>).leaper;
    });
    expect(problems).toContain(
      'Fish "pier-darter": behaviour "leaper" is not built yet. The built ones are: drifter, darter, diver, sulker, feinter, circler, thrasher, skater, froster, burrower, bolter, rider, pair, swaller, shoulderer, doubler, listener, singer, bower, shier, slipper.',
    );
  });

  it('refuses a reel bar wider than 60% of the track, and Calm that would stop a fish', () => {
    const problems = changed((content) => {
      content.reel.bar.widest = 0.8;
      content.fight.calm.least = 0;
    });
    expect(problems).toEqual([
      'Reel rules: bar.widest is 0.8 but must be from 0.05 to 0.6.',
      'Fight rules: calm.least is 0 but must be from 0.3 to 1.',
    ]);
  });

  it('refuses a reel whose hardest fish could not be landed in the time allowed', () => {
    const problems = changed((content) => {
      content.reel.mostSeconds = 30;
    });
    expect(problems).toEqual([
      'Reel rules: progress.fillSeconds.most (31.67 s) is longer than mostSeconds (30 s), so the hardest fish could never be landed.',
    ]);
  });

  it('refuses a cast, a bite or nibbles written the wrong way round', () => {
    const problems = changed((content) => {
      content.cast.distance.least = 12;
      content.cast.hookSeconds = 0.1;
      content.rules.nibbles.earliest = 0.9;
      content.rules.splashGrams = [3000, 400];
    });
    expect(problems).toEqual([
      'Catch rules: nibbles.earliest (0.9) must not be above nibbles.latest (0.8).',
      'Catch rules: splashGrams must rise, but 3000 g is not below 400 g.',
      'Cast rules: distance.least (12 m) must not be above distance.most (9 m).',
      'Cast rules: hookSeconds is 0.1 but must be from 0.5 to 5.',
    ]);
  });

  it('refuses catch numbers that break the limits on luck and sale value', () => {
    const problems = changed((content) => {
      content.rules.mostTemporaryLuck = 3;
      content.rules.mostSaleMultiplier = 40;
    });
    expect(problems).toHaveLength(2);
    expect(problems[0]).toContain('mostTemporaryLuck');
    expect(problems[1]).toContain('mostSaleMultiplier');
  });

  it('refuses looks with repeated styles, a missing build, bad swatches or a lost wardrobe', () => {
    const problems = changed((content) => {
      const { looks } = content;
      looks.styles.hat.push({ id: 'cap', name: 'Cap again' });
      looks.styles.build = [{ id: 'none', name: 'Nothing' }];
      looks.swatches.top.push(0x1000000);
      looks.starting.shoes = 0x123456;
      // An area the data does not have, as a typing mistake would give.
      looks.wardrobes.push({
        area: 'nowhere' as (typeof looks.wardrobes)[number]['area'],
        x: 0,
        z: 0,
      });
      looks.wardrobeReach = 0;
    });
    expect(problems).toEqual(
      expect.arrayContaining([
        'Look style hat "cap" is listed twice',
        'Look part build cannot be "none"',
        'Look colour top: 16777216 is not a colour',
        "The starting look's shoes is not one of its swatches",
        'A wardrobe stands in area nowhere, which does not exist',
        'The wardrobe reach must be more than 0 and at most 5 metres',
      ]),
    );
  });

  it('refuses a bag that is no bigger, dearer or later than the one before, or a first that costs', () => {
    expect(CONTENT.bags.map((bag) => bag.holds)).toEqual([30, 40, 50, 65, 80, 110, 150]);
    const problems = changed((content) => {
      const [first, second, third] = content.bags;
      if (!first || !second || !third) throw new Error('Too few bags');
      first.price = 5;
      second.holds = 30;
      second.level = 9;
      third.price = 200;
    });
    expect(problems).toEqual([
      'Bags: the first must be the one everyone starts with: free, from level 1.',
      'Bag "wicker-creel": must hold more than the one before it.',
      'Bag "oilskin-pack": must cost more than the one before it.',
      'Bag "oilskin-pack": must not open before the one before it.',
    ]);
  });

  it('refuses a shop nowhere, and asking from a rarity that is not one', () => {
    const problems = changed((content) => {
      const { shops } = content;
      shops.merchants = [];
      shops.rodShops.push({
        name: 'Nowhere rods',
        wares: 'lanternquay',
        bags: false,
        area: 'nowhere' as (typeof shops.rodShops)[number]['area'],
        x: 0,
        z: 0,
        reach: 9,
      });
      shops.askBeforeSelling = 'priceless' as typeof shops.askBeforeSelling;
    });
    expect(problems).toEqual(
      expect.arrayContaining([
        'Shops: there is no merchant to sell fish to.',
        'Shops: a rod shop stands in area nowhere, which does not exist.',
        "Shops: a rod shop's reach must be more than 0 and at most 5 metres.",
        'Shops: askBeforeSelling is priceless, which is not a rarity.',
      ]),
    );
  });

  it('refuses a rod whose coat, condition or light does not add up, and a shop with nothing to sell', () => {
    const problems = changed((content) => {
      const rod = content.rods.find((entry) => entry.id === 'reefheart-rod');
      if (!rod) throw new Error('No Reefheart');
      rod.coat = { id: 'velvet', chance: 0.2 };
      rod.needs = { by: 'page', area: 'coral-steps', share: 1.5 };
      rod.effect = { kind: 'embers', colors: [], rate: 90 };
      const [shop] = content.shops.rodShops;
      if (shop) shop.wares = 'scullery';
    }).join('\n');
    expect(problems).toContain('velvet');
    expect(problems).toMatch(/share/);
    expect(problems).toMatch(/sparks|rate/);
    expect(problems).toContain('sells the rods of scullery, and there are none');
  });

  it('refuses two townsfolk of one name, a long greeting and someone with nothing to say', () => {
    const problems = changed((content) => {
      const [first, second] = content.townsfolk.people;
      if (!first || !second) throw new Error('Too few townsfolk');
      second.id = first.id;
      first.greeting = 'A greeting far too long to fit in a bubble on a phone.';
      first.lines = [];
      first.reach = content.townsfolk.greetReach;
    });
    expect(problems).toEqual(
      expect.arrayContaining([
        'Townsfolk: two people are called hattie.',
        'Townsfolk hattie: the greeting must have 1 to 32 letters.',
        'Townsfolk hattie: must have 1 to 6 lines.',
        'Townsfolk hattie: reach must be more than 0 and less than greetReach.',
      ]),
    );
  });

  it('refuses a guide who is nobody, a goal too long or with a strange blank, and a rod step with no ready line', () => {
    const problems = changed((content) => {
      const [meet, , , save] = content.guide.steps;
      if (!meet || !save) throw new Error('Too few guide steps');
      content.guide.guide = 'nobody';
      meet.goal = 'Walk all the way down to the very end of the long pier';
      save.goal = 'Earn {gold} for the {rod}';
      save.ready = undefined;
      meet.lines = [];
    });
    expect(problems).toEqual(
      expect.arrayContaining([
        'Guide: the guide nobody is not one of the townsfolk.',
        'Guide step meet: the goal line must have 1 to 48 letters once filled in.',
        'Guide step meet: must have 1 to 6 lines.',
        'Guide step save: the goal line may hold only {coins} and {rod}.',
        'Guide step save: a step done by buying the rod needs a ready line.',
      ]),
    );
  });

  it('has a shipwright by the boat dock, who will bring out boats', () => {
    const shipwright = CONTENT.townsfolk.people.find((person) => person.role === 'Shipwright');
    expect(shipwright).toBeDefined();
    const [x, z] = QUAY_PLACES.boatDock;
    expect(Math.hypot((shipwright?.x ?? 0) - x, (shipwright?.z ?? 0) - z)).toBeLessThan(6);
  });

  it('refuses a map with deep wading, waters the area lacks, and a model with no footprint', () => {
    const problems = changed((content) => {
      const [map] = content.maps;
      if (!map) throw new Error('No map');
      content.maps = [
        {
          ...map,
          wade: 5,
          openWater: 'lava',
          walls: [[[0, 0]]],
          waters: [
            {
              habitat: 'sky',
              outline: [
                [0, 0],
                [1, 0],
                [1, 1],
              ],
            },
          ],
          obstacles: [{ model: 'castle', x: 0, y: 0, z: 0 }],
          blocking: { ...map.blocking, castle: 2 },
        },
      ];
    });
    expect(problems).toEqual(
      expect.arrayContaining([
        'Map of lanternquay: wade is 5 but must be from 0 to 3 metres.',
        'Map of lanternquay: openWater is lava, which is not a habitat of the area.',
        'Map of lanternquay: wall 1 needs at least 2 corners, each two numbers.',
        'Map of lanternquay: water sky is not a habitat of the area.',
        'Map of lanternquay: castle blocks 2 of its box, but must block more than 0 and at most 1.',
        'Map of lanternquay: castle (version 0) has no footprint. Run pnpm models.',
      ]),
    );
  });

  it('asks for a map of every area that has waters', () => {
    const problems = changed((content) => {
      content.maps = [];
    });
    expect(problems).toContain('Maps: area lanternquay has no map.');
  });

  it('refuses a wait that is upside down, and a level cap the areas do not reach', () => {
    const problems = changed((content) => {
      content.rules.wait = { least: 30, most: 20, floor: 3 };
      content.levels.cap = 250;
    });
    // The last titles and whatever else is for the last levels complain too.
    const late = /^(Title|Rod|Bait|Levels: unlocks)/;
    expect(problems.filter((problem) => !late.test(problem))).toEqual([
      'Area "godsdeep": levels.to is 300 but must be a whole number from 1 to 250.',
      'Catch rules: wait.least (30 s) must not be above wait.most (20 s).',
      'Levels: cap is 250 but the last area ends at level 300.',
    ]);
  });

  it('refuses level unlocks out of order, past the cap or too long for the banner', () => {
    const problems = changed((content) => {
      content.levels.unlocks = [
        { level: 30, words: 'Enchanting at the altar' },
        { level: 20, words: 'Trading with other players' },
        { level: 301, words: 'Too far' },
        { level: 40, words: 'A charm slot, and a great deal more besides that' },
      ];
    });
    expect(problems.filter((problem) => !/^(Loadout|Aquarium|Guilds)/.test(problem))).toEqual([
      'Levels: unlocks[1].level is 20 but must not be below the one before it.',
      'Levels: unlocks[2].level is 301 but must be a whole number from 2 to 300.',
      'Levels: unlocks[3].words must be 1 to 32 letters, to fit the banner.',
    ]);
  });

  it('refuses an aquarium whose rooms do not join, or whose tanks do not fit', () => {
    const problems = changed((content) => {
      const { rooms, tanks, habitats, decor } = content.aquarium;
      content.aquarium.rooms = rooms.map((room) =>
        room.from && room.id === 'reef'
          ? { ...room, from: { room: 'harbour', doorway: room.from.doorway } }
          : room,
      );
      content.aquarium.tanks = tanks.map((tank) => {
        if (tank.id === 'hearthside') return { ...tank, x: -4, price: 0 };
        return tank.id === 'long-water' ? { ...tank, fits: 9, z: -20 } : tank;
      });
      content.aquarium.habitats = habitats.map((habitat) => ({ ...habitat, price: 5 }));
      content.aquarium.decor = decor.map((one) =>
        one.id === 'eelgrass' ? { ...one, tint: 0xffffff } : one,
      );
    });
    expect(problems).toEqual([
      'Aquarium room "reef": its doorway does not join the two rooms.',
      'Tank "hearthside": price is 0 but must be a whole number from 1 to 1000000000.',
      'Tank "hearthside": it stands in another tank.',
      'Tank "hearthside": must cost more than the one before it.',
      'Tank "long-water": fits is 9 but must be from 0.2 to 6.72.',
      'Tank "long-water": it does not stand inside its room.',
      'Aquarium: its first habitat must be free.',
      'Decoration "eelgrass": a light must have a tint, and nothing else may.',
    ]);
  });

  it('refuses an aquarium that earns too much, or feeds and keeps what it cannot', () => {
    const problems = changed((content) => {
      const { income, guestBook } = content.aquarium;
      content.aquarium.income = {
        ...income,
        coins: 0.3,
        hours: { first: 12, wing: 4 },
        bait: { ...income.bait, epic: { hourly: 2, kinds: ['gravel'] } },
        foods: income.foods.map((food) =>
          food.id === 'kelp-cakes' ? { ...food, multiplier: 1.1 } : food,
        ),
      };
      const [first] = guestBook.stickers;
      if (first) content.aquarium.guestBook = { ...guestBook, stickers: [first, first] };
    });
    expect(problems).toEqual([
      'Aquarium income: coins is 0.3 but must be from 0 to 0.25.',
      'Aquarium income: earnings must not wait for more than a day.',
      'Aquarium income: its bait gravel does not exist.',
      'Fish food "kelp-cakes": must do more than the one before it.',
      'Guest book: two foods or stickers are called "heart".',
    ]);
  });

  it('refuses mastery tiers out of order, and reveals at a tier that does not exist', () => {
    const problems = changed((content) => {
      content.book.mastery = [10, 50, 50, 0.5];
      content.book.reveal.odds = 5;
    });
    expect(problems.filter((problem) => !problem.startsWith('Bobber'))).toEqual([
      'Book: mastery[2] is 50 but must be above the tier before it.',
      'Book: mastery[3] is 0.5 but must be a whole number from 1 to 1000000.',
      'Book: reveal.odds is 5 but must be a whole number from 0 to 4.',
      'Book: title is 5 but must be a whole number from 1 to 4.',
    ]);
  });

  it('refuses mastery rewards at no tier, for no such rarity, or past the sale limit', () => {
    const problems = changed((content) => {
      content.book.quickReel = { tier: 0, rarities: ['common', 'golden' as 'common'] };
      content.book.sale = { tier: 3, multiplier: 26 };
    });
    expect(problems).toEqual([
      'Book: quickReel.tier is 0 but must be a whole number from 1 to 5.',
      'Book: quickReel.rarities names golden, which is not a rarity.',
      'Book: sale.multiplier is 26 but must be from 1 to 25.',
    ]);
  });

  it('refuses preferences that are empty, repeated or list everything', () => {
    const problems = changed((content) => {
      secret(content, 'lantern-bream').prefers = { time: [], bait: ['lugworm'] };
      secret(content, 'reed-lancer').prefers = { time: ['day', 'day'], bait: ['lugworm'] };
      secret(content, 'kelp-wrasse').prefers = {
        season: ['spring', 'summer', 'autumn', 'winter'],
        bait: ['lugworm'],
      };
    });
    expect(problems).toEqual([
      'Fish "lantern-bream": prefers.time is empty. Leave it out for no preference.',
      'Fish "reed-lancer": prefers.time lists "day" twice.',
      'Fish "kelp-wrasse": prefers.season lists every choice, which is no preference. Leave it out.',
    ]);
  });

  it('refuses a fish from Uncommon up that is no riddle, and an even liking of nothing', () => {
    const problems = changed((content) => {
      secret(content, 'lantern-bream').prefers = { bait: ['glow-grub'] };
      secret(content, 'dock-sprat').even = ['weather'];
    });
    expect(problems).toEqual([
      'Fish "dock-sprat": even names "weather", which it does not like.',
      'Fish "lantern-bream": it likes 1 thing(s), but from Uncommon up a fish likes two.',
    ]);
  });

  it('refuses a fight with no behaviour, too many, or one that does not exist', () => {
    const problems = changed((content) => {
      secret(content, 'pier-darter').fight.behaviours = [];
      secret(content, 'dock-sprat').fight.behaviours = ['drifter', 'darter', 'diver', 'sulker'];
      (secret(content, 'tide-gudgeon').fight as { behaviours: string[] }).behaviours = ['spinner'];
      secret(content, 'pebble-perch').fight.tempo = 1.5;
    });
    expect(problems).toEqual([
      'Fish "pier-darter": fight.behaviours has 0 entries but must have 1 to 3.',
      'Fish "dock-sprat": fight.behaviours has 4 entries but must have 1 to 3.',
      'Fish "tide-gudgeon": fight.behaviours entry is "spinner" but must be one of: drifter, darter, diver, sulker, feinter, circler, leaper, thrasher, skater, froster, burrower, bolter, rider, pair, swaller, shoulderer, doubler, listener, singer, bower, shier, slipper.',
      'Fish "pebble-perch": fight.tempo is 1.5 but must be from 0 to 1.',
    ]);
  });

  it('refuses rarity chances that do not add up to 1 or pass their ceiling', () => {
    const problems = changed((content) => {
      content.odds.tiers.rare = { chance: 0.19, most: 0.1 };
    });
    expect(problems).toEqual([
      'Catch odds: rare.most (0.1) is below its plain chance (0.19).',
      'Catch odds: the plain chances add up to 1.1 but must add up to 1.',
    ]);
  });

  it('refuses a rod ladder that is out of order, too steep or gets worse', () => {
    const problems = changed((content) => {
      rod(content, 'quayside-rod').price = 100;
      rod(content, 'lamplighter-rod').stats.calm = 0;
    });
    expect(problems).toEqual([
      'Rod "lamplighter-rod": its price (2500) is 25.0 times that of "quayside-rod" (100). Main-path rods must be listed in order, each 2 to 5 times the last.',
      'Rod "lamplighter-rod": stats.calm (0) is below that of "quayside-rod" (5). A main-path rod is never worse than the one before it.',
    ]);
  });

  it('refuses a starter rod that costs coins and a shop rod that is free', () => {
    const problems = changed((content) => {
      const starter = rod(content, 'driftwood-rod');
      starter.price = 50;
      starter.soldIn = 'lanternquay';
    });
    expect(problems[0]).toBe(
      'Rods: the first main-path rod, "driftwood-rod", must be free: it is the one every player starts with.',
    );
    const free = changed((content) => {
      rod(content, 'quayside-rod').price = 0;
    });
    expect(free).toContain(
      'Rod "quayside-rod": it is sold in a shop, so its price must be above 0.',
    );
  });

  it('refuses an area list with a gap in its levels, or fish in an area with no water', () => {
    const problems = changed((content) => {
      const coral = content.areas[1];
      if (coral?.levels) coral.levels.from = 20;
      const last = content.areas.find(({ id }) => id === 'godsdeep');
      if (last) Object.assign(last, { baseXp: 0, habitats: [] });
    });
    expect(problems).toContain(
      'Area "coral-steps": levels.from is 20 but the area before it ends at level 15.',
    );
    expect(problems).toContain('Area "godsdeep": it has fish, so baseXp must be above 0.');
    expect(problems).toContain('Area "godsdeep": it has fish, so it needs at least one habitat.');
  });
});

describe('quests that cannot be followed are refused', () => {
  it('names the step whose goal is too long, and the one with nothing to say meanwhile', () => {
    const problems = changed((content) => {
      const first = quest(content, 'what-the-tide-took').steps[0];
      if (!first) throw new Error('No first step');
      first.goal = 'Pick up every last glass float along the whole of the long beach';
      delete first.waiting;
    });
    expect(problems).toEqual([
      'Quest "what-the-tide-took": the goal of step 1 is 64 characters but the most is 46.',
      'Quest "what-the-tide-took": step 1 must say what the giver answers meanwhile.',
    ]);
  });

  it('refuses people, fish and things that are not there', () => {
    const problems = changed((content) => {
      quest(content, 'clean-hands').giver = 'nobody';
      const supper = quest(content, 'supper-for-six').steps[0]?.task;
      if (supper?.by === 'bring') supper.fish = 'paper-fish';
      const owls = quest(content, 'the-old-watchers').steps[0]?.task;
      if (owls?.by === 'solve') owls.puzzle = 'new-watchers';
    });
    expect(problems).toContain(
      'Quest "clean-hands": its giver nobody is not one of the townsfolk.',
    );
    expect(problems).toContain('Quest "supper-for-six": paper-fish is not a fish.');
    expect(problems).toContain('Quest "the-old-watchers": "new-watchers" is not a puzzle.');
    expect(problems).toContain('Puzzle "old-watchers": no quest asks for it.');
  });

  it('refuses a quest that waits for a later one, or that ends with nobody there', () => {
    const problems = changed((content) => {
      quest(content, 'supper-for-six').needs = { quests: ['the-jugs-song'] };
      quest(content, 'the-shy-pond').steps.pop();
    });
    expect(problems).toContain(
      'Quest "supper-for-six": it needs "the-jugs-song", which is not a quest before it in the list.',
    );
    expect(problems).toContain(
      'Quest "the-shy-pond": its last step must end beside a person, who gives the prize.',
    );
  });

  it('refuses two spots of one quest with the same name, even in different steps', () => {
    const problems = changed((content) => {
      const steps = quest(content, 'three-cuttings').steps;
      if (steps[0]) steps.unshift(structuredClone(steps[0]));
    });
    expect(problems).toEqual(['Quest "three-cuttings": two of its spots are called "near".']);
  });

  it('refuses a sight that is of no known kind, or too far off to be seen from the place', () => {
    const problems = changed((content) => {
      const pond = quest(content, 'the-shy-pond').steps[0]?.task;
      if (pond?.by !== 'visit' || !pond.sight) throw new Error('Nothing to see at the pond');
      pond.sight.kind = 'ghosts' as 'lights';
      pond.sight.x = pond.x + 9;
      pond.sight.z = pond.z;
    });
    expect(problems).toEqual([
      'Quest "the-shy-pond": the kind of its sight is "ghosts" but must be one of: lights, flare, answer, bottle.',
      'Quest "the-shy-pond": the distance to its sight is 9 but must be from 0 to 6.',
    ]);
  });

  it('refuses a least price that is no price, or for no rarity', () => {
    const problems = changed((content) => {
      content.requests.least = { common: 0, shiny: 50 } as typeof content.requests.least;
    });
    expect(problems).toEqual([
      'Requests: least.common is 0 but must be a whole number from 1 to 10000.',
      'Requests: a rarity in least is "shiny" but must be one of: common, uncommon, rare, epic, legendary, mythic, exotic, prismatic, secret, divine.',
    ]);
  });

  it('refuses a puzzle that is solved before anybody touches it, or has no whole answer', () => {
    const problems = changed((content) => {
      const owls = content.puzzles.find(({ id }) => id === 'old-watchers');
      const answer = content.answers['old-watchers']?.pieces;
      if (owls?.pieces[0] && answer?.[0] !== undefined) owls.pieces[0].turn = answer[0];
      content.answers['jugs-song'] = { pieces: [4, 3, 2, 1, 1] };
    });
    expect(problems).toEqual([
      'Puzzle "old-watchers": every piece must begin turned the wrong way.',
      'Puzzle "jugs-song": its answer must name each piece once.',
    ]);
  });
});

describe('what a quest sends people to is there as they are told', () => {
  const finds = CONTENT.quests.flatMap(({ id, steps }) =>
    steps.flatMap(({ task }) => (task.by === 'find' ? [{ quest: id, ...task }] : [])),
  );
  const standing = (model: string) =>
    ISLETS.flatMap(({ things }) => things.filter((one) => one.model === model));

  it('has a rail under every ribbon to tie, turned the same way', () => {
    const ribbons = finds.flatMap(({ leaves, spots }) => (leaves === 'tied-ribbon' ? spots : []));
    expect(ribbons).toHaveLength(3);
    for (const { id, x, y, z, turn = 0 } of ribbons) {
      const rail = standing('wish-ribbons').find((one) => Math.hypot(one.x - x, one.z - z) < 0.05);
      expect(rail?.y, id).toBe(y);
      expect(rail?.turn ?? 0, id).toBeCloseTo((turn * Math.PI) / 180);
    }
  });

  it('has the other foot at its spot, and as long as the puddle on the stair', () => {
    const [spot] = finds.find(({ quest }) => quest === 'the-other-foot')?.spots ?? [];
    const [foot] = standing('giant-footprint');
    if (!spot || !foot) throw new Error('No footprint');
    expect(Math.hypot(foot.x - spot.x, foot.z - spot.z)).toBeLessThan(0.05);
    const [, from = 0, , to = 0] = footprints['giant-footprint'][0] ?? [];
    const puddle = [
      ...stair.pools.heel.outline.map(([, z = 0]) => z),
      ...stair.toes.map(([, z = 0, across = 0]) => z - across),
    ];
    const length = Math.max(...puddle) - Math.min(...puddle);
    expect(Math.abs((to - from) * (foot.scale ?? 1) - length)).toBeLessThan(0.2);
  });
});

describe('the secret half stays on the server', () => {
  const source = import.meta.dirname;

  /** Every file reachable from `start` through relative imports. */
  function reachable(start: string, seen = new Set<string>()): Set<string> {
    if (seen.has(start)) return seen;
    seen.add(start);
    const text = readFileSync(start, 'utf8');
    for (const match of text.matchAll(/from\s+'(\.[^']+)'/g)) {
      const target = match[1];
      if (target) reachable(resolve(dirname(start), target), seen);
    }
    return seen;
  }

  function filesUnder(folder: string): string[] {
    return readdirSync(folder).flatMap((name) => {
      const path = join(folder, name);
      return statSync(path).isDirectory() ? filesUnder(path) : [path];
    });
  }

  it('is not reachable from the public entry', () => {
    const files = [...reachable(join(source, 'index.ts'))].map((file) =>
      file.slice(source.length + 1).replaceAll('\\', '/'),
    );
    expect(files).toContain('fish/lanternquay.ts');
    expect(files.filter((file) => file.startsWith('secret'))).toEqual([]);
  });

  it('is never imported by the client', () => {
    const client = resolve(source, '../../../apps/client');
    const files = [...filesUnder(join(client, 'src')), join(client, 'vite.config.ts')];
    const guilty = files.filter((file) => readFileSync(file, 'utf8').includes('content/secret'));
    expect(guilty).toEqual([]);
  });
});

describe('guilds', () => {
  const problemsOf = (guilds: Partial<typeof CONTENT.guilds>): string[] =>
    validate({ ...CONTENT, guilds: { ...CONTENT.guilds, ...guilds } });

  it('have a hall whose rooms open one after another, and all of them in the end', () => {
    const [first, second, ...more] = CONTENT.guilds.sizes;
    if (!first || !second) throw new Error('no sizes');
    const swapped = { ...first, tanks: second.tanks };
    expect(
      problemsOf({ sizes: [swapped, { ...second, tanks: first.tanks }, ...more] }),
    ).not.toEqual([]);
    expect(problemsOf({ sizes: [first, second] }).join()).toContain('no size of guild opens');
  });

  it('are refused hours that never have their turn, and too few fish for a bounty', () => {
    const { bounty } = CONTENT.guilds;
    expect(problemsOf({ bounty: { ...bounty, everyHours: 5 } })).toEqual([
      'Guilds: bounty.everyHours must divide 24, or not every hour would have its turn.',
    ]);
    expect(problemsOf({ bounty: { ...bounty, fish: bounty.fish.slice(0, 8) } })).toEqual([
      'Guilds: there must be three times as many bounty fish as its days of rest.',
    ]);
  });

  it('are told of by the clerk with the level and price they really ask', () => {
    const { clerk, joinLevel, found } = CONTENT.guilds;
    const said = CONTENT.townsfolk.people.find(({ id }) => id === clerk)?.lines.join(' ') ?? '';
    expect(said).toContain(`Level ${joinLevel} will do`);
    expect(said).toContain(
      `level ${found.level} with ${found.coins.toLocaleString('en-US')} coins`,
    );
  });

  it('make crests with no name twice, 19,008 in all', () => {
    const { shapes, symbols, colors } = CONTENT.guilds.crest;
    expect(shapes.length * symbols.length * colors.length * (colors.length - 1)).toBe(19_008);
  });
});

describe('the puzzles of Mistmere Fen say their own answers', () => {
  it('each stripe of light falls within a degree of the way its lamp must face', () => {
    const answer = CONTENT.answers['five-sunk-lamps']?.pieces ?? [];
    SUNK_LAMPS.forEach(({ x, z, shone }, i) => {
      const way = (Math.atan2(shone.x - x, shone.z - z) * 180) / Math.PI;
      const off = Math.abs(((way - (answer[i] ?? 0) * 45 + 540) % 360) - 180);
      expect(off, `lamp ${i + 1}`).toBeLessThan(1);
      const next = SUNK_LAMPS[i + 1];
      if (next) expect(shone).toEqual({ x: next.x, z: next.z });
    });
  });

  it('the door-bells are pulled in the order the windows go dark', () => {
    const bells = PUZZLES.find(({ id }) => id === 'lights-out')?.pieces ?? [];
    const order = (CONTENT.answers['lights-out']?.pieces ?? []).map((i) => bells[i]?.id);
    expect(order).toEqual(GOOD_NIGHTS.map(({ house }) => house));
  });
});

describe('the hunts', () => {
  const hunt = (content: Mutable<Content>, id: string) => {
    const found = content.hunts.hunts.find((one) => one.id === id);
    if (!found) throw new Error(`No hunt ${id}`);
    return found;
  };

  it('say where and never what, in news and in name', () => {
    expect(
      changed((content) => {
        hunt(content, 'yawnshell').words.news = 'Yawnshell is here.';
      }),
    ).toContain('Hunt "yawnshell": its news names it.');
  });

  it('are refused without a fish, a body or a secret half', () => {
    expect(
      changed((content) => {
        hunt(content, 'yawnshell').fish = 'kelp-wrasse';
      }),
    ).toContain('Hunt "yawnshell": its fish "kelp-wrasse" is not a great fish.');
    expect(
      changed((content) => {
        hunt(content, 'hum-below').body = [];
      }),
    ).toContain('Hunt "hum-below": it has no body to pull at.');
    expect(
      changed((content) => {
        delete (content.huntSecrets as Record<string, unknown>)['long-lantern'];
      }),
    ).toContain('Hunt "long-lantern": it has no secret half.');
  });

  it('have work that is paid wherever a rod can be too weak', () => {
    expect(
      changed((content) => {
        hunt(content, 'yawnshell').pays.helped = { coins: 0, xp: 0 };
      }).some((problem) => problem.startsWith('Hunt "yawnshell"')),
    ).toBe(true);
  });
});

describe('the crews of Lashings', () => {
  const changed = (change: (content: typeof CONTENT) => void): string => {
    const copy = structuredClone(CONTENT);
    change(copy);
    return validate(copy).join('\n');
  };

  it('refuses a rank whose gift nothing earns, and trust that goes down', () => {
    const [bailers] = CONTENT.crews.crews;
    expect(bailers?.ranks[4]?.gift).toEqual({ is: 'boat', boat: 'bailers-tub' });
    expect(
      changed(({ crews }) => {
        const rank = crews.crews[0]?.ranks[4];
        if (rank) Object.assign(rank, { gift: { is: 'boat', boat: 'rowboat' } });
      }),
    ).toContain('what rank 5 gives is not earned by that rank');
    expect(
      changed(({ crews }) => {
        const rank = crews.crews[1]?.ranks[3];
        if (rank) Object.assign(rank, { trust: 2 });
      }),
    ).toContain('the trust of rank 4');
  });

  it('refuses a job with somebody who is not there, and a ware sold under what a shop asks', () => {
    expect(
      changed(({ crews }) => {
        const task = crews.jobs.find(({ quest }) => quest.id === 'bailers-oakum-3')?.quest.steps[0]
          ?.task;
        if (task) Object.assign(task, { person: 'nobody' });
      }),
    ).toContain('nobody is not one of the townsfolk');
    expect(
      changed(({ haggle }) => {
        const ware = haggle.goods[0];
        if (ware) Object.assign(ware, { worth: 10 });
      }),
    ).toContain('it is not worth what a shop asks');
  });
});
