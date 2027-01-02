import type { Hints, Reply } from './talkTypes.ts';
import type { QuestDraft } from './types.ts';

/**
 * What the older quests have learnt from the newer ones (task 5.104): three
 * hints for each step that has to be worked out, and something to answer their
 * giver. The steps themselves stand with their quests.
 */

/**
 * By quest and by step, counted from 0, what its giver says to whoever asks for
 * a hint. Each is plainer than the one before. The last may name the place and
 * the hour, but never the answer of a puzzle: this is read by the page.
 */
const HINTS: Readonly<Record<string, Readonly<Record<number, Hints>>>> = {
  'a-good-axe': {
    0: [
      'Over the water from my door. If your feet are wet, you missed the bridge.',
      'Then on through the trees, until a stone owl looks at you. You are nearly there.',
      'A stump, a few steps past that owl. The handle sticks out. I left it so as to find it again.',
    ],
  },
  'the-old-watchers': {
    0: [
      'They were all put there to look at one and the same thing. It is not each other.',
      'It is tall, it is lit all night, and I live in it.',
      'Turn each until it looks straight at this lighthouse. Its eyes will tell you when it does.',
    ],
  },
  'the-other-foot': {
    0: [
      'It is not on LAND land. It is on nearly-land. You go in a boat.',
      'Out west there is sand that is bent like a wing. The gulls have it.',
      'Gullwing Bar! Walk all round it and look DOWN. It is the puddle that has toes.',
    ],
  },
  'the-jugs-song': {
    1: [
      'Five bowls, from the beach up to the summit. It is a song, so it matters which comes first.',
      'Think of where it was when it woke, and of where the water is.',
      'Nobody goes to bathe by climbing. Walk as it walked, and strike each as you pass it.',
    ],
  },
  'what-grandmother-hid': {
    0: [
      'Ring the bell, and look for somebody with a box who thinks that nobody is looking.',
      'She walks out with it, and she walks home without it. It is somewhere in between.',
      'She goes as far as the tree. Remember the spot, and dig there once the bell has done.',
    ],
  },
  'a-step-down': {
    0: [
      'Not a woman. We have been up here together for thirty-one years, and she has not said a word.',
      'She has one eye, and it turns. There is only one weather that shuts it.',
      'The lighthouse, in fog. Stand right beside her.',
    ],
    1: [
      'Nobody lives there but gulls, and they pay no rent.',
      'It is all sand, to the west, and the shape of the thing that a gull has two of.',
      'Gullwing Bar, at dawn. Walk about until there is somewhere to dig.',
    ],
    2: [
      'A name is painted on both ends of a ship.',
      'One end of this one went down. The other is still up, for anybody who sails by.',
      'The big ship on Hollowkeel. Go to the half with the lanterns, in between her ribs, and read.',
    ],
    3: [
      'She sells what others have stopped looking for.',
      'One stall on a rock, at the corner of a town that minds its own business.',
      "Tamsin Rook, on Pedlar's Stack. Have one coin on you.",
    ],
    4: [
      'A flame leans away from the wind. One of them did not, once. I saw it.',
      'It has to be blowing properly. On a quiet day it stands as straight as anybody.',
      'Tidelight Knoll, in a storm. There is a wick there that wants lighting.',
    ],
    5: [
      'You know that song already. You only know it forwards.',
      "The god's way was down to bathe. This one is for going home.",
      'The five bowls of Coral Steps again. Begin with wet feet.',
    ],
    6: [
      'Look up, and you see the sky. Look down, on the right night, and there is more of it.',
      'There is a stair with a pool on every step. You want the one with no step above it.',
      'The top of Coral Steps, while stars fall or lights stand in the north.',
    ],
    7: [
      'Nobody is in, and yet somebody waved at Wick.',
      'What is not there is there for a while, in the Fen. You know who rings for it.',
      'Mistmere Fen, past the reeds, while the bell rings. The house that is only in the water.',
    ],
    8: [
      'Small lights, going round and round, after dark. You have stood beside them, I think.',
      'There is a child in town who says good night to them.',
      'The pond in the middle of this island, by night. Take the lamp there.',
    ],
  },
  'five-good-questions': {
    0: [
      'It was built by somebody with wings, for somebody without any yet.',
      'One does not knock at it. One looks in, and is shouted at.',
      'A nest. Where would you look for one? Where it is spring.',
    ],
    1: [
      'They are all sisters. They are all busy. It is nothing that you did.',
      'What they make is very good on bread.',
      'A hive. It stands where it is summer.',
    ],
    2: [
      'It was not there yesterday.',
      'One finds them under trees, in the damp, and some people fry them.',
      'A toadstool. A large one, where it is autumn.',
    ],
    3: [
      'It was rolled, in three goes.',
      'It has never once been indoors, and it would not be the better for it.',
      'A snowman. I leave it to you to think of the season.',
    ],
  },
  'one-giant-lower-front': {
    0: [
      'It is past the LAST tooth. And it is not for people of my size. Or yours. You have to duck.',
      'They only open at night. Do not take a tooth along, or they think that you want to sell it.',
      'The last tooth on the other side, at night. Behind it there is a tiny door. Knock!',
    ],
  },
  'somebody-sat-here': {
    5: [
      'Not up here. Somewhere where one can hear oneself think.',
      'There is one dry place in the middle of all this, and you have sailed into it already.',
      'On the green in the Eye. Walk to the middle, and look at the ground and not at the sky.',
    ],
  },
  'the-missing-note': {
    2: [
      'Things as heavy as that leave a mark. Even in stone. Especially in stone.',
      'It hung where all of them could hear it, and so not by a wall.',
      'The middle of the Nave. Look at the floor there, and not at the singers.',
    ],
    8: [
      'Seven verses, everybody says. But they have to breathe somewhere.',
      'As the song changes, one wall forgets for a moment to be a wall.',
      'Wait by the north door before the song turns. When the wall gives way, go in at once.',
    ],
  },
};

