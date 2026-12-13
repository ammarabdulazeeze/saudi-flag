// المشهد المشترك: سارية + علم يرفرف + شعار منقّط تحته
// لتغيير الشعار: عدّل النص في LOGO
window.LOGO = 'يامال العز';

(function () {
  const THREE = AFRAME.THREE;

  function drawFlag(c) {
    const x = c.getContext('2d'), w = c.width, h = c.height;
    x.fillStyle = '#006c35'; x.fillRect(0, 0, w, h);
    // ظل قماش خفيف
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(0,0,0,.10)'); g.addColorStop(.5, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(0,0,0,.08)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
    x.font = `700 ${h * .15}px Amiri, serif`;
    x.fillText('لا إله إلا الله محمد رسول الله', w / 2, h * .41, w * .77);
    // السيف: النصل لليسار والمقبض لليمين
    const y = h * .64, s = w / 1536;
    x.beginPath();
    x.moveTo(300 * s, y);
    x.quadraticCurveTo(700 * s, y - 34 * s, 1080 * s, y - 22 * s);
    x.lineTo(1080 * s, y + 16 * s);
    x.quadraticCurveTo(700 * s, y + 4 * s, 300 * s, y);
    x.fill();
    x.fillRect(1080 * s, y - 58 * s, 22 * s, 112 * s);
    x.fillRect(1102 * s, y - 16 * s, 150 * s, 26 * s);
    x.beginPath(); x.arc(1262 * s, y - 3 * s, 22 * s, 0, 7); x.fill();
  }

  function rr(x, a, b, w, h, r) {
    x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
  }

  // خط الشعار
  const logoFont = new FontFace('Lalezar', 'url(lalezar.woff2)');
  const fontReady = logoFont.load().then(f => { document.fonts.add(f); }).catch(() => {});

  // يحسب مواقع النقاط اللي تكوّن الشعار
  function logoDots(W, H) {
    const m = document.createElement('canvas'); m.width = W; m.height = H;
    const x = m.getContext('2d');
    let fs = H * .78;
    x.font = `${fs}px Lalezar, Tajawal, sans-serif`;
    const tw = x.measureText(LOGO).width, maxW = W * .84;
    if (tw > maxW) fs *= maxW / tw;
    x.font = `${fs}px Lalezar, Tajawal, sans-serif`;
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    x.fillText(LOGO, W / 2, H * .53);
    const d = x.getImageData(0, 0, W, H).data, step = 13, dots = [];
    for (let y = step / 2; y < H; y += step)
      for (let xx = step / 2; xx < W; xx += step) {
        const a = d[((y | 0) * W + (xx | 0)) * 4 + 3];
        if (a > 110) dots.push({ x: xx, y, b: .55 + Math.random() * .45, p: Math.random() * 6.28, o: 1 - xx / W + Math.random() * .08 });
      }
    return dots;
  }

  function panelBg(x, W, H) {
    x.clearRect(0, 0, W, H);
    rr(x, 6, 6, W - 12, H - 12, 46);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(4,58,34,1)'); g.addColorStop(1, 'rgba(1,26,15,1)');
    x.fillStyle = g; x.fill();
    x.save(); x.clip();
    // خطوط مائلة خفيفة
    x.strokeStyle = 'rgba(61,220,132,.07)'; x.lineWidth = 2;
    for (let i = -H; i < W; i += 60) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); }
    x.restore();
    rr(x, 6, 6, W - 12, H - 12, 46);
    x.lineWidth = 5; x.strokeStyle = 'rgba(201,165,74,.95)'; x.stroke();
  }

  // يرسم الشعار نقطة نقطة، مع ظهور تدريجي ولمعان خفيف
  function drawLogo(c, dots, t, reveal) {
    const x = c.getContext('2d'), W = c.width, H = c.height;
    panelBg(x, W, H);
    const lit = [];
    for (const d of dots) {
      const on = Math.min(1, Math.max(0, (reveal * 1.25 - d.o) * 6));
      if (on <= 0) continue;
      lit.push([d, on * d.b * (.8 + .2 * Math.sin(t * 2.4 + d.p))]);
    }
    x.fillStyle = 'rgba(61,220,132,.16)';
    for (const [d, v] of lit) { x.globalAlpha = v; x.beginPath(); x.arc(d.x, d.y, 10, 0, 6.29); x.fill(); }
    for (const [d, v] of lit) {
      x.globalAlpha = Math.min(1, v + .1);
      x.fillStyle = v > .82 ? '#ffffff' : '#c9f5d9';
      x.beginPath(); x.arc(d.x, d.y, 4.6, 0, 6.29); x.fill();
    }
    x.globalAlpha = 1;
  }

  AFRAME.registerComponent('saudi-flag', {
    schema: { sway: { default: false }, grow: { default: true } },
    init() {
      const root = new THREE.Group();
      this.root = root;
      this.el.setObject3D('flag', root);

      // القاعدة والسارية
      const metal = new THREE.MeshStandardMaterial({ color: 0xe6e6e6, metalness: .7, roughness: .25 });
      const gold = new THREE.MeshStandardMaterial({ color: 0xc9a54a, metalness: .8, roughness: .3 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(.32, .38, .08, 40), new THREE.MeshStandardMaterial({ color: 0x0b3d26, roughness: .6 }));
      base.position.set(-.6, .04, -.2); root.add(base);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .035, 2.5, 24), metal);
      pole.position.set(-.6, 1.3, -.2); root.add(pole);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(.07, 24, 24), gold);
      knob.position.set(-.6, 2.58, -.2); root.add(knob);

      // العلم (وجهان حتى تُقرأ الشهادة صحيحة من الجهتين)
      const fc = document.createElement('canvas'); fc.width = 1536; fc.height = 1024; drawFlag(fc);
      const front = new THREE.CanvasTexture(fc);
      const back = new THREE.CanvasTexture(fc); back.wrapS = THREE.RepeatWrapping; back.repeat.x = -1;
      [front, back].forEach(t => { t.anisotropy = 8; if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; });
      this.W = 1.5; this.H = 1;
      const geo = new THREE.PlaneGeometry(this.W, this.H, 48, 24);
      this.geo = geo; this.base = geo.attributes.position.array.slice();
      const flag = new THREE.Group();
      flag.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: front, side: THREE.FrontSide, roughness: .85 })));
      flag.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: back, side: THREE.BackSide, roughness: .85 })));
      flag.position.set(-.6 + this.W / 2 + .03, 2.5 - this.H / 2, -.2);
      root.add(flag);

      // لوحة الشعار
      const lc = document.createElement('canvas'); lc.width = 1500; lc.height = 520;
      this.lc = lc; this.dots = logoDots(lc.width, lc.height); this.reveal = 0; this.last = 0;
      drawLogo(lc, this.dots, 0, 0);
      const lt = new THREE.CanvasTexture(lc); lt.anisotropy = 8; if ('colorSpace' in lt) lt.colorSpace = THREE.SRGBColorSpace;
      this.lt = lt;
      const PW = 2.3, PH = PW * lc.height / lc.width;
      this.panel = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: lt, transparent: true }));
      this.panel.position.set(.1, .2 + PH / 2, .45);
      this.panel.rotation.x = -.12;
      root.add(this.panel);

      // إعادة الرسم بعد تحميل الخطوط
      Promise.all([document.fonts.load('700 100px Amiri'), fontReady]).then(() => {
        drawFlag(fc); front.needsUpdate = back.needsUpdate = true;
        this.dots = logoDots(lc.width, lc.height); this.reveal = 0;
      }).catch(() => {});

      this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.shown = 0;
      this.el.addEventListener('reveal', () => { this.shown = 0; this.reveal = 0; });
      if (!this.data.grow) this.shown = 1;
    },
    tick(time) {
      const t = this.calm ? 0 : time / 1000;
      const p = this.geo.attributes.position, b = this.base, W = this.W;
      for (let i = 0; i < p.count; i++) {
        const bx = b[i * 3], by = b[i * 3 + 1], u = (bx + W / 2) / W;
        const z = u * (.17 * Math.sin(bx * 4.2 - t * 4.2) + .05 * Math.sin(by * 5 + bx * 2.6 - t * 2.9));
        p.setXYZ(i, bx, by - u * u * .04, z);
      }
      p.needsUpdate = true; this.geo.computeVertexNormals();
      if (this.shown < 1) {
        this.shown = Math.min(1, this.shown + .035);
        const e = 1 - Math.pow(1 - this.shown, 3);
        this.root.scale.setScalar(.001 + e);
      }
      if (time - this.last > 70) {
        this.last = time;
        if (this.reveal < 1) this.reveal = this.calm ? 1 : Math.min(1, this.reveal + .03);
        drawLogo(this.lc, this.dots, t, this.reveal); this.lt.needsUpdate = true;
      }
      if (this.data.sway && !this.calm) this.root.rotation.y = Math.sin(t * .35) * .18;
    }
  });
})();
