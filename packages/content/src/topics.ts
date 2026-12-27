import type { OnceGift, Topics } from './talkTypes.ts';

/**
 * What people may be asked about: one or two in each large town, and first of
 * all whoever knows how a hard place is lived in. Words only. Whoever knows it
 * all in a town (`KNOWERS`) has questions of their own, so they are not here.
 * Every answer must be true of the game as it is.
 */
export const TOPICS: readonly Topics[] = [
  {
    person: 'hattie',
    line: 'Ask. I can talk and hammer.',
    topics: [
      {
        ask: 'Which boat should I buy first?',
        answer: [
          'The rowboat, from level 5. Then the skiff, from level 12.',
          'And do not fall in love with the galleon. Everybody does, and she knows it.',
        ],
      },
      {
        ask: 'How do I get my boat back?',
        answer: ['Call her from the dock, and she comes round. She was never lost. You were.'],
      },
      {
        ask: 'Can friends come along?',
        answer: [
          'As many as she has room for. Hold her still, and they may fish from the deck.',
          'While she is under way they may point at things.',
        ],
      },
      {
        ask: 'What do you think of my galleon?',
        when: { owns: 'old-galleon' },
        answer: [
          'Too big, too old, and she turns like a street. I go down and look at her every evening.',
        ],
      },
    ],
  },
  {
    person: 'bascombe',
    line: 'Ask away. The fish are not listening. They never do.',
    topics: [
      {
        ask: 'What is a clean catch?',
        answer: [
          'The bar stays over the fish from the first pull to the last.',
          'You will know when it is one. It goes very quiet.',
        ],
      },
      {
        ask: 'What is Strength for?',
        answer: [
          'How heavy a fish the rod will hold. Past the last marks they get heavy.',
          'Look at the rod before you sail. Looking at it afterwards is only sad.',
        ],
      },
      {
        ask: 'Which bait should I take?',
        answer: [
          'Read the tin. It says whom it draws.',
          'And most fish have something that they like. Your book finds that out along with you.',
        ],
      },
      {
        ask: 'Why do so many get away from me?',
        when: { number: { of: 'lost', least: 20 } },
        answer: ['They talk, down there. By now they have heard that you are kind.'],
      },
    ],
  },
  {
    person: 'ilo',
    line: 'Ask. The god has gone out. There is only me.',
    topics: [
      {
        ask: 'What are all these pools?',
        answer: [
          'Each step has a water of its own, and each water its own fish.',
          'Begin at the bottom. He did not, but then he was tall.',
        ],
      },
      {
        ask: 'How do I call my boat here?',
        answer: ['The bell on the beach. One pull will do. It is a bell, not a dog.'],
      },
      {
        ask: 'What lives in the dark water?',
        answer: [
          'Where the stair breaks off it goes nearly black. What lives there is heavy.',
          'Look at the Strength of your rod first. I sweep up a good many hopes on that step.',
        ],
      },
    ],
  },
  {
    person: 'emlyn',
    line: 'Ask between two rings. She does not like to be talked over.',
    topics: [
      {
        ask: 'What does the bell do?',
        answer: [
          'Ring it, and what used to stand here stands here for a while.',
          'What has a pale edge will hold you. Mist will not.',
        ],
      },
      {
        ask: 'May I ring it again at once?',
        answer: ['She rests for two minutes. It is not much, at her age.'],
      },
      {
        ask: 'How does one find the way in?',
        answer: [
          'With a spirit lantern aboard. Without one the mist turns a boat round, quite politely.',
          'Morwen Hale, on Lanternquay, knows about lanterns.',
        ],
      },
    ],
  },
  {
    person: 'ysolt',
    line: 'Ask. The iron can wait. It is only iron.',
    topics: [
      {
        ask: 'Which rod does the lava want?',
        answer: [
          'One that was born heat-proof. Three of mine were.',
          'Berrin Hobday, on Kettle Rock, gives his old one away for a fish. He taught me.',
        ],
      },
      {
        ask: 'Why does the hill shake?',
        answer: [
          'He stirs, at four, at noon and at eight.',
          'Four anvils sing him down again. Strike the one that glows, and then the next that does.',
        ],
      },
      {
        ask: 'Can my old rod be made heat-proof?',
        answer: ['No. People have asked me with tears in their eyes. The rod had none.'],
      },
    ],
  },
  {
    person: 'wenke',
    line: 'Ask. I am only resting. I have been only resting for some time.',
    topics: [
      {
        ask: 'How do I keep warm up there?',
        answer: [
          'Felt will do for the road. For his arm it wants down.',
          'They sell a felt coat at the foot. Buy it before you need it. After is too late.',
        ],
      },
      {
        ask: 'When does it all go white?',
        answer: [
          'At two in the night, and at half past one in the day.',
          'Then you go from flag to flag, and you do not have opinions.',
        ],
      },
      {
        ask: 'What if I get too cold?',
        answer: ['You fall asleep on your feet. One wakes up lower down, and rather embarrassed.'],
      },
    ],
  },
  {
    person: 'mercy',
    line: 'Ask. The cranes are greased.',
    topics: [
      {
        ask: 'Do I need a good rod here?',
        answer: ['Off any edge, with whatever you have. The Dregs are not particular.'],
      },
      {
        ask: 'Who are the three crews?',
        answer: [
          'One bails, one searches, and one died owing. Each thinks that it holds the town up.',
          'Work for them, and they will tell you so.',
        ],
      },
      {
        ask: 'How do I get up to the Overdue?',
        answer: [
          'The gangway stays in until the Bailers and the Searchers both swear by you.',
          'So be useful to both. Do not tell either about the other.',
        ],
      },
    ],
  },
  {
    person: 'henna',
    line: 'Ask, and stand under this while you do.',
    topics: [
      {
        ask: 'When does it rain?',
        answer: [
          'At three and at nine, by day and by night, for an hour and a half.',
          'In between it drips. That is not rain. That is only the town remembering.',
        ],
      },
      {
        ask: 'What is the rain good for?',
        answer: [
          'The river rises, and other things come down it. Any rod will do for them.',
          'And I sell umbrellas. But I would say so anyway.',
        ],
      },
      {
        ask: 'What is that temple?',
        answer: [
          'They built it to ask for rain. It was built very well, and it has never stopped.',
        ],
      },
    ],
  },
  {
    person: 'hepzibah',
    line: 'Ask. I can count and listen. ... Three.',
    topics: [
      {
        ask: 'What is a seventh?',
        answer: [
          'Six are only waves. The seventh goes over the Terraces and fills the basins.',
          'It leaves things in them, for a minute. ... Four.',
        ],
      },
      {
        ask: 'How do I stay on my feet?',
        answer: [
          'Oilskins. Tabitha sells them, for coins.',
          'Mine go to whoever rings in twenty sevenths with me. ... Five.',
        ],
      },
      {
        ask: 'What about the lightning?',
        answer: [
          'It comes down on the Kiln Isle, and wakes a pool there for a minute.',
          'Do not stand in that wood without glass clogs. Orla blows them. ... Six. Hold on.',
        ],
      },
    ],
  },
  {
    person: 'compline',
    line: 'Do ask. It is very quiet here, between two boats.',
    topics: [
      {
        ask: 'How do I get down to the city?',
        answer: [
          'Sail right into the dark of a whirlpool, in a suit, and let it have you.',
          'Without a suit you wake up here. I put a pillow out.',
        ],
      },
      {
        ask: 'Which suit do I need?',
        answer: [
          'The Streets and the Rose Room want brass.',
          'Leopold sells it, or Gervase casts one for eight fish.',
        ],
      },
      {
        ask: 'Why does the song change?',
        answer: [
          'Every fourth hour it turns, and the water goes across to the other side.',
          'It sets you on the step. It is quite polite about it.',
        ],
      },
    ],
  },
  {
    person: 'nought',
    line: 'Ask. I shall note it down, with the time.',
    topics: [
      {
        ask: 'How do I fish so deep?',
        answer: [
          'Hold, and the line runs down past the marks. Let go, and it stops.',
          'Deeper is slower, and it is other fish. That is all of it. I have it on one page.',
        ],
      },
      {
        ask: 'May I go down in the cage?',
        answer: [
          'Anybody may. Without a pressure suit it is fifteen seconds, and you wake at the shrine.',
          'I have the fifteen written down. It is my best number.',
        ],
      },
      {
        ask: 'Where do I get a pressure suit?',
        answer: [
          'Dorothea Rivett has one, for coins.',
          'Or rivet one up yourself, at a workbench, in star iron. She will want to count it.',
        ],
      },
    ],
  },
  {
    person: 'hannibal',
    line: 'Ask. But softly. The hill behind you is listening, and it is not a hill.',
    topics: [
      {
        ask: 'Will they step on me?',
        answer: [
          'They look first. Stand still where one puts its head down, and it bows.',
          'Then hold on. It carries four.',
        ],
      },
      {
        ask: 'What do they do in the evening?',
        answer: [
          'They stand in a ring round the light, and breathe on it.',
          'I have measured whether it helps. It helps.',
        ],
      },
      {
        ask: 'When should I be there?',
        answer: ['The light goes down at six. By half past seven they have all come.'],
      },
    ],
  },
  {
    person: 'cassius',
    line: 'Ask. Everything here hangs by something, so why not a question.',
    topics: [
      {
        ask: 'What if I fall off?',
        answer: ['Nobody does. They come to the edge, they say oh, and they go home by the slide.'],
      },
      {
        ask: 'What are the ropes for?',
        answer: [
          'There is one on each isle, and they lead to the Loose End.',
          'Now and then something bites there that pulls far too hard. Go in company.',
        ],
      },
      {
        ask: 'Where does the post come?',
        answer: ['Down on the float, by the bobber. Nobody would post a letter upwards.'],
      },
    ],
  },
];

