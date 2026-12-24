import { inRoom } from './insides/index.ts';
import { TEMPLE_FLOOR } from './insides/swelterInsides.ts';
import { onSwelter } from './places/swelter/at.ts';
import { LEVEL } from './places/swelter/shape.ts';
import { PAPER_WAYS } from './trials.ts';
import type { HiddenPlace, Puzzle, Quest, Title, Townsperson } from './types.ts';

/**
 * The people of Swelter who came after the first four (`swelterFolk.ts`), the tale of
 * the place, a chain, the errands and a trial at the reel (tasks 5.66.4 and 5.116.4).
 * Every line must be true of the game, as in `townsfolk.ts`.
 */
const { town: TOWN, low: LOW, court: COURT } = LEVEL;

/** Before the stone face in the court, and by the stumps in the Huff. */
const BEFORE_THE_FACE = onSwelter(28, -87.2);
const STUMPS = onSwelter(-60.4, -49.6);
const NIGHT_MIDDLE = onSwelter(-69, 16);
const COSIMA = onSwelter(-10.8, -82.6);

export const SWELTER_MORE_FOLK: readonly Townsperson[] = [
  {
    // The stone idol of the temple. It speaks once in a day of the game.
    id: 'asked',
    name: 'The One Asked',
    role: 'Stone',
    area: 'lanternquay',
    ...onSwelter(28.4, -89.8),
    y: COURT,
    turn: 0,
    reach: 3.2,
    neck: 1.7,
    greeting: '...',
    daily: '(It is looking at you. It has said what it had to say today.)',
    lines: [
      'RAIN. YES. I HEARD THE FIRST TIME.',
      'SOMEBODY LEFT A CUP HERE ONCE. IT WAS NOT FOR ME. I LOOKED AFTER IT.',
      'THERE USED TO BE FIVE KINDS. I HAD A FAVOURITE. NOBODY ASKED WHICH.',
      'IT IS NOT THAT I MIND. IT IS THAT NOBODY WONDERED.',
      'A FROG SAT ON MY HEAD FOR A HUNDRED YEARS. WE DID NOT SPEAK. IT WAS NICE.',
      'YOU HAVE COME BACK. PEOPLE DO, FOR THE RAIN. IS IT FOR THE RAIN?',
    ],
    says: [
      {
        when: { done: 'one-moment-please', days: 1 },
        line: 'WELL, SINCE YOU ASK. A LITTLE STIFF. BUT I HAVE SOMETHING TO LOOK FORWARD TO NOW. IT IS A TUESDAY.',
      },
      {
        when: { carrying: { fish: 'what-they-asked-for' } },
        line: 'OH. THAT ONE. I SENT IT YEARS AGO. SO IT HAS BEEN DELIVERED AFTER ALL.',
      },
    ],
  },
  {
    id: 'placid',
    name: 'Keeper Placid',
    role: 'Keeper of the shrine',
    area: 'lanternquay',
    ...onSwelter(-70.6, 13.6),
    y: LOW,
    turn: 60,
    reach: 2.4,
    greeting: 'Zzz. I am thinking.',
    pose: 'sits',
    neck: 1.16,
    asleep: ['dawn', 'day', 'night'],
    lines: [
      'I was not asleep. I was thinking with my eyes shut. It lets less of it out.',
      'If you wake up on this grass, the trees behind the vine have sighed at you. It is not personal. Yes, it is.',
      'Sweet-nod grows in this bed after dark. Behind an ear, and they take you for family until it wilts at dawn.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'They are all open, are they not? I can tell without looking. I can tell everything without looking.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'It is not raining on me. I have thought about it very carefully, and I am somewhere else.',
      },
      {
        when: { done: 'do-not-wake-placid', days: 1 },
        line: 'Somebody has put the ceiling lower. I approve. It drums less, and I have got as far as the second thought.',
      },
    ],
  },
  {
    // The three of the Night Bed: rose, yellow and blue. They are flowers, and shut by day.
    id: 'corolla',
    name: 'Madam Corolla',
    role: 'Flower, rose',
    area: 'lanternquay',
    ...onSwelter(-73.6, 12.4),
    y: LOW,
    turn: 48,
    reach: 2.4,
    neck: 1.3,
    greeting: 'Look, one has got loose!',
    asleep: ['dawn', 'day'],
    lines: [
      'You poor thing. You have come right out of the ground. Does nobody water you?',
      'We three were planted on the same evening, and I am the only one who came up in a proper colour.',
      'Mr Sepal will tell you that yellow is a colour. One nods. One does not have to agree with a nod.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        line: 'Hold on to something, dear. Without roots, one good gust and you would be somebody else entirely.',
      },
      {
        when: { friend: true },
        greet: 'A whole BED of them!',
        line: 'Two of you, side by side. And neither has shaded out the other. I call that breeding.',
      },
      {
        when: { done: 'offended', days: 2 },
        line: 'Our cousins send word by the moths now. It is one word, and it is late. But it is a kind one.',
      },
    ],
  },
  {
    id: 'sepal',
    name: 'Mr Sepal',
    role: 'Flower, yellow',
    area: 'lanternquay',
    ...onSwelter(-75.6, 17),
    y: LOW,
    turn: 80,
    reach: 2.2,
    neck: 1.3,
    greeting: 'She is wrong, you know.',
    asleep: ['dawn', 'day'],
    lines: [
      'It is a matter of record that yellow came first. Then somebody spilt something, and there was rose.',
      'People are flowers that went looking for the sun and forgot to come home. It is very sad. Have you tried mud?',
      'Bud says that it is all the same after dark. Bud is young. After dark is when it MATTERS.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        line: 'I open first. Then she does, and says she was first. I let it go. I have let it go every evening.',
      },
      {
        when: { season: ['autumn'] },
        line: 'I hear that elsewhere the leaves turn yellow, and people travel to see it. I simply mention it.',
      },
      {
        when: { done: 'good-evening-roots' },
        line: 'You kept still for a whole moment. I said to the others: there is a stem in that one after all.',
      },
    ],
  },
  {
    id: 'bud',
    name: 'Bud',
    role: 'Flower, blue so far',
    area: 'lanternquay',
    ...onSwelter(-70.2, 10.2),
    y: LOW,
    turn: 15,
    reach: 2.2,
    neck: 1.08,
    greeting: 'Do it again! With the feet!',
    asleep: ['dawn', 'day'],
    lines: [
      'I am blue. I think. I have not finished. They both say that I shall grow out of it, into theirs.',
      'When you walk, how does the ground know that it is you? With us it always knows.',
      'I am going to be a tree. Or a moth. Or you. I have until the spring to decide.',
    ],
    says: [
      {
        when: { season: ['spring'] },
        line: 'It is spring! I have to decide! I have decided to decide in the summer.',
      },
      {
        when: { carrying: { special: 'coat' } },
        line: 'That fish has changed its colour. ALL of it. So one can. Do not tell the other two that you showed me.',
      },
      {
        when: { done: 'good-evening-roots', days: 1 },
        line: 'I tried it, what you did. The jumping. I came up a whole finger. Nobody has noticed. Do not look down.',
      },
    ],
  },
  {
    id: 'basil',
    name: 'Basil Frond',
    role: 'Leaf-warden',
    area: 'lanternquay',
    ...onSwelter(-12.6, 66.6),
    y: TOWN,
    turn: 130,
    reach: 2.3,
    greeting: 'That one. No, up.',
    lines: [
      'We mind the leaf. It is one leaf, over the whole town, and somebody has to know which.',
      'Cyprian and I agree about everything. The hours, the oil, the ladder. Everything but which leaf it is.',
      'It is THAT one. The large one. He says it is the other. There is no other. I have shown him.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'Hold the pole!',
        line: 'It lifts a little in a wind like this. If it should go, we shall at last find out which one it was.',
      },
      {
        when: { time: ['night'] },
        line: 'It folds by a hand at night. I say good night to it. Cyprian says good night too, but to the wrong one.',
      },
      {
        when: { done: 'one-moment-please', days: 2 },
        line: 'In that minute when it stopped, neither of us said anything. We were both looking at the same leaf.',
      },
    ],
  },
  {
    id: 'cyprian',
    name: 'Cyprian Frond',
    role: 'Leaf-warden',
    area: 'lanternquay',
    ...onSwelter(-10.2, 64.2),
    y: TOWN,
    turn: -50,
    reach: 2.2,
    greeting: 'Not that one. The other.',
    lines: [
      'My brother minds a leaf. I say nothing against it. I only say that it is not the one we are paid for.',
      'Ours is older. Greener, underneath. You would know it at once if Basil were not standing in front of it.',
      'We have one ladder and one can of oil, and have shared both for thirty years without a cross word but that.',
    ],
    says: [
      {
        when: { weather: ['clear'] },
        line: 'When it is clear out at sea you can see right through it. Both of them. That is to say, all of it.',
      },
      {
        when: { number: { of: 'landed', least: 500 } },
        line: '{n} fish, and I am sure that you never once asked which. That is the difference between us and fishing.',
      },
      {
        when: { done: 'one-moment-please', days: 3 },
        line: 'Basil has offered to look after mine on Sundays. I have said that I will think about it. I have thought.',
      },
    ],
  },
  {
    id: 'hortensia',
    name: 'Hortensia Brew',
    role: 'Cook',
    area: 'lanternquay',
    ...onSwelter(7, 77.6),
    y: TOWN,
    turn: 10,
    reach: 2.4,
    greeting: 'It WAS hot.',
    lines: [
      'Everything here is soup. It does not start as soup. I made a pie once. It was a very good soup.',
      'I should like to serve one thing hot. One. I would not even mind what. A stone, if it was hot.',
      'Leopold brings me what nobody buys. We have never spoken about it. He leaves it by the cart, and coughs.',
    ],
    says: [
      {
        when: { been: 'kettle-rock' },
        line: 'You have stood beside a pot as large as an island, and it boiled BY ITSELF? I need to sit down.',
      },
      {
        when: { carrying: { area: 'emberjaw-caldera' } },
        greet: 'Is that... STEAM?',
        line: 'It is still warm. No, I shall not buy it. Just let me hold my hands over your bag for a moment.',
      },
      {
        when: { done: 'while-it-is-hot', days: 2 },
        line: 'Cosima sent the pot back. Empty, and scratched right down to the iron. I have hung it on the wall.',
      },
    ],
  },
  {
    id: 'calliope',
    name: 'Calliope Rattan',
    role: 'Rods and rain-shakers',
    area: 'lanternquay',
    ...onSwelter(-14.6, 74.2),
    y: TOWN,
    turn: 20,
    reach: 2.4,
    greeting: 'Shake it. No. Slower.',
    pose: 'works',
    lines: [
      'A rod is a rain-shaker that has been given something to do. Hold it to your ear. There. That was last week.',
      'The umbrella is for people who are slow with their hands. A fish that comes in out of the wet does not hurry.',
      'I should like to hear one that nobody is shaking. I have sat up nights with them. They wait until I go.',
    ],
    says: [
      {
        when: { rod: 'rainstick-rod' },
        line: 'I heard you come up from the landing. You are holding it upside down. No, it does not matter to the rain.',
      },
      {
        when: { weather: ['rain'] },
        line: 'A real one, from the sea! It is in another key. Leave your rod out in it, it will learn something.',
      },
      {
        when: { done: 'let-it-drum', days: 2 },
        line: 'I have told it to four people since: the one who did not answer. Three of them wanted to know who had asked.',
      },
    ],
  },
  {
    id: 'tuck',
    name: 'Tuck',
    role: 'Is eight',
    area: 'lanternquay',
    ...onSwelter(-3.6, 83.4),
    y: TOWN,
    turn: -80,
    reach: 2.2,
    neck: 0.92,
    greeting: 'Have you got any DUST?',
    lines: [
      'I can hold my breath for a whole gutter. That is from there to there. You have to start with your head in.',
      'There is a leaf in the river that is a fish! I told everybody! Now everybody says that they told ME!',
      'When I am nine I am allowed out from under the leaf by myself. I am going to go and stand in something dry.',
    ],
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'That was a BIG one!',
        line: 'You count, and then it goes bang, and that is how far. I got to one. I do not think that I want to be nine.',
      },
      {
        when: { season: ['winter'] },
        line: 'Is it true that there is rain that is WHITE? And it stops half way, and lies down? You are making it up.',
      },
      {
        when: { done: 'a-jar-of-dust', days: 1 },
        line: 'I wrote my name and then I wrote it again and now I have to go easy, because it is nearly all name.',
      },
    ],
  },
];

