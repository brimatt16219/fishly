import type { RoundRules } from './postTypes.ts';

/**
 * The parcel round of the post keepers (task 5.117.5). Every week five parcels lie ready,
 * the same for everybody, each in the mailbox of one large town for that of another. A
 * player takes three of them, and there is no clock on any.
 */
export const ROUND: RoundRules = {
  level: 9,
  lie: 5,
  hands: 3,
  pays: 2,
  things: [
    { id: 'hums', what: 'A parcel that hums', note: 'It stops if you hum back.' },
    { id: 'warm', what: 'Something warm in brown paper', note: 'Not fragile. Not patient.' },
    { id: 'hat', what: 'A hat box', note: 'There is no hat in it. They want the box.' },
    { id: 'jam', what: 'Six jars of jam', note: 'There were seven. I am only a person.' },
    { id: 'long', what: 'A very long, thin parcel', note: 'We think that it is a line.' },
    { id: 'heavy', what: 'A very small, heavy parcel', note: 'Lift with the knees.' },
    { id: 'sock', what: 'One sock', note: 'The other went last year. It has settled in.' },
    { id: 'cake', what: 'A cake, this way up', note: 'It was the other way up when it came.' },
    { id: 'bell', what: 'A bell without a clapper', note: 'The clapper follows, in good time.' },
    { id: 'back', what: 'Something being given back', note: 'With thanks, eleven years late.' },
    { id: 'sand', what: 'A tin of sand', note: 'They said that they would send some.' },
    { id: 'empty', what: 'An empty parcel', note: 'They only wanted to be written to.' },
    { id: 'clock', what: 'A clock, for mending', note: 'It is right. They do not believe it.' },
    { id: 'plant', what: 'A plant with a scarf on', note: 'Say something nice to it at noon.' },
  ],
};
