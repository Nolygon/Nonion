// What the public tests call to have somebody click and type. The words go to `use_hand` in tests_pages.na.
(() => {
  const hand = (...words) => console.log('HAND ' + words.join(' '));
  const frame = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
  const names = {
    '\uE003': 'Backspace', '\uE004': 'Tab', '\uE006': 'Return', '\uE007': 'Return', '\uE008': 'Shift', '\uE009': 'Ctrl', '\uE00A': 'Alt', '\uE03D': 'Super',
    '\uE00C': 'Escape', '\uE00D': 'Space', '\uE00E': 'PageUp', '\uE00F': 'PageDown', '\uE010': 'End', '\uE011': 'Home',
    '\uE012': 'Left', '\uE013': 'Up', '\uE014': 'Right', '\uE015': 'Down', '\uE016': 'Insert', '\uE017': 'Delete',
  };
  const mods = {Shift: 's', Ctrl: 'c', Alt: 'a', Super: 'm'};
  let held = '';
  const key = (c, down) => {
    let name = names[c], letter = '-';
    if (!name) { name = c == ' ' ? 'Space' : c.toUpperCase(); letter = encodeURIComponent(c); }
    if (name == 'Space') letter = '%20';
    if (mods[name]) held = down ? held + mods[name] : held.replace(mods[name], '');
    hand(down ? 'key' : 'lift', name.replace(/ /g, 'Space'), letter, held || '-');
  };
  const own = {
    async click(element, coords) {
      const box = element.getBoundingClientRect();
      const x = coords ? coords.x : box.left + box.width / 2, y = coords ? coords.y : box.top + box.height / 2;
      hand('move', x, y, '-'); hand('down', x, y, 0, 1, '-'); hand('up', x, y, 0, 1, '-');
      await frame();
    },
    async send_keys(element, keys) {
      if (document.activeElement != element) element.focus();
      held = '';
      for (const c of keys) { key(c, true); if (!mods[names[c]]) key(c, false); }
      for (const n in mods) if (held.includes(mods[n])) key(Object.keys(names).find(k => names[k] == n), false);
      await frame();
    },
    async action_sequence(all) {
      const most = Math.max(...all.map(a => a.actions.length));
      let x = 0, y = 0, clicks = 0, last = -1e9, lx = 0, ly = 0;
      for (let i = 0; i < most; i++) {
        for (const a of all) {
          const one = a.actions[i];
          if (!one) continue;
          if (one.type == 'pointerMove') {
            let ox = 0, oy = 0;
            if (one.origin instanceof Element) { const b = one.origin.getBoundingClientRect(); ox = b.left + b.width / 2; oy = b.top + b.height / 2; }
            else if (one.origin == 'pointer') { ox = x; oy = y; }
            x = ox + one.x; y = oy + one.y; hand('move', x, y, held || '-');
          } else if (one.type == 'pointerDown') {
            clicks = performance.now() - last < 400 && lx == x && ly == y ? clicks + 1 : 1;
            last = performance.now(); lx = x; ly = y; hand('down', x, y, one.button || 0, clicks, held || '-');
          } else if (one.type == 'pointerUp') hand('up', x, y, one.button || 0, clicks, held || '-');
          else if (one.type == 'keyDown') key(one.value, true);
          else if (one.type == 'keyUp') key(one.value, false);
          else if (one.type == 'scroll') hand('wheel', one.x, one.y, one.deltaX, one.deltaY, '-');
        }
        await frame();
      }
    },
    async bless(intent, action) { hand('key', 'Shift', '-', '-'); hand('lift', 'Shift', '-', '-'); await frame(); return action ? action() : undefined; },
    picture() { hand('picture', '-'); return frame(); },
    files(x, y) { hand('files', x, y, '-'); return frame(); },
    leave() { hand('leave', '-'); return frame(); },
  };
  if (window.test_driver_internal) Object.assign(window.test_driver_internal, own, {in_automation: true});
  else window.hand = own;
})();
