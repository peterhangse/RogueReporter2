/* KeyboardNav — tangentbordsstyrning för alla scener.
 * Tab / Shift+Tab flyttar fokus mellan klickbara objekt i de aktiva scenerna,
 * Enter eller mellanslag aktiverar objektet (samma händelser som ett klick).
 * Fokusramen ritas bara när tangentbordet används, så mus och pekskärm påverkas inte. */

const fakePointer = () => ({
  x: 0, y: 0, downX: 0, downY: 0, upX: 0, upY: 0, worldX: 0, worldY: 0,
  leftButtonDown: () => true, rightButtonDown: () => false, button: 0, event: {},
});

export function installKeyboardNav(game, color = 0xF5C518) {
  let index = -1;
  let ring = null;
  let ringScene = null;

  const clearRing = () => {
    if (ring) { ring.destroy(); }
    ring = null; ringScene = null;
  };

  const synlig = (o) => {
    if (!o.active || !o.visible || !o.input || !o.input.enabled) return false;
    let p = o.parentContainer;
    while (p) { if (!p.visible || !p.active) return false; p = p.parentContainer; }
    return true;
  };

  // Mål från alla aktiva scener, i scenordning (överst sist), sedan uppifrån och ner.
  const targets = () => {
    const out = [];
    for (const scene of game.scene.getScenes(true)) {
      if (!scene.input || !scene.input.enabled) continue;
      const list = (scene.input._list || []).filter(synlig)
        .map(o => ({ o, scene, b: o.getBounds() }))
        .filter(t => t.b.width > 2 && t.b.height > 2);
      list.sort((a, b) => (Math.round(a.b.centerY / 20) - Math.round(b.b.centerY / 20)) || (a.b.centerX - b.b.centerX));
      out.push(...list);
    }
    return out;
  };

  const draw = (t) => {
    if (ringScene !== t.scene) clearRing();
    if (!ring) {
      ring = t.scene.add.graphics().setDepth(9999);
      ringScene = t.scene;
      t.scene.events.once('shutdown', () => { ring = null; ringScene = null; index = -1; });
    }
    const cam = t.scene.cameras.main;
    const sf = t.o.scrollFactorY ?? 1;
    ring.clear();
    ring.lineStyle(3, color, 1);
    ring.strokeRoundedRect(t.b.x - 4, t.b.y - 4, t.b.width + 8, t.b.height + 8, 6);
    ring.setScrollFactor(sf);
    if (sf !== 0 && (t.b.centerY - cam.scrollY < 60 || t.b.centerY - cam.scrollY > cam.height - 60)) {
      cam.scrollY = Math.max(0, t.b.centerY - cam.height / 2);
    }
  };

  let senaste = null;
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const list = targets();
      if (!list.length) return;
      index = (index + (e.shiftKey ? -1 : 1) + list.length) % list.length;
      if (senaste && senaste !== list[index].o) senaste.emit('pointerout', fakePointer());
      senaste = list[index].o;
      draw(list[index]);
      senaste.emit('pointerover', fakePointer());
    } else if ((e.key === 'Enter' || e.key === ' ') && ring && senaste) {
      if (!synlig(senaste)) { clearRing(); return; }
      e.preventDefault();
      const o = senaste, p = fakePointer();
      clearRing(); index = -1; senaste = null;
      o.emit('pointerdown', p);
      o.emit('pointerup', p);
    }
  });
  window.addEventListener('pointerdown', () => { clearRing(); index = -1; });
}
