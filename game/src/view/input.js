// 터치/마우스/키보드/게임패드를 mx,my,dash,ok 로 모은다.
export class Input {
  constructor(cv, stick) {
    this.mx = 0; this.my = 0; this.dash = false; this.ok = false; this.keys = new Set(); this.id = null; this.on = false; this.used = false; this.stick = stick; this.nub = stick.firstElementChild;
    cv.addEventListener('pointerdown', e => { if (!this.on || this.id !== null) return; this.id = e.pointerId; this.x0 = e.clientX; this.y0 = e.clientY; this.tx = this.ty = 0; try { cv.setPointerCapture(e.pointerId); } catch {} stick.style.display = 'block'; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; this.nub.style.transform = ''; e.preventDefault(); });
    cv.addEventListener('pointermove', e => { if (e.pointerId !== this.id) return; let dx = e.clientX - this.x0, dy = e.clientY - this.y0; const d = Math.hypot(dx, dy), R = 54; if (d > R) { this.x0 += dx * (1 - R / d); this.y0 += dy * (1 - R / d); dx *= R / d; dy *= R / d; stick.style.left = this.x0 + 'px'; stick.style.top = this.y0 + 'px'; } const k = Math.hypot(dx, dy) < 7 ? 0 : Math.min(1, Math.hypot(dx, dy) / 34) / Math.hypot(dx, dy); this.tx = dx * k; this.ty = dy * k; if (k) this.used = true; this.nub.style.transform = `translate(${dx}px,${dy}px)`; });
    const up = e => { if (e.pointerId === this.id) this.drop(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
    addEventListener('keydown', e => { if (e.repeat) return; this.keys.add(e.code); if (this.on) { if (['Space', 'ShiftLeft', 'KeyK'].includes(e.code)) { this.dash = true; e.preventDefault(); } if (['KeyE', 'Enter'].includes(e.code)) this.ok = true; if (/^(Arrow|Key[WASD])/.test(e.code)) this.used = true; } }); addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => this.reset());
  }
  drop() { this.id = null; this.tx = this.ty = 0; this.stick.style.display = 'none'; }
  reset() { this.keys.clear(); this.drop(); this.dash = this.ok = false; }
  enable(v) { if (this.on === v) return; this.on = v; this.reset(); this.keys.clear(); }
  poll() {
    const K = this.keys, h = (a, b) => (K.has(a) || K.has(b) ? 1 : 0); let x = h('KeyD', 'ArrowRight') - h('KeyA', 'ArrowLeft'), y = h('KeyS', 'ArrowDown') - h('KeyW', 'ArrowUp'); if (this.id !== null) { x = this.tx || 0; y = this.ty || 0; }
    const g = navigator.getGamepads?.()[0]; if (g) { if (Math.hypot(g.axes[0], g.axes[1]) > 0.2) { x = g.axes[0]; y = g.axes[1]; this.used = true; } const a = g.buttons[0]?.pressed, b = g.buttons[1]?.pressed || g.buttons[7]?.pressed; if (a && !this.ga) this.ok = true; if (b && !this.gb) this.dash = true; this.ga = a; this.gb = b; }
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } this.mx = x; this.my = y; const r = { mx: x, my: y, dash: this.dash, ok: this.ok }; this.dash = this.ok = false; return r;
  }
}
