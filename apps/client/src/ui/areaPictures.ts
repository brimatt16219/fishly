import { TAB_PICTURES, type TabPicture } from './tabPictures';

/** The picture of a page of the book, of the workbench or of anything else that is sorted by area. */
export const areaPicture = (area: string): TabPicture =>
  area in TAB_PICTURES ? (area as TabPicture) : 'places';
