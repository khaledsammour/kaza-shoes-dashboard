import en from './en.json';
import ar from './ar.json';
export const messages = { en, ar };
export type Language = keyof typeof messages;
export type Text = typeof en;
