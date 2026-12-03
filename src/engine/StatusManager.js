/* StatusManager — buff/debuff system per entity */

// Status types:
// intensity — stacks accumulate (On a Roll, Thick Skin, Flustered, etc.)
// duration  — tick down each turn
// counter   — triggered by specific events

const STATUS_DEFS = {
  // Reporter buffs
  'on-a-roll':      { type: 'intensity', name: 'I farten', icon: '📈', desc: '+{n} Tryck per träff' },
  'thick-skin':     { type: 'intensity', name: 'Tjockt skinn', icon: '🛡️', desc: '+{n} Förtroende per förtroendekort' },
  'adrenaline':     { type: 'intensity', name: 'Adrenalin', icon: '⚡', desc: 'Dra {n} extra kort nästa tur' },
  'notoriety':      { type: 'intensity', name: 'Ryktbarhet', icon: '📰', desc: '+{n} Tryck till ALLA' },
  'press-shield':   { type: 'duration',  name: 'Pressköld', icon: '🔰', desc: 'Stoppar nästa {n} angrepp' },
  'persistent-narrative': { type: 'intensity', name: 'Ihärdig berättelse', icon: '📝', desc: '{n} Tryck vid turens slut' },

  // Subject debuffs
  'flustered':      { type: 'duration', name: 'Stressad', icon: '😰', desc: 'Tar 50 % mer Tryck i {n} turer' },
  'rattled':        { type: 'duration', name: 'Skakad', icon: '😨', desc: 'Gör 25 % mindre skada i {n} turer' },
  'cornered':       { type: 'duration',  name: 'Trängd', icon: '🔒', desc: 'Kan inte bli Garderad i {n} turer' },
  'contradicted':   { type: 'intensity', name: 'Motsägelse', icon: '❌', desc: 'Tar {n} skada vid förstärkning' },
  'off-message':    { type: 'duration',  name: 'Ur kurs', icon: '🤐', desc: 'Kan inte angripa i {n} turer' },

  // Subject buffs
  'guarded':        { type: 'intensity', name: 'Garderad', icon: '🛡️', desc: 'Tar upp {n} Tryck' },
  'lawyer-present': { type: 'intensity', name: 'Advokat närvarande', icon: '⚖️', desc: 'Minskar Tryck med {n}' },
  'sympathy-armor': { type: 'intensity', name: 'Sympatisköld', icon: '💔', desc: 'Tar upp {n} Tryck (boss)' },
  'pr-spin':        { type: 'intensity', name: 'PR-spinn', icon: '🔄', desc: 'Får {n} Fattning varje tur' },
};

export function statusName(id) {
  return STATUS_DEFS[id]?.name || String(id).replace(/-/g, ' ');
}

export default class StatusManager {
  constructor() {
    this.statuses = {}; // { statusId: stacks }
  }

  add(statusId, stacks = 1) {
    const def = STATUS_DEFS[statusId];
    if (!def) { console.warn(`Unknown status: ${statusId}`); return; }
    this.statuses[statusId] = (this.statuses[statusId] || 0) + stacks;
  }

  remove(statusId, stacks = Infinity) {
    if (!this.statuses[statusId]) return;
    this.statuses[statusId] -= stacks;
    if (this.statuses[statusId] <= 0) {
      delete this.statuses[statusId];
    }
  }

  get(statusId) {
    return this.statuses[statusId] || 0;
  }

  has(statusId) {
    return (this.statuses[statusId] || 0) > 0;
  }

  /** Tick at end of turn — decrement duration statuses */
  tickTurnEnd() {
    for (const [id, stacks] of Object.entries(this.statuses)) {
      const def = STATUS_DEFS[id];
      if (def?.type === 'duration') {
        this.statuses[id] = stacks - 1;
        if (this.statuses[id] <= 0) delete this.statuses[id];
      }
    }
  }

  /** Clear all statuses (combat end) */
  clear() {
    this.statuses = {};
  }

  /** Get all active statuses as array of { id, stacks, ...def } */
  getAll() {
    return Object.entries(this.statuses).map(([id, stacks]) => ({
      id, stacks, ...(STATUS_DEFS[id] || {}),
    }));
  }

  static getDef(statusId) {
    return STATUS_DEFS[statusId];
  }
}
