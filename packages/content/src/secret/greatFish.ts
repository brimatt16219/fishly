import type { FishSecret } from '../types.ts';

/**
 * The great fish of the hunts, whose "water" is the hunt. Nothing about when
 * they bite is here, for each hunt says that. Of those that everybody pulls at
 * together (`secret/hunts.ts`) the fight given here is never played.
 */
export const GREAT_FISH_SECRETS: Readonly<Record<string, FishSecret>> = {
  'long-lantern': {
    habitats: ['long-lantern'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.42, stamina: 0.72 },
  },
  yawnshell: {
    habitats: ['yawnshell'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['sulker'], tempo: 0.4, stamina: 0.5 },
  },
  'hum-below': {
    habitats: ['hum-below'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.5, stamina: 0.5 },
  },
  bailiff: {
    habitats: ['bailiff'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['sulker'], tempo: 0.5, stamina: 0.5 },
  },
  doorkeeper: {
    habitats: ['house-that-left'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.54, stamina: 0.8 },
  },
  slowburn: {
    habitats: ['slowburn'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['darter'], tempo: 0.5, stamina: 0.5 },
  },
  'long-drink': {
    habitats: ['long-drink'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['diver'], tempo: 0.5, stamina: 0.5 },
  },
  pretender: {
    habitats: ['stray-point'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['sulker'], tempo: 0.5, stamina: 0.5 },
  },
  evensong: {
    habitats: ['empty-robes'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.62, stamina: 0.86 },
  },
  whichsinker: {
    habitats: ['sinker-taker'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.6, stamina: 0.9 },
  },
  'walking-light': {
    habitats: ['walking-light'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.58, stamina: 0.8 },
  },
  'old-douse': {
    habitats: ['old-douse'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.5 },
  },
  'odd-guest': {
    habitats: ['odd-guest'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.42, stamina: 0.72 },
  },
  stairgoer: {
    habitats: ['stairgoer'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['sulker'], tempo: 0.45, stamina: 0.5 },
  },
  'nobodys-mate': {
    habitats: ['nobodys-ship'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['sulker'], tempo: 0.5, stamina: 0.5 },
  },
  // Some 18 to 24 seconds on the line of whom it is meant for, and after 25 it is stone.
  'light-sigh': {
    habitats: ['ash-flight'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.62, stamina: 0.78 },
  },
  // It is never on a hook to begin with.
  'heavy-sigh': {
    habitats: ['ash-flight'],
    share: 0.01,
    prefers: {},
    fight: { behaviours: ['sulker'], tempo: 0.4, stamina: 0.5 },
  },
  'have-it-your-way': {
    habitats: ['the-quarrel'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['feinter'], tempo: 0.5, stamina: 0.5 },
  },
  'what-a-relief': {
    habitats: ['bergback'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter'], tempo: 0.5, stamina: 0.5 },
  },
  smidgen: {
    habitats: ['small-tug'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.62, stamina: 0.9 },
  },
  leeling: {
    habitats: ['one-outside'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter'], tempo: 0.5, stamina: 0.5 },
  },
  // It comes up with a win over Orrowen, and never fights.
  'lake-fawn': {
    habitats: ['orrowen'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.5 },
  },
};
