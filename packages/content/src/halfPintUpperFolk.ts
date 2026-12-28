import { inRoom } from './insides/index.ts';
import { SHUT_BEACH, SHUT_LANDS, SHUT_SAND, SHUT_SPOTS } from './insides/shutBeachInside.ts';
import type { Flight, HiddenPlace, Quest, Title, Townsperson } from './types.ts';

/**
 * Who has to do with the Corks and with the wrong turn of the Half-Pint (task 5.123.4): Effie
 * Gasket, on whose chart there are no corks, and the attendant of a beach that is shut. He has
 * kept it shut for eleven months, and would so like somebody to sit down on it.
 */
const { desmond, chair, june } = SHUT_SPOTS;
const spot = (id: string, x: number, z: number, tells: string) => ({
  ...{ id, ...inRoom(SHUT_BEACH, x, z), y: SHUT_SAND, tells: [tells] },
});

export const HALF_PINT_UPPER_FOLK: readonly Townsperson[] = [
  {
    id: 'desmond',
    name: 'Desmond Flagg',
    role: 'Beach attendant',
    area: 'lanternquay',
    ...inRoom(SHUT_BEACH, desmond.x, desmond.z),
    y: SHUT_SAND,
    turn: 14,
    reach: 2.3,
    greeting: 'We are shut till June.',
    lines: [
      'Did you not read the notice? It is over the tunnel. It is as large as I could make it.',
      'Yes, the sun is out. It is out of season. I have spoken to it.',
      'Huts, one, two and two. All shut. The stall, shut. The sea I cannot shut. I have put up a notice.',
      'Forty-one deck-chairs, stacked. The last I leave out. It is broken. It is not broken. Do not tell anybody.',
      'In June you will not know the place. There will be a queue. I have the rope for it ready.',
    ],
    after: {
      quest: 'shut-till-june',
      line: 'You again. We are shut, of course. The chair is where you left it. I have not moved it at all.',
    },
    says: [
      {
        when: { time: ['night'] },
        greet: 'It is still light. I know.',
        line: 'It is night up there, is it? It is a quarter past two here. It has been for some time.',
      },
      {
        when: { friend: true },
        line: 'Two of you! That is very nearly a season.',
      },
      {
        when: { been: 'the-warm-patch' },
        line: 'You have been behind the huts. I do not go behind the huts. One could get used to it.',
      },
    ],
  },
];

