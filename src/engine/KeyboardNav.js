/* KeyboardNav — tangentbordsstyrning för alla scener.
 * Tab / Shift+Tab flyttar fokus mellan klickbara objekt i den översta aktiva scenen,
 * Enter eller mellanslag aktiverar objektet (samma händelser som ett klick).
 * Fokusramen ritas bara när tangentbordet används, så mus och pekskärm påverkas inte. */

const fakePointer = () => ({ x: 0, y: 0, downX: 0, downY: 0, upX: 0, upY: 0, worldX: 0, worldY: 0, leftButtonDown: () => true, rightButtonDown: () => false, button: 0, event: {} });

export function installKeyboardNav(game) {
  let index = -1;
  let ring = null;
  let ringScene = null;

  const topScene = () => {
    const active = game.scene.getScenes(true).filter(s => s.input && s.input.enabled);
    return active[active.length - 1];
  };

  const targets = (scene) => {
    const list = (scene.input._list || []).filter(o => {
      if (!o.active || !o.visible || !o.input || !o.input.enabled) return false;
      let p = o.parentContainer;
      while (p) { if (!p.visible) return false; p = p.parentContainer; }
      return true;
    });
    const withBounds = list.map(o => ({ o, b: o.getBounds() })).filter(t => t.b.width > 2 && t.b.height > 2);
    withBounds.sort((a, b) => (Math.round(a.b.centerY / 20) - Math.round(b.b.centerY / 20)) || (a.b.centerX - b.b.centerX));
    return withBounds;
  };

  const clearRing = () => { if (ring) { ring.destroy(); ring = null; ringScene = null; } };

  const draw = (scene, t) => {
    if (ringScene !== scene) clearRing();
    if (!ring) { ring = scene.add.graphics().setDepth(9999); ringScene = scene; scene.events.once('shutdown', () => { ring = null; ringScene = null; index = -1; }); }
    const cam = scene.cameras.main;
    const sf = t.o.scrollFactorY ?? 1;
    ring.clear();
    ring.lineStyle(3, 0xF5C518, 1);
    ring.strokeRoundedRect(t.b.x - 4, t.b.y - 4, t.b.width + 8, t.b.height + 8, 6);
    ring.setScrollFactor(sf);
    // Scrolla kartan så att fokus syns
    if (sf !== 0 && (t.b.centerY - cam.scrollY < 60 || t.b.centerY - cam.scrollY > cam.height - 60)) {
      cam.scrollY = Math.max(0, t.b.centerY - cam.height / 2);
    }
  };

  window.addEventListener('keydown', (e) => {
    const scene = topScene();
    if (!scene) return;
    if (e.key === 'Tab') {
      e.preventDefault();
      const list = targets(scene);
      if (!list.length) return;
      index = (index + (e.shiftKey ? -1 : 1) + list.length) % list.length;
      draw(scene, list[index]);
      const o = list[index].o;
      o.emit('pointerover', fakePointer());
    } else if ((e.key === 'Enter' || e.key === ' ') && ring && ringScene === scene) {
      const list = targets(scene);
      const t = list[index];
      if (!t) return;
      e.preventDefault();
      const p = fakePointer();
      t.o.emit('pointerdown', p);
      t.o.emit('pointerup', p);
      clearRing();
      index = -1;
    }
  });
  window.addEventListener('pointerdown', () => { clearRing(); index = -1; });
}
