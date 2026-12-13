// المشهد المشترك: سارية + علم يرفرف + لوحة الرسالة
// لتغيير العبارة: عدّل النص بين علامتي ` في MESSAGE فقط
window.MESSAGE = `السلام عليكم أستاذة،
أعتذر إذا تكرر تواصلي، لكن أغلب عملائي من تليجرام، فأحرص أتابع الطلبات أول بأول.
إذا كان الطلب ما زال قائماً، يسعدني أنفذ لك تصميم العلم مع العبارة كتجربة واقع معزز جاهزة للعرض على البروجكتر.
وإذا قد حصلتي على احد يا أستاذة، ما فيه أي مشكلة يا أستاذة ولا يهمك`;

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

  function wrap(x, text, max) {
    const out = [];
    for (const para of text.split('\n')) {
      let line = '';
      for (const word of para.split(' ')) {
        const t = line ? line + ' ' + word : word;
        if (x.measureText(t).width > max && line) { out.push(line); line = word; } else line = t;
      }
      out.push(line);
    }
    return out;
  }

  function rr(x, a, b, w, h, r) {
    x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
  }

  function drawMessage(c) {
    const W = 2048, pad = 110, fs = 68, lh = fs * 1.75;
    let x = c.getContext('2d');
    x.font = `500 ${fs}px Tajawal, sans-serif`;
    const lines = wrap(x, MESSAGE, W - pad * 2);
    c.width = W; c.height = Math.round(pad * 1.7 + lines.length * lh);
    x = c.getContext('2d');
    rr(x, 8, 8, W - 16, c.height - 16, 60);
    x.fillStyle = 'rgba(2,40,26,.96)'; x.fill();
    x.lineWidth = 6; x.strokeStyle = 'rgba(201,165,74,.9)'; x.stroke();
    x.fillStyle = '#fff'; x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle';
    x.font = `500 ${fs}px Tajawal, sans-serif`;
    lines.forEach((l, i) => x.fillText(l, W - pad, pad * .85 + lh * (i + .5)));
    return c.height / c.width;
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

      // لوحة الرسالة
      const mc = document.createElement('canvas');
      const ratio = drawMessage(mc);
      const mt = new THREE.CanvasTexture(mc); mt.anisotropy = 8; if ('colorSpace' in mt) mt.colorSpace = THREE.SRGBColorSpace;
      const PW = 2.1;
      this.panel = new THREE.Mesh(new THREE.PlaneGeometry(PW, PW * ratio), new THREE.MeshBasicMaterial({ map: mt, transparent: true }));
      this.panel.position.set(.1, .2 + PW * ratio / 2, .45);
      this.panel.rotation.x = -.12;
      root.add(this.panel);
      this.mc = mc; this.mt = mt; this.PW = PW;

      // إعادة الرسم بعد تحميل الخطوط
      Promise.all([document.fonts.load('700 100px Amiri'), document.fonts.load('500 60px Tajawal')]).then(() => {
        drawFlag(fc); front.needsUpdate = back.needsUpdate = true;
        const r = drawMessage(mc); mt.needsUpdate = true;
        this.panel.geometry.dispose();
        this.panel.geometry = new THREE.PlaneGeometry(PW, PW * r);
        this.panel.position.y = .2 + PW * r / 2;
      }).catch(() => {});

      this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.shown = 0;
      this.el.addEventListener('reveal', () => { this.shown = 0; });
      if (!this.data.grow) this.shown = 1;
    },
    tick(time) {
      const t = this.calm ? 0 : time / 1000;
      const p = this.geo.attributes.position, b = this.base, W = this.W;
      for (let i = 0; i < p.count; i++) {
        const bx = b[i * 3], by = b[i * 3 + 1], u = (bx + W / 2) / W;
        const z = u * (.11 * Math.sin(bx * 4.2 - t * 3.4) + .035 * Math.sin(by * 5 + bx * 2.6 - t * 2.3));
        p.setXYZ(i, bx, by - u * u * .04, z);
      }
      p.needsUpdate = true; this.geo.computeVertexNormals();
      if (this.shown < 1) {
        this.shown = Math.min(1, this.shown + .035);
        const e = 1 - Math.pow(1 - this.shown, 3);
        this.root.scale.setScalar(.001 + e);
      }
      if (this.data.sway && !this.calm) this.root.rotation.y = Math.sin(t * .35) * .18;
    }
  });
})();