export const HALF_PINT_UPPER_QUESTS: readonly Quest[] = [
  {
    id: 'pass-it-on',
    name: 'Pass It On',
    kind: 'errand',
    giver: 'effie',
    needs: { level: 60, quests: ['the-size-of-a-bath'] },
    ask: [
      'Something KNOCKED on her last night. From below. I counted. It was a hundred knocks, one after another.',
      'Past the edge of the Green there are floats. As big as carts. If they are mines, I would like to know. From up here.',
      'Would you give one a nudge? A gentle one. With you in her, and me in the shed, under the bench.',
    ],
    replies: [
      {
        say: 'And if they are mines?',
        answer: 'Then we shall both know at once, and I shall have been right all along.',
      },
      {
        say: 'Is it cold down there?',
        answer:
          'Bitterly. She wants a stove in her. There is one in the Green, on a table, if you please.',
      },
    ],
    no: 'No. One does not go about nudging things. Very wise.',
    steps: [
      {
        goal: 'Nudge a cork, and be carried along, twice',
        waiting:
          'Keep her moving as it passes. What lies still is left where it lies. So I am told.',
        task: { by: 'act', act: 'corks', count: 2 },
      },
      {
        goal: 'Land four fish among the Corks',
        waiting:
          'Four, from down there. If fish live among them, they cannot be mines. Fish are cowards.',
        task: { by: 'catch', count: 4, area: 'half-pint', habitat: 'the-corks' },
      },
      {
        goal: 'Tell Effie Gasket what knocked',
        task: {
          by: 'talk',
          person: 'effie',
          lines: [
            'Corks. On a NET. Somebody has a net, down there, with floats on it as big as carts.',
            'So they are not dangerous at all. Only whoever ties knots in it is. Good. Good! I shall stay under here.',
            'This is for you. I wrote "danger money" on it, and then I crossed out "danger". It is still money.',
          ],
        },
      },
    ],
    prize: { coins: 5000, xp: 8000 },
  },
  {
    id: 'shut-till-june',
    name: 'Shut Till June',
    kind: 'errand',
    giver: 'desmond',
    needs: { level: 75 },
    soon: 'We are shut. Come back in June. Or at level 75. Whichever is the later.',
    ask: [
      'Eleven months I have kept this beach shut. Nobody has ever come and been told so. You are the first.',
      'Could I do it properly? There is an order to it. First you read the notices. All three. I painted them myself.',
    ],
    replies: [
      {
        say: 'Who told you to shut it?',
        answer:
          'It was shut when I came. One does not simply open a thing. There would have to be a form.',
      },
      {
        say: 'It is a lovely day.',
        answer:
          'It is, is it not? It is wasted. It is every day. I try not to look at it directly.',
      },
    ],
    no: 'Quite right. We are shut. Good day.',
    steps: [
      {
        goal: 'Read the three notices on the beach',
        waiting:
          'Three. By the huts, by the boats, and one over by the rocks, for people who will not be told.',
        task: {
          by: 'find',
          label: 'Read the notice',
          reach: 2,
          spots: [
            spot(
              'notice-huts',
              -3.6,
              -2.6,
              '"BEACH SHUT TILL JUNE." Under it, smaller: "This means you. Whoever you are."',
            ),
            spot(
              'notice-boats',
              10.4,
              2.3,
              '"NO BOATS. NO BALLS. NO BATHING." And in pencil: "No bathers, either."',
            ),
            spot(
              'notice-rocks',
              -11.5,
              2.2,
              '"THE SEA IS OUT OF ORDER." Somebody has drawn an arrow, in case one could not find it.',
            ),
          ],
        },
      },
      {
        goal: 'Land three fish off the shut beach',
        waiting:
          'There is nothing in there. It is out of season. Three of nothing, please, for the book.',
        task: { by: 'catch', count: 3, area: 'half-pint', habitat: 'out-of-season' },
      },
      {
        goal: 'Sit a while by the one deck-chair',
        waiting:
          'Now you go. That is the order. But I am going to look at the huts for a bit. The huts. Not the chair.',
        task: {
          by: 'still',
          ...inRoom(SHUT_BEACH, chair.x, chair.z + 1.1),
          reach: 2.2,
          seconds: 20,
          reads: [
            'The sun is warm on one side of you. The sea comes in, looks, and goes out again.',
            'A long way off somebody is counting huts, out loud, very slowly, so that you can hear that he is not looking.',
          ],
        },
      },
      {
        goal: 'Tell Desmond Flagg that you were never here',
        task: {
          by: 'talk',
          person: 'desmond',
          lines: [
            'I saw nothing. I was counting huts. There are three. I counted them eleven times.',
            'Was it ... nice? Was the chair all right? I oil it. I do not know why I oil it.',
            'Here. It is out of the till for the ices. Nobody has bought an ice. We are shut, you see. Till June.',
          ],
        },
      },
    ],
    prize: { coins: 8000, xp: 11_000 },
  },
];

export const HALF_PINT_UPPER_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'not-this-way',
    island: 'half-pint-yard',
    name: 'Not this way',
    hint: 'A tunnel in the Snow says NOT THIS WAY. It is quite right.',
    ...inRoom(SHUT_BEACH, SHUT_LANDS.x, SHUT_LANDS.z),
    y: SHUT_SAND,
    reach: 2,
    lines: [
      'You come up into bright sun. There is a beach, with huts, and a stall, and forty-one deck-chairs. All shut.',
      'A man in a peaked cap looks at you, looks at his watch, and shakes his head.',
    ],
    prize: { coins: 3000, xp: 3500 },
  },
  {
    id: 'the-warm-patch',
    island: 'half-pint-yard',
    name: 'June, behind the huts',
    hint: 'On a beach that is shut till June somebody has left a little of it out.',
    label: 'Stand in it',
    ...inRoom(SHUT_BEACH, june.x, june.z),
    y: SHUT_SAND,
    reach: 1.5,
    lines: [
      'Behind the huts, on a patch no larger than a towel, it is June. There is a band playing. Somebody drops an ice.',
      'You take a step back, and it is March. You take a step forward. You stay for rather longer than you meant to.',
    ],
    prize: { coins: 3500, xp: 4000 },
  },
];

export const HALF_PINT_UPPER_TITLES: readonly Title[] = [
  { id: 'corked', name: 'Put a Cork in It', earn: { by: 'quest', quest: 'pass-it-on' } },
  { id: 'out-of-season', name: 'Out of Season', earn: { by: 'quest', quest: 'shut-till-june' } },
];

export const HALF_PINT_UPPER_FLIGHTS: readonly Flight[] = [
  { place: SHUT_BEACH, line: 'Lovely weather. Shut', seconds: 4, stops: [[-5, 1.4, -3]] },
];