/** What may be answered to an old offer besides yes, what they say to a no, and call after one. */
const ANSWERS: Readonly<
  Record<string, { replies: readonly [Reply, Reply]; no: string; off: string }>
> = {
  'what-the-tide-took': {
    replies: [
      {
        say: 'Why are they made of glass?',
        answer: 'So that the sea can see what it is holding. My mother said that. She sold glass.',
      },
      {
        say: 'Could the sea not bring them?',
        answer: 'It has brought them as far as the beach. One cannot ask for everything.',
      },
    ],
    no: 'Another tide, then. They have floated for this long.',
    off: 'Mind the tide line!',
  },
  'supper-for-six': {
    replies: [
      {
        say: 'Will six sprats be enough?',
        answer: 'For my family? No. But it will look as though I tried.',
      },
      {
        say: 'Can your sister not bring fish?',
        answer: 'She can. And then it would be HER supper. You have no sister. I can tell.',
      },
    ],
    no: 'Then it is bread, and a long story about where the fish went.',
    off: 'Six! Not five!',
  },
  'clean-hands': {
    replies: [
      {
        say: 'How will you know?',
        answer: 'A clean one comes in quietly. You do not. You will come running.',
      },
      {
        say: 'What if the bar slips?',
        answer: 'Then that one was for practice. It is not held against you. Nothing is, out here.',
      },
    ],
    no: 'No hurry. The fish will be there, and so shall I.',
    off: 'Quietly, mind.',
  },
  'the-shy-pond': {
    replies: [
      {
        say: 'Are you not allowed to go?',
        answer: 'I am allowed to LOOK. I am not allowed to be UP. It is completely different.',
      },
      {
        say: 'What if they are shy of me?',
        answer: 'Then be a bush. I am a very good bush, but they know me by now.',
      },
    ],
    no: 'All right. They will still be there. They have nowhere else to go, it is a POND.',
    off: 'Be a bush!',
  },
  'a-good-axe': {
    replies: [
      {
        say: 'What did the jay do?',
        answer: 'It sat there. So did I. It was a good hour. Then it got dark, and I had no axe.',
      },
      {
        say: 'Can you not cut without it?',
        answer: 'I have asked the trees nicely. It is slow.',
      },
    ],
    no: 'It has waited since Tuesday. It is a patient sort of axe.',
    off: 'Mind the stream!',
  },
  'the-curators-eye': {
    replies: [
      {
        say: 'Does it have to be Rare?',
        answer:
          'It has to be one that I have not drawn. I drew the others from memory. Once, asleep.',
      },
      {
        say: 'I could draw it for you.',
        answer: 'You could, and I should hang it up. I should hang it somewhere quiet.',
      },
    ],
    no: 'Then I shall sharpen my pencils once more. They are getting very short.',
    off: 'EVERY spot, remember!',
  },
  'three-cuttings': {
    replies: [
      {
        say: 'What if I plant them crooked?',
        answer: 'Then they grow crooked, and are very interesting. I only ask for gently.',
      },
      {
        say: 'Do they bite?',
        answer: 'Only each other, and only in spring. They will be good in your pocket.',
      },
    ],
    no: 'I shall tell them that it is the weather. They do not take things well.',
    off: 'Not so loud, they heard you!',
  },
  'out-of-blue': {
    replies: [
      {
        say: 'Can you not mix it yourself?',
        answer: 'I have. It came out as a Tuesday.',
      },
      {
        say: 'Why not use the blue of the sea?',
        answer:
          'It will not hold still. I look down at the paper, and when I look up it is another one.',
      },
    ],
    no: 'Then the sea stays green this week. Nobody will say anything. They never do.',
    off: 'Bluer than the SEA, mind!',
  },
  'the-other-foot': {
    replies: [
      {
        say: 'Perhaps he only had one foot?',
        answer: 'Then he HOPPED. That is even better! You still have to look.',
      },
      {
        say: 'How big is it?',
        answer: 'As big as this one. Take string. No, take a LOT of string.',
      },
    ],
    no: 'Then I will go when I am big. Footprints do not walk off.',
    off: 'Look for TOES!',
  },
  'one-fish-short': {
    replies: [
      {
        say: 'Who sits down to that supper?',
        answer: 'Everybody who ever did. I know some of the noses. They are from my side.',
      },
      {
        say: 'Can they eat a real fish?',
        answer: 'I never liked to ask. I think it is the empty plate that upsets them.',
      },
    ],
    no: 'They have waited for so long. They will only be very polite about it.',
    off: 'They heard that, you know!',
  },
  'something-to-put-in-it': {
    replies: [
      {
        say: 'Could you not use iron?',
        answer: 'Then the sea chews it, and that is worse. One cannot even shout at the sea.',
      },
      {
        say: 'Perhaps they are only hungry.',
        answer: "So am I, and I have never eaten anybody's floor.",
      },
    ],
    no: 'Then I shall sit here and shout at them. I was going to anyway.',
    off: 'Mind the hole in the floor!',
  },
  'thirty-teeth': {
    replies: [
      {
        say: 'Does he not mind it?',
        answer:
          'He has never said. He breathes out when one does the back ones. I think that it tickles.',
      },
      {
        say: 'Which six are they?',
        answer:
          'The ones that I dream about. You will know them when you see them, I am sorry to say.',
      },
    ],
    no: 'Then it is twenty-four again. I know the twenty-four. We are quite close.',
    off: 'Up and down! Not across!',
  },
};

/** Every quest and step named here, for the checker. */
export const HINTED: readonly { quest: string; step: number }[] = Object.entries(HINTS).flatMap(
  ([quest, steps]) => Object.keys(steps).map((step) => ({ quest, step: Number(step) })),
);
export const ANSWERED: readonly string[] = Object.keys(ANSWERS);

/** A quest with the hints of its steps, and with something to answer its giver. */
export function withHints(quest: QuestDraft): QuestDraft {
  const hints = HINTS[quest.id];
  const answers = ANSWERS[quest.id];
  if (!hints && !answers) return quest;
  return {
    ...quest,
    ...answers,
    steps: quest.steps.map((step, at) => {
      const own = hints?.[at];
      return own ? { ...step, hints: own } : step;
    }),
  };
}