export const SWELTER_MORE_QUESTS: readonly Quest[] = [
  {
    id: 'one-moment-please',
    name: 'One Moment, Please',
    kind: 'main',
    giver: 'cosima',
    // As the rod at its end asks for.
    needs: { level: 95, visited: 'swelter' },
    soon: 'I may have found something out, about the doors. I would rather tell somebody with more fish behind them.',
    ask: [
      'Nine years I have knocked. This morning I sneezed, and fell against the second one. They open INWARDS.',
      'I have not been in. Somebody has to stand out here and be right about the signs. And I have only the one coat.',
      'Would you? Any two, to begin with. There is a rain shut up in each. Let it out, and tell me what a sign says.',
    ],
    replies: [
      {
        say: 'Did nobody ever push?',
        answer:
          'It says nothing about pushing. I have read everything there is. It says nothing about pushing.',
      },
      {
        say: 'Nine years?',
        answer: 'Eight and a half. I spent the first winter finding the steps.',
      },
    ],
    no: 'No. Quite right. It has waited for nine hundred years, and I have only waited for nine.',
    off: 'PUSH! One only has to PUSH!',
    steps: [
      {
        goal: 'Let two rains back in at the temple',
        waiting: 'Behind any two of the doors. Push. I know. Do not say anything. Just push.',
        task: { by: 'rains', count: 2 },
      },
      {
        goal: 'Tell Cosima what the signs say',
        task: {
          by: 'talk',
          person: 'cosima',
          lines: [
            'WORDS? They are not weathers? Then it is no list. It is a sentence. They were not ordering. They were ASKING.',
            'And we have read it off from left to right for nine hundred years, like a menu. No wonder it never stopped.',
            'One asks with a bowl in one hand and something dry in the other. It is in all the old pictures. And a word.',
          ],
        },
      },
      {
        goal: 'Gather what one asks with',
        waiting:
          'A bowl from the cup maker on Coral Steps. A dry stone from the smith in the Caldera. A word, from Drizzle End.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'bowl',
              goal: 'A bowl from Clemency Glazebrook',
              task: {
                by: 'talk',
                person: 'clemency',
                lines: [
                  'A bowl for ASKING? My grandmother made those. One holds it out, and does not look into it.',
                  'Here. It has never held anything. It is a hard life, being for one thing only.',
                ],
              },
            },
            {
              id: 'stone',
              goal: 'A dry stone from Ysolt Hammerlow',
              task: {
                by: 'talk',
                person: 'ysolt',
                lines: [
                  'A dry stone. We have nothing else. You will want one from the back, that has never heard of water.',
                  'Keep it in your pocket on the way. If it sees the sea it will only ask.',
                ],
              },
            },
            {
              id: 'word',
              goal: 'A word from Win Puddock',
              task: {
                by: 'talk',
                person: 'win',
                lines: [
                  'From Swelter! That is where ours was sent from, to have its manners mended. It has come on so well.',
                  'The word is THANK YOU. One says it first, and not last. Then it stops at once. Any minute. You will see.',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Stand quite still before the stone face',
        waiting:
          'There is somebody else in this court. We have all walked round it for years. To the right. It has a face.',
        task: {
          by: 'still',
          ...BEFORE_THE_FACE,
          reach: 2.6,
          seconds: 20,
          reads: [
            'You hold out the bowl. Neither of you says anything, and after a while that stops being awkward.',
            'The moss under its eyes is worn away in two lines. It has been asked for rain, and for nothing else.',
          ],
        },
      },
      {
        goal: 'Ask it how it is',
        waiting:
          'You have only stood there? Then say something. I do not know. What does one say to anybody?',
        task: {
          by: 'talk',
          person: 'asked',
          lines: [
            'ME? (It takes so long that a fern opens in the meantime.) WET.',
            'THEY ASKED. I GAVE. THEN NOBODY SAID ANYTHING, SO I WENT ON. WHAT ELSE DOES ONE DO.',
            'SAY IT PROPERLY, ONCE, WITH ALL FIVE, AND I CAN PUT IT DOWN. I HAVE MISSED THE OTHERS.',
          ],
        },
      },
      {
        goal: 'Let all five rains back in',
        waiting: 'All five. It cannot very well be polite with only half of its words.',
        task: { by: 'rains', count: 5 },
      },
      {
        goal: 'Ask properly, on the five worn stones',
        waiting:
          'Excuse yourself. Ask after it. Say if. THEN say what you would like. And then be quiet. Is that not how?',
        task: { by: 'solve', puzzle: 'asking-properly' },
      },
      {
        goal: 'Go down to the square and listen',
        waiting:
          'It has stopped? Go down and see. Nobody will believe it if it has only stopped up here.',
        task: {
          by: 'still',
          ...onSwelter(-8, 80),
          reach: 5,
          seconds: 15,
          reads: [
            'Nothing drips. Under the leaf people put down what they are holding. Somebody turns a cup the right way up.',
            'For one minute nobody speaks, and one can hear that the sea has been there all along.',
            'Then somebody says: well. That was very good of it. But what are we to do now about the ferns?',
          ],
        },
      },
      {
        goal: 'Hear what Mayor Tuppence decides',
        waiting: 'I can hear my own pencil. I do not know that I like it. What does the mayor say?',
        task: {
          by: 'talk',
          person: 'tuppence',
          lines: [
            'Shall we ask for it back? For it back. (Everybody looks at the mayor. So it is decided.)',
            'But nicely this time? Nicely this time. (They send Tuck up with the bowl. He says all five by himself.)',
            'And thank the stranger. Thank the stranger. (It takes all evening. At the end of it you are given a twig.)',
          ],
        },
      },
    ],
    prize: { coins: 45_000, xp: 40_000, rod: 'sprig-rod' },
    leaves: [
      { id: 'asking-bowl-left', ...onSwelter(29.6, -88.2), y: COURT, turn: 0, model: 'left-bowl' },
      { id: 'right-way-up', ...onSwelter(-12.9, 91.6), y: TOWN + 0.72, turn: 30, model: 'dry-cup' },
    ],
  },
  {
    id: 'offended',
    name: 'Offended',
    kind: 'chain',
    giver: 'corolla',
    needs: { visited: 'swelter' },
    ask: [
      'They are our cousins, behind the vine. They have not said a word to anybody for nine hundred years.',
      'Somebody SAID something. We have asked them what, and they breathe at us.',
      'You have feet. You could go and look. Pick some sweet-nod here first, or they will not have you in.',
    ],
    steps: [
      {
        goal: 'Find out what was said to the trees',
        waiting:
          'Beyond their pool, where three of them are only stumps. With the flower behind your ear, mind, and by night.',
        task: {
          by: 'find',
          label: 'Read the old sign',
          reach: 2.2,
          spots: [{ id: 'builders-sign', ...onSwelter(-62, -49.8), y: LOW }],
          reads: [
            'A sign of the builders, beside three stumps. Every letter is the same height. They were proud of that.',
            'THESE THREE WILL DO. THE OTHERS ARE CROOKED, AND ONLY IN THE WAY OF THE LIGHT.',
          ],
        },
      },
      {
        goal: 'Ask Cosima how the builders said sorry',
        waiting:
          'CROOKED? They wrote that DOWN? Ask somebody who can read how such people say sorry. If they ever did.',
        task: {
          by: 'talk',
          person: 'cosima',
          lines: [
            'CROOKED? One does not say that to a tree. One does not say that to anybody.',
            'They did have a word for it. They used it when a stone was off by a finger. It is not a word, it is a bow.',
            'One bows, and then one stays down until somebody says something. It could take a while, with trees.',
          ],
        },
      },
      {
        goal: 'Bow to the trees beside the stumps',
        waiting: 'Where the stumps are. It ought to be said to those, and heard by the rest.',
        task: {
          by: 'emote',
          emote: 'bow',
          ...STUMPS,
          reach: 4,
          reads: [
            'You bow, and stay down. Something drips on the back of your neck, to see what you will do about it.',
          ],
        },
      },
      {
        goal: 'Stay there until somebody says something',
        waiting: 'And you came straight back up? Dear me. Go and do the second half.',
        task: {
          by: 'still',
          ...STUMPS,
          reach: 4,
          seconds: 25,
          reads: [
            'All round the pool, with a noise like old stairs, twelve trees turn their heads to look.',
            'Nobody says anything. Then one of them, quite softly, breathes IN.',
          ],
        },
      },
      {
        goal: 'Tell Madam Corolla what they said',
        task: {
          by: 'talk',
          person: 'corolla',
          lines: [
            'IN? They breathed in? We felt it. It went through the vine like a curtain.',
            'One of them has asked after us already. It has all of our names wrong. It has had time to get them wrong.',
            'Mr Sepal says that it was the bow. Bud says that it was the staying down. I say that it was the knees.',
          ],
        },
      },
    ],
    prize: { coins: 18_000, xp: 15_000, bait: { id: 'nectar-drop', count: 25 } },
    leaves: [
      { id: 'cousins-flower', ...onSwelter(-59.4, -52), y: LOW, turn: 20, model: 'cousins-flower' },
    ],
  },
  {
    id: 'do-not-wake-placid',
    name: 'Do Not Wake Placid',
    kind: 'errand',
    giver: 'henna',
    needs: { quests: ['how-was-it-up-there'] },
    ask: [
      "I have finished one. I do not know how it happened. It is whole, and it is nobody's, and it is looking at me.",
      'The keeper up in the Night Bed has sat out in all of it for years, under a hat. Thinking, she says.',
      'Put it up over her for me. And do not wake her. She has very nearly thought of something.',
    ],
    steps: [
      {
        goal: 'Put the umbrella up over Keeper Placid',
        waiting:
          'In the middle of the Night Bed. Go in where the path has two posts. You will hear her thinking.',
        task: {
          by: 'find',
          label: 'Put it up, quietly',
          leaves: 'placid-umbrella',
          reach: 2.3,
          spots: [{ id: 'over-her', ...onSwelter(-71.4, 14), y: LOW, turn: 30 }],
          reads: [
            'You put it up without a sound. The dripping on her hat stops. She says, quite clearly: "Further left."',
            'You move it further left. She smiles with her eyes shut, and goes on.',
          ],
        },
      },
      {
        goal: 'Tell Henna that it is up',
        task: {
          by: 'talk',
          person: 'henna',
          lines: [
            '"Further left"? In her sleep? Then it is the right one. Only somebody whose it is would say that.',
            'That is a weight off me. I had begun to think that I might be done.',
          ],
        },
      },
    ],
    prize: { coins: 4_000, xp: 5_000 },
  },
  {
    id: 'a-jar-of-dust',
    name: 'A Jar of Dust',
    kind: 'errand',
    giver: 'tuck',
    ask: [
      'Is it true that there is a place where it is DRY? Basil says that there is. Cyprian says there is another one.',
      'I am not allowed past the leaf until I am nine. I am nearly nine. I am eight.',
      'Could you bring me some? Of the dust? In this? You can WRITE in it! Somebody told me!',
    ],
    steps: [
      {
        goal: 'Fill the jar in the Dry Yard',
        waiting:
          'It is on the other side of the river! Over the log! I have never been, but I KNOW!',
        task: {
          by: 'find',
          label: 'Fill the jar',
          reach: 2.4,
          spots: [{ id: 'a-scoop', ...onSwelter(86.6, 5), y: LOW }],
          reads: [
            'It is so light that most of it leaves again while you look. You fill the jar four times to fill it once.',
          ],
        },
      },
      {
        goal: 'Bring it to Tuck, with the lid on',
        task: {
          by: 'talk',
          person: 'tuck',
          lines: [
            'Is that IT? It does not do anything. Oh. OH! It does it when you BREATHE!',
            'T. U. C. K. That is me! That is the first dry thing that I have ever said!',
            'I am going to keep it shut. No. I am going to keep it open. No. I am going to keep it.',
          ],
        },
      },
    ],
    prize: { coins: 3_500, xp: 5_000 },
    leaves: [{ id: 'tucks-jar', ...onSwelter(-4.8, 82.3), y: TOWN, turn: 40, model: 'dust-jar' }],
  },
  {
    id: 'while-it-is-hot',
    name: 'While It Is Hot',
    kind: 'errand',
    giver: 'hortensia',
    ask: [
      'Cosima has had cold soup up there for nine years. She writes that it is fine. It is NOT fine.',
      'It is hot when it leaves me. Then it rains into it on the way. It always rains into it on the way.',
      'Here is the pot. The lid does not fit. Look at the clock on the square, and go between two rains, and RUN.',
    ],
    steps: [
      {
        goal: 'Run supper up to Cosima between two rains',
        waiting:
          'It has rained into it, has it not? Wait until it stops, then go. I can keep a thing hot. I cannot keep it dry.',
        task: {
          by: 'visit',
          ...COSIMA,
          reach: 3,
          dry: true,
          reads: [
            'You lift the lid. It steams. Cosima looks at it as she looks at the fifth door.',
            'She eats all of it, standing up, without a word, and then she turns the pot over to see if there is more.',
          ],
        },
      },
      {
        goal: 'Tell Hortensia how it was',
        task: {
          by: 'talk',
          person: 'hortensia',
          lines: [
            'She burnt her TONGUE? (She sits down on a tub.) Twenty years. Somebody has burnt their tongue on my soup.',
            'No, no. I am not crying. It has only rained in from the side.',
          ],
        },
      },
    ],
    prize: { coins: 4_500, xp: 6_000, bait: { id: 'hot-crumb', count: 15 } },
  },
  {
    id: 'good-evening-roots',
    name: 'Good Evening, Roots',
    kind: 'errand',
    giver: 'bud',
    ask: [
      'You have two roots, and you pull them UP! One after the other! Does it hurt?',
      'We have talked about it, all three, and we agree on nothing else: somebody ought to be polite to them.',
      'Would you stand quite still here, in the dark, and let them get a hold? And then show us what they can do?',
    ],
    steps: [
      {
        goal: 'Stand still in the Night Bed after dusk',
        waiting: 'In the middle! After dusk! You are still WALKING about, I can hear it!',
        task: {
          by: 'still',
          ...NIGHT_MIDDLE,
          reach: 6,
          seconds: 25,
          time: ['dusk', 'night'],
          reads: [
            'The moss comes up round your boots, gently, as one takes an arm. "Good evening," says the bed.',
          ],
        },
      },
      {
        goal: 'Dance for the three of them',
        waiting: 'Now make them go! Both of them! All at once!',
        task: {
          by: 'emote',
          emote: 'dance',
          ...onSwelter(-72.4, 13.6),
          reach: 5,
          reads: [
            'There is a silence. "It hurts nobody at all," says Mr Sepal slowly. "They are doing it on PURPOSE."',
          ],
        },
      },
      {
        goal: 'Ask Bud what they make of it',
        task: {
          by: 'talk',
          person: 'bud',
          lines: [
            'We have talked about it. You are not a flower that got loose. You are one that is still being thrown.',
            'It is the first thing that all three of us have agreed on. It lasted until Madam said what COLOUR.',
          ],
        },
      },
    ],
    prize: { coins: 4_000, xp: 6_000, bait: { id: 'nectar-drop', count: 10 } },
  },
  {
    // The trial at the reel.
    id: 'let-it-drum',
    name: 'Let It Drum',
    kind: 'chain',
    giver: 'calliope',
    needs: { level: 60, visited: 'swelter' },
    soon: 'There is something I should like to hear a rod do. Yours is not quite old enough yet. Nor are you.',
    ask: [
      'When it rains the drops drum on the rod, and everybody grips it, and thinks that it is a fish.',
      'I want to hear somebody let it drum. First here, with a paper fish. I am the rain. Try as often as you like.',
      'Then three out of the river while it is up, each of them landed cleanly. I shall be listening from here.',
    ],
    steps: [
      {
        goal: 'Hold the bar still each time it drums',
        task: {
          by: 'trial',
          person: 'calliope',
          rule: { by: 'still', seconds: 2, within: 0.1 },
          lands: 16,
          path: PAPER_WAYS.BETWEEN_DRUMS,
          says: [
            'I shake this, and that is the rain. While it drums, your bar stays where it was. When it stops, find the fish.',
            'It will not run while it rains. They do not. They are listening as well.',
          ],
          lost: 'That was a grip. I heard it. Loosely. It is only weather.',
          lines: [
            'Oh, that was nice. That was very nearly nobody.',
            'Now with the real thing. Wait for the rain, and go down to the river while it is up.',
          ],
        },
      },
      {
        goal: 'Land three fish cleanly in the risen river',
        waiting:
          'I heard that. That was a grip. Wait until the river is up, and stay on the fish, and let it drum.',
        task: { by: 'catch', count: 3, area: 'swelter', habitat: 'risen-river', clean: true },
      },
      {
        goal: 'Ask Calliope what she heard',
        task: {
          by: 'talk',
          person: 'calliope',
          lines: [
            'Rain. I heard rain, on wood, and nobody answering it. Three times. I have waited for that since I was a girl.',
            'It is what the shakers are for, you know. For days without. As if there were ever going to be any.',
          ],
        },
      },
    ],
    prize: { coins: 12_000, xp: 12_000 },
  },
];

/** The deed for the Rainstick, which stands with the others in `deeds.ts`. */
export const RAINSTICK_DEED: Quest = {
  id: 'what-falls-out-last',
  name: 'What Falls Out Last',
  kind: 'deed',
  opens: 'rainstick-rod',
  stands: { ...onSwelter(-12, 76.4), y: TOWN, turn: 45 },
  giver: 'calliope',
  needs: { level: 126, visited: 'swelter' },
  ask: [
    'That one is only a stick. It wants a whole rain through it, from the very top to the bottom, and by one hand.',
    'Tip a jug by the temple, and the one that it fills, and the next. Five shelves, five jugs, down to the Basin.',
    'Then look what has come out of the last one with the water. I put nothing in. I have never had to.',
  ],
  replies: [
    {
      say: 'Can a friend help me?',
      answer:
        'With anything else. It listens for the hand. Two hands, and it is a duet, and it only knows solos.',
    },
    {
      say: 'What if I am too slow?',
      answer:
        'Then the jug drinks it, and it rains again, and they are full. That is the one thing we are never short of.',
    },
  ],
  no: 'As you like. It is not going anywhere. It is waiting for a rain, and here that is a short wait.',
  off: 'From the TOP, mind! All five!',
  steps: [
    {
      goal: 'Carry one pour from the top to the Basin',
      waiting:
        'All five jugs, one after another, and every one by you. Begin right after a rain, when they are full.',
      task: { by: 'pour', water: 5 },
    },
    {
      goal: 'See what has come out with the water',
      waiting:
        'It will be at the edge of the Basin. Whatever it is. They come up by themselves, when it has gone quiet.',
      task: {
        by: 'find',
        label: 'Fish it out',
        model: 'drift-stick',
        reach: 2,
        spots: [{ id: 'last-out', ...onSwelter(6, 3), y: LOW, turn: 70 }],
        reads: [
          'A stick as long as your arm, quite dry. You turn it over, and something runs through it from end to end.',
          'It takes its time. It sounds like all of it, from far away: the temple, the leaf, the river, the roofs.',
        ],
      },
    },
    {
      goal: 'Let Calliope Rattan hear it',
      task: {
        by: 'talk',
        person: 'calliope',
        lines: [
          '(She holds it to her ear and shuts her eyes, and you wait. It is still running when she opens them.)',
          'You went back for the third jug, and you were sure that you would be too late. It is all in there.',
          'It is a rod now. Now it has a price as well, I am afraid. So has everything that somebody can hear.',
        ],
      },
    },
  ],
  prize: { coins: 8_000, xp: 14_000 },
};

/** The five worn stones in the court, each with the sign of one door. */
export const SWELTER_PUZZLES: readonly Puzzle[] = [
  {
    id: 'asking-properly',
    kind: 'order',
    label: 'Step on it, and say it',
    reach: 1.5,
    model: 'asking-light',
    lift: 0.12,
    pieces: ['excuse-me', 'some-rain', 'no-trouble', 'how-are-you', 'and-wait'].map((id, i) => ({
      id,
      ...onSwelter(-10 + i * 6, -85),
      y: COURT,
    })),
  },
];

export const SWELTER_MORE_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-sixth-room',
    island: 'swelter',
    name: 'The sixth room',
    hint: 'The gardener never moved out, and never threw a plan away.',
    label: 'Look at the plans',
    ...inRoom('gardener-house', 1.9, -1.9),
    y: TEMPLE_FLOOR,
    reach: 1.4,
    lines: [
      'The temple, from above, on oiled paper. Five rooms, and a sixth, drawn with great care and never built.',
      'Beside it in pencil: CATS? And in another hand, much firmer: NO.',
      'And under that, in the first hand again, very small: DOGS?',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
  {
    id: 'one-stroke-a-day',
    island: 'swelter',
    name: 'One stroke a day',
    hint: 'Whoever cut the stone for the temple kept count of a thing.',
    label: 'Count the strokes',
    ...inRoom('under-the-fall', -1, -4.9),
    y: TEMPLE_FLOOR,
    reach: 1.5,
    lines: [
      'A stroke for each day without rain, in rows of ten, as high as somebody could reach, and then from a ladder.',
      'The last row stops after four. Beside it is the print of a wet hand, in stone dust. It has set.',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
];

export const SWELTER_TITLES: readonly Title[] = [
  { id: 'politely-put', name: 'Politely Put', earn: { by: 'quest', quest: 'one-moment-please' } },
  { id: 'let-it-drum', name: 'Rainproof', earn: { by: 'quest', quest: 'let-it-drum' } },
  { id: 'steeped', name: 'Steeped', earn: { by: 'page', area: 'swelter' } },
];
