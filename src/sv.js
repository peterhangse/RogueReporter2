/* sv.js — svenska visningsnamn för spelets interna id:n (korttyper, sällsynthet,
 * nyckelord). Statusarnas namn och beskrivningar ligger i StatusManager. */

export const TYPE_SV = {
  pressure: 'Tryck', rapport: 'Förtroende', angle: 'Vinkel', spin: 'Spinn', lawsuit: 'Stämning',
};

export const RARITY_SV = {
  starter: 'Start', common: 'Vanlig', uncommon: 'Ovanlig', rare: 'Sällsynt', special: 'Special', curse: 'Förbannelse',
};

export const KEYWORD_SV = {
  exhaust: 'förbrukas', ethereal: 'flyktig', retain: 'behålls', innate: 'alltid i starthanden', 'x-cost': 'X-kostnad',
};

export const typeSv = (t) => TYPE_SV[t] || t;
export const raritySv = (r) => RARITY_SV[r] || r;
export const keywordSv = (k) => KEYWORD_SV[k] || k.replace(/-/g, ' ');
