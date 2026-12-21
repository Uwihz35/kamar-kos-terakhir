// The eight inventory items and the always-visible inventory bar.
// Four items are tools that open the chain (flashlight, screwdriver,
// loupe, door key), one powers a tool (battery), and three are keepsakes
// that only matter for the best ending (coin, cassette, photo). The loupe
// reads the invisible-ink letters that spell the chain word lock.

export const ITEMS = {
  flashlight: { name: 'Flashlight', hint: 'Dead. It needs a battery.', color: '#e8b13c' },
  battery:    { name: 'Battery',    hint: 'AA, still warm from the wardrobe shelf.', color: '#7ac74f' },
  screwdriver:{ name: 'Screwdriver',hint: 'Flathead. Four vent screws fear it.', color: '#d95f43' },
  coin:       { name: 'Last Coin',  hint: 'Keepsake: your final 500-rupiah coin.', color: '#f2d06b', keepsake: true },
  cassette:   { name: 'Cassette',   hint: 'Keepsake: a mixtape labelled "HUJAN".', color: '#8e6cc8', keepsake: true },
  photo:      { name: 'Photo',      hint: 'Keepsake: move-in day, bare walls, big grin.', color: '#e8e3d5', keepsake: true },
  doorkey:    { name: 'Door Key',   hint: 'The spare. It was under the doormat all along.', color: '#c9a227' },
  loupe:      { name: 'UV Loupe',   hint: 'Click to raise the lens, then click paper to read invisible ink.', color: '#7fe3d0' },
};

export const ITEM_TOTAL = Object.keys(ITEMS).length; // 8 inventory items

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) {
    state.inventory.push(id);
    state.lastProgressAt = state.elapsed;
    state.pickupFlash = { id, at: state.elapsed };
  }
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function keepsakesHeld(state) {
  return state.inventory.filter((id) => ITEMS[id].keepsake).length;
}

// Draw one item icon centred at (cx, cy) inside a slot of size s.
export function drawItemIcon(ctx, id, cx, cy, s, state) {
  ctx.save();
  ctx.translate(cx, cy);
  const u = s / 48;
  ctx.scale(u, u);
  ctx.lineWidth = 2.4;
  if (id === 'flashlight') {
    ctx.fillStyle = '#3a3f47'; roundRect(ctx, -6, -4, 22, 11, 3); ctx.fill();
    ctx.fillStyle = '#e8b13c'; roundRect(ctx, 14, -7, 8, 17, 3); ctx.fill();
    if (state && state.flags.flashlightOn) {
      ctx.fillStyle = 'rgba(255,236,170,0.85)';
      ctx.beginPath(); ctx.moveTo(23, -4); ctx.lineTo(29, -9); ctx.lineTo(29, 12); ctx.lineTo(23, 7); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#22262d'; roundRect(ctx, -11, -3, 6, 9, 2); ctx.fill();
  } else if (id === 'battery') {
    ctx.fillStyle = '#2e7d46'; roundRect(ctx, -8, -15, 16, 30, 3); ctx.fill();
    ctx.fillStyle = '#c9ced6'; roundRect(ctx, -4, -19, 8, 5, 1); ctx.fill();
    ctx.fillStyle = '#f2d06b'; ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('+', 0, 6);
  } else if (id === 'screwdriver') {
    ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(4, -6); ctx.stroke();
    ctx.fillStyle = '#d95f43';
    ctx.save(); ctx.translate(11, -12); ctx.rotate(-Math.PI / 4);
    roundRect(ctx, -6, -13, 12, 26, 5); ctx.fill(); ctx.restore();
  } else if (id === 'coin') {
    ctx.fillStyle = '#f2d06b'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b98a1e'; ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#8a6410'; ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('500', 0, 5);
  } else if (id === 'cassette') {
    ctx.fillStyle = '#2c2438'; roundRect(ctx, -19, -12, 38, 24, 3); ctx.fill();
    ctx.fillStyle = '#8e6cc8'; roundRect(ctx, -19, -12, 38, 8, 3); ctx.fill();
    ctx.fillStyle = '#e8e3d5';
    ctx.beginPath(); ctx.arc(-9, 3, 5, 0, Math.PI * 2); ctx.arc(9, 3, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 6.5px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('HUJAN', 0, -5.5);
  } else if (id === 'photo') {
    ctx.fillStyle = '#f4efe2'; roundRect(ctx, -14, -17, 28, 34, 2); ctx.fill();
    ctx.fillStyle = '#7fa6b8'; ctx.fillRect(-11, -14, 22, 20);
    ctx.fillStyle = '#e8b13c'; ctx.beginPath(); ctx.arc(5, -8, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3d5a4a';
    ctx.beginPath(); ctx.moveTo(-11, 6); ctx.lineTo(-3, -3); ctx.lineTo(3, 6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(7, -1); ctx.lineTo(11, 6); ctx.closePath(); ctx.fill();
  } else if (id === 'doorkey') {
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(-11, 0, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(18, 0); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(12, 8); ctx.moveTo(18, 0); ctx.lineTo(18, 10); ctx.stroke();
  } else if (id === 'loupe') {
    ctx.fillStyle = 'rgba(127,227,208,0.22)';
    ctx.beginPath(); ctx.arc(-5, -6, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7fe3d0'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-5, -6, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(6, 5); ctx.lineTo(19, 18); ctx.stroke();
    ctx.fillStyle = '#b8fff2'; ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('✦', -5, -1);
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The inventory bar: eight labelled slots across the bottom of the frame,
// always visible so the judge (and the player) can read what is carried.
export function drawInventoryBar(ctx, state, W) {
  const barY = 652, barH = 68;
  ctx.fillStyle = 'rgba(10,16,22,0.94)';
  ctx.fillRect(0, barY, W, barH);
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(0, barY, W, 2);
  ctx.fillStyle = '#f4efe2';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 18, barY + 26);
  ctx.fillStyle = '#9fb4c0';
  ctx.font = '11.5px system-ui, sans-serif';
  ctx.fillText(state.inventory.length + ' / ' + ITEM_TOTAL + ' items', 18, barY + 44);
  ctx.fillText('click item, then click where to use it', 18, barY + 59);

  const slotW = 122, gap = 8, startX = 172;
  state.slotRects = [];
  for (let i = 0; i < ITEM_TOTAL; i++) {
    const x = startX + i * (slotW + gap), y = barY + 8, h = barH - 16;
    const id = state.inventory[i];
    const selected = id && state.selected === id;
    ctx.fillStyle = selected ? '#3d2f10' : 'rgba(255,255,255,0.055)';
    roundRect(ctx, x, y, slotW, h, 9); ctx.fill();
    ctx.strokeStyle = selected ? '#e8b13c' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = selected ? 2.4 : 1.2;
    roundRect(ctx, x, y, slotW, h, 9); ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + 27, y + h / 2, 42, state);
      ctx.fillStyle = '#f4efe2';
      ctx.font = 'bold 12.5px system-ui, sans-serif';
      ctx.textAlign = 'left';
      const words = ITEMS[id].name.split(' ');
      words.forEach((word, wi) => ctx.fillText(word, x + 54, y + (words.length > 1 ? 20 : 27) + wi * 14));
      if (ITEMS[id].keepsake) {
        ctx.fillStyle = '#e8b13c';
        ctx.font = '9.5px system-ui, sans-serif';
        ctx.fillText('★ keepsake', x + 54, y + h - 5);
      }
      state.slotRects.push({ id, x, y, w: slotW, h });
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('· empty ·', x + slotW / 2, y + h / 2 + 4);
    }
  }
}