/**
 * What people give once: one small thing in each large town, for whoever asks
 * after it. A little bait and never anything that lasts, as nobody should feel
 * that they have missed one. The numbers are proposals.
 */
export const ONCE_GIFTS: readonly OnceGift[] = [
  {
    id: 'cuthberts-lunch',
    person: 'cuthbert',
    ask: 'Could you spare me anything?',
    needs: { level: 3 },
    lines: [
      'Yes. Of course. Yes. Oh dear. Here. It was going to be my lunch.',
      'It is bread, mostly. I am told that they come for bread.',
    ],
    gives: { coins: 25, bait: { id: 'bread-crust', count: 15 } },
    replies: [
      {
        say: 'I cannot take your lunch.',
        answer: 'Please do. If you give it back I shall have to say yes to that as well.',
      },
      {
        say: 'Thank you, Cuthbert.',
        answer: 'There. That went well. I think that that went well. Did it?',
      },
    ],
  },
  {
    id: 'between-the-roots',
    person: 'odalys',
    ask: 'Do the cuttings ask after me?',
    needs: { quest: 'three-cuttings' },
    lines: [
      'Every morning. I do not know how, as they have no mouths.',
      'These were in between the roots. The coral says that they wriggle, and would you mind.',
    ],
    gives: { coins: 0, bait: { id: 'shore-shrimp', count: 25 } },
  },
  {
    id: 'the-other-end',
    person: 'posset',
    ask: 'Is there anything to eat?',
    needs: { visited: 'mistmere-fen' },
    lines: [
      'There is always something to eat. This end is for you, and that end is for the fish.',
      'Do not mix them up. My brother did, and he has never complained since.',
    ],
    gives: { coins: 0, bait: { id: 'suet-pudding', count: 5 } },
  },
  {
    id: 'bottom-of-the-bag',
    person: 'fergus',
    ask: 'What is at the bottom of the bag?',
    needs: { visited: 'emberjaw-caldera' },
    lines: [
      'Crumbs. Toast, for the most part. Some of it was post.',
      'I cannot read it any more, so it must be for you.',
    ],
    gives: { coins: 0, bait: { id: 'bread-crust', count: 60 } },
  },
  {
    id: 'a-chewed-parcel',
    person: 'torvald',
    ask: 'Is that parcel for anybody?',
    needs: { visited: 'frostspire-reach' },
    lines: [
      'It was. The dogs had the name. They had the string as well.',
      'All that is left is what was in it, and it has legs. Take it, before they turn round.',
    ],
    gives: { coins: 0, bait: { id: 'peeler-crab', count: 15 } },
  },
  {
    id: 'given-away-once',
    person: 'jethro',
    ask: 'Do you ever give things away?',
    needs: { visited: 'lashings' },
    lines: [
      'Once. It hurt for a week.',
      'It is a joke, and an old one. Take it. Quickly. Do not look at me while you do it.',
    ],
    gives: { coins: 0, bait: { id: 'old-joke', count: 8 } },
    replies: [
      {
        say: 'I will pay you for it.',
        answer: 'No! ... No. You have no idea what it costs me to say that. Go away.',
      },
      {
        say: 'Is it a good joke?',
        answer: 'I sold it to a man once, and he brought it back. That is the whole of the joke.',
      },
    ],
  },
  {
    id: 'under-the-leaves',
    person: 'leopold',
    ask: 'Is that basket full of fish?',
    needs: { visited: 'swelter' },
    lines: [
      'Of leaves. But something had got in underneath, to be dry. In THIS town.',
      'It glows a little. I put that down to hope. You may have them all.',
    ],
    gives: { coins: 0, bait: { id: 'glow-grub', count: 12 } },
  },
  {
    id: 'needed-yesterday',
    person: 'ferdinand',
    ask: 'What did I need yesterday?',
    needs: { visited: 'stormcrown-isles' },
    lines: [
      'These. You would have had seven bites with them. I looked it up.',
      'It is hardly any later today.',
    ],
    gives: { coins: 0, bait: { id: 'hour-biscuit', count: 6 } },
  },
  {
    id: 'for-the-journey',
    person: 'percival',
    ask: 'Did you bring anything to eat?',
    needs: { visited: 'sunken-choir' },
    lines: [
      'For the journey. But there has not been one yet. Do have it.',
      'It was quite a quiet cheese when I sat down here.',
    ],
    gives: { coins: 0, bait: { id: 'loud-cheese', count: 9 } },
  },
  {
    id: 'from-near-the-bottom',
    person: 'weir',
    ask: 'May I buy you a drink?',
    needs: { visited: 'godsdeep' },
    lines: [
      'You ask BEFORE I have said it? Sit down. Tonight I pay.',
      'I brought these up from the bottom. From near the bottom. From the stairs.',
    ],
    gives: { coins: 0, bait: { id: 'ink-drop', count: 3 } },
  },
  {
    id: 'in-the-lining',
    person: 'osgood',
    ask: 'Whose hat is that one?',
    needs: { visited: 'old-daylight' },
    lines: [
      'Nobody has ever asked for it. I do not ask why. I keep the hat.',
      'But you may have what has been living in the lining. They are very quiet lodgers.',
    ],
    gives: { coins: 0, bait: { id: 'dusk-moth', count: 12 } },
  },
  {
    id: 'one-for-each-pocket',
    person: 'prudence',
    ask: 'Am I heavy enough?',
    needs: { visited: 'the-dangles' },
    lines: [
      'You are NOT. I did not like to say it. Here, one for each pocket.',
      'They are only pebbles. But they are round, and they mean it.',
    ],
    gives: { coins: 0, bait: { id: 'round-pebble', count: 4 } },
  },
];
