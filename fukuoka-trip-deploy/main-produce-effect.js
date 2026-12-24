/* =====================================================================
   main-produce-effect.js
   「〇〇をプロデュースする」ボタン専用・全画面シネマティック演出
   main.html 内の .oshi-btn.produce クリックをフックして再生する

   ・DOM量産のパーティクルではなく <canvas> 上で物理的に動かすことで
     予告編映像のような滑らかさを出す
   ・キャラ名を巨大に一文字ずつ出す演出はやめ、台詞だけを字幕のように
     クロスディゾルブさせる。名前は最後の一拍だけ控えめに添える
   ===================================================================== */
(function () {
  'use strict';

  var REDUCE_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IS_NARROW = window.innerWidth < 640;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);

  /* ---------------------------------------------------------------
     アイドルごとの演出データ
  --------------------------------------------------------------- */
  var IDOL_DATA = {
    saki: {
      theme: 'saki',
      motif: '✿',
      name: '花海 咲季',
      sub: 'IDOL PRODUCE',
      rgb: [255, 143, 166],
      lines: [
        'なってやろうじゃない！',
        '折れた心だって',
        '燃え上がらせる、',
        'わたしにしかなれないアイドルに！'
      ],
      particles: 'saki'
    },
    temari: {
      theme: 'temari',
      motif: '☾',
      name: '月村 手毬',
      sub: 'IDOL PRODUCE',
      rgb: [244, 217, 123],
      lines: [
        '見ていてください、',
        '私のライブを。',
        '聴いていてください、',
        '私の歌を。'
      ],
      particles: 'temari'
    },
    kotone: {
      theme: 'kotone',
      motif: '♥',
      name: '藤田 ことね',
      sub: 'IDOL PRODUCE',
      rgb: [255, 182, 217],
      lines: [
        '『一番星』になって―',
        '今度こそ、',
        'トップアイドルに',
        '成り上がりますッ！'
      ],
      particles: 'kotone'
    },
    hiro: {
      theme: 'hiro',
      motif: '∑',
      name: '篠澤 広',
      sub: 'IDOL PRODUCE',
      rgb: [127, 196, 255],
      lines: [
        'あの日と同じ感覚が・・・・・・・',
        'より強い焦燥が、',
        '胸で燃えている。',
        '一番星をつかみ取る、よ！'
      ],
      particles: 'hiro'
    },
    tsubame: {
      theme: 'tsubame',
      motif: '𝆑',
      name: '雨夜 燕',
      sub: 'IDOL PRODUCE',
      rgb: [255, 157, 92],
      lines: [
        'あの慢心女を叩き潰して',
        'アイドル引退を',
        '阻止してやる！'
      ],
      particles: 'tsubame'
    }
  };

  function rand(min, max) { return Math.random() * (max - min) + min; }
  function pick(arr) { return arr[Math.floor(rand(0, arr.length))]; }
  function easeInOutSine(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }

  /* =================================================================
     キャンバス・パーティクルエンジン
     アイドルごとの粒子の「種類」を1つのループでまとめて動かす
  ================================================================= */
  function ParticleEngine(canvas, themeKey, rgb) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rgb = rgb;
    this.themeKey = themeKey;
    this.particles = [];
    this.running = false;
    this.t = 0;
    this._raf = null;
    this._last = 0;
    this.w = 0; this.h = 0;
    this._onResize = this.resize.bind(this);
    window.addEventListener('resize', this._onResize);
    this.resize();
    this.seed();
  }

  ParticleEngine.prototype.resize = function () {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = this.w * DPR;
    this.canvas.height = this.h * DPR;
    this.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };

  ParticleEngine.prototype.seed = function () {
    var w = this.w, h = this.h;
    var density = IS_NARROW ? 0.55 : 1;
    var push = this.particles.push.bind(this.particles);

    switch (this.themeKey) {
      case 'saki': {
        var petalN = Math.round(46 * density);
        for (var i = 0; i < petalN; i++) push(this.mkPetal(true));
        var emberN = Math.round(26 * density);
        for (var e = 0; e < emberN; e++) push(this.mkEmber(true));
        break;
      }
      case 'temari': {
        var starN = Math.round(140 * density);
        for (var s = 0; s < starN; s++) push(this.mkStar());
        var dustN = Math.round(18 * density);
        for (var d = 0; d < dustN; d++) push(this.mkDust(true));
        this._nextShoot = rand(0.6, 2.2);
        break;
      }
      case 'kotone': {
        var bokehN = Math.round(16 * density);
        for (var b = 0; b < bokehN; b++) push(this.mkBokeh());
        var floatN = Math.round(34 * density);
        for (var f = 0; f < floatN; f++) push(this.mkFloat(true));
        break;
      }
      case 'hiro': {
        var geoN = Math.round(9 * density);
        for (var g = 0; g < geoN; g++) push(this.mkGeo());
        var formN = Math.round(16 * density);
        for (var fo = 0; fo < formN; fo++) push(this.mkFormula(true));
        this._nextGlitch = rand(0.8, 1.8);
        break;
      }
      case 'tsubame': {
        var swN = Math.round(7 * density);
        for (var sw = 0; sw < swN; sw++) push(this.mkSwallow(true));
        var wispN = Math.round(20 * density);
        for (var wi = 0; wi < wispN; wi++) push(this.mkWisp(true));
        this._slashDone = false;
        break;
      }
    }
  };

  /* ---- 生成ヘルパー（アイドルごとの粒子） ---- */
  ParticleEngine.prototype.mkPetal = function (spread) {
    return {
      type: 'petal',
      x: rand(0, this.w), y: spread ? rand(-this.h * 0.2, this.h) : -20,
      size: rand(7, 17), sway: rand(0.6, 1.6), phase: rand(0, Math.PI * 2),
      vy: rand(26, 46), rot: rand(0, 360), vrot: rand(-30, 30),
      alpha: rand(.55, .95)
    };
  };
  ParticleEngine.prototype.mkEmber = function (spread) {
    return {
      type: 'ember',
      x: rand(0, this.w), y: spread ? rand(0, this.h) : this.h + 10,
      size: rand(1.6, 4), vy: -rand(14, 30), sway: rand(0.4, 1.2), phase: rand(0, Math.PI * 2),
      alpha: rand(.4, .9), flicker: rand(2, 5)
    };
  };
  ParticleEngine.prototype.mkStar = function () {
    return {
      type: 'star',
      x: rand(0, this.w), y: rand(0, this.h * 0.86),
      size: rand(0.8, 2.2), phase: rand(0, Math.PI * 2), speed: rand(0.6, 1.8),
      baseAlpha: rand(.35, 1)
    };
  };
  ParticleEngine.prototype.mkDust = function (spread) {
    return {
      type: 'dust',
      x: rand(0, this.w), y: spread ? rand(0, this.h) : this.h + 10,
      size: rand(1, 2.4), vy: -rand(6, 14), sway: rand(0.3, 0.8), phase: rand(0, Math.PI * 2),
      alpha: rand(.15, .4)
    };
  };
  ParticleEngine.prototype.mkShootingStar = function () {
    var startX = rand(this.w * 0.5, this.w * 0.95);
    var startY = rand(this.h * 0.05, this.h * 0.4);
    return {
      type: 'shoot', x: startX, y: startY, x0: startX, y0: startY,
      vx: -rand(420, 620), vy: rand(160, 260), life: 0, maxLife: rand(.5, .8)
    };
  };
  ParticleEngine.prototype.mkBokeh = function () {
    return {
      type: 'bokeh',
      x: rand(0, this.w), y: rand(0, this.h),
      size: rand(30, 90), phase: rand(0, Math.PI * 2), speed: rand(0.3, 0.7),
      baseAlpha: rand(.12, .3)
    };
  };
  ParticleEngine.prototype.mkFloat = function (spread) {
    var kinds = ['heart', 'sparkle', 'coin'];
    return {
      type: 'float', kind: pick(kinds),
      x: rand(0, this.w), y: spread ? rand(-this.h * 0.1, this.h) : this.h + 20,
      size: rand(8, 18), vy: -rand(18, 34), sway: rand(0.5, 1.3), phase: rand(0, Math.PI * 2),
      rot: rand(0, 360), vrot: rand(-20, 20), alpha: rand(.6, 1)
    };
  };
  ParticleEngine.prototype.mkGeo = function () {
    return {
      type: 'geo', shape: Math.random() < 0.45 ? 'tri' : 'circle',
      x: rand(this.w * 0.08, this.w * 0.92), y: rand(this.h * 0.12, this.h * 0.85),
      size: rand(18, 46), rot: rand(0, 360), vrot: rand(-8, 8), alpha: rand(.18, .38)
    };
  };
  ParticleEngine.prototype.mkFormula = function (spread) {
    var formulas = ['E=mc²', '∇×E = -∂B/∂t', '∫ f(x)dx', 'iℏ∂ψ/∂t', 'e^(iπ)+1=0', 'Δx·Δp ≥ ℏ/2', '∑ 1/n²', 'lim x→0'];
    return {
      type: 'formula', text: pick(formulas),
      x: rand(this.w * 0.05, this.w * 0.95), y: spread ? rand(0, this.h) : this.h + 20,
      vy: -rand(14, 26), size: rand(11, 17), alpha: 0, rot: rand(-8, 8)
    };
  };
  ParticleEngine.prototype.mkSwallow = function (spread) {
    return {
      type: 'swallow',
      x: spread ? rand(-this.w * 0.3, this.w * 1.1) : -this.w * 0.2,
      y: rand(this.h * 0.14, this.h * 0.8),
      vx: rand(90, 150), amp: rand(16, 40), phase: rand(0, Math.PI * 2), speed: rand(2, 3.4),
      scale: rand(.7, 1.15), flap: rand(0, Math.PI * 2)
    };
  };
  ParticleEngine.prototype.mkWisp = function (spread) {
    return {
      type: 'wisp',
      x: rand(0, this.w), y: spread ? rand(0, this.h) : this.h + 10,
      size: rand(2, 6), vy: -rand(16, 30), sway: rand(0.4, 1.1), phase: rand(0, Math.PI * 2),
      alpha: rand(.4, .85)
    };
  };

  /* ---- 更新＋描画 ---- */
  ParticleEngine.prototype.step = function (dt) {
    var ctx = this.ctx, w = this.w, h = this.h, rgb = this.rgb;
    this.t += dt;
    ctx.clearRect(0, 0, w, h);

    var i, p;
    switch (this.themeKey) {

      case 'saki': {
        ctx.save();
        for (i = 0; i < this.particles.length; i++) {
          p = this.particles[i];
          if (p.type === 'petal') {
            p.y += p.vy * dt;
            p.x += Math.sin(this.t * p.sway + p.phase) * 22 * dt;
            p.rot += p.vrot * dt;
            if (p.y > h + 20) { p.y = -20; p.x = rand(0, w); }
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot * Math.PI / 180);
            ctx.globalAlpha = p.alpha;
            var grad = ctx.createLinearGradient(-p.size / 2, -p.size / 2, p.size / 2, p.size / 2);
            grad.addColorStop(0, 'rgba(255,224,232,' + p.alpha + ')');
            grad.addColorStop(0.6, 'rgba(255,143,166,' + p.alpha + ')');
            grad.addColorStop(1, 'rgba(255,111,146,' + p.alpha + ')');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size / 2, p.size * 0.34, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (p.type === 'ember') {
            p.y += p.vy * dt;
            p.x += Math.sin(this.t * p.sway + p.phase) * 14 * dt;
            var flick = 0.55 + Math.sin(this.t * p.flicker + p.phase) * 0.45;
            if (p.y < -10) { p.y = h + 10; p.x = rand(0, w); }
            ctx.globalAlpha = p.alpha * flick;
            ctx.globalCompositeOperation = 'lighter';
            var eg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
            eg.addColorStop(0, 'rgba(255,243,214,.95)');
            eg.addColorStop(0.5, 'rgba(255,157,92,.5)');
            eg.addColorStop(1, 'rgba(255,157,92,0)');
            ctx.fillStyle = eg;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        ctx.restore();
        break;
      }

      case 'temari': {
        ctx.save();
        for (i = 0; i < this.particles.length; i++) {
          p = this.particles[i];
          if (p.type === 'star') {
            var tw = 0.4 + Math.sin(this.t * p.speed + p.phase) * 0.6;
            ctx.globalAlpha = Math.max(0, p.baseAlpha * tw);
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.type === 'dust') {
            p.y += p.vy * dt;
            p.x += Math.sin(this.t * p.sway + p.phase) * 8 * dt;
            if (p.y < -10) { p.y = h + 10; p.x = rand(0, w); }
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = 'rgba(244,217,123,.8)';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        this._nextShoot -= dt;
        if (this._nextShoot <= 0 && this.particles.length < 400) {
          this.particles.push(this.mkShootingStar());
          this._nextShoot = rand(1.6, 3.4);
        }
        for (i = this.particles.length - 1; i >= 0; i--) {
          p = this.particles[i];
          if (p.type !== 'shoot') continue;
          p.life += dt;
          var lt = p.life / p.maxLife;
          if (lt >= 1) { this.particles.splice(i, 1); continue; }
          p.x = p.x0 + p.vx * p.life;
          p.y = p.y0 + p.vy * p.life;
          var fade = lt < 0.15 ? lt / 0.15 : (1 - (lt - 0.15) / 0.85);
          ctx.globalAlpha = fade;
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06);
          ctx.stroke();
        }
        ctx.restore();
        break;
      }

      case 'kotone': {
        ctx.save();
        for (i = 0; i < this.particles.length; i++) {
          p = this.particles[i];
          if (p.type === 'bokeh') {
            var pulse = 0.6 + Math.sin(this.t * p.speed + p.phase) * 0.4;
            ctx.globalAlpha = p.baseAlpha * pulse;
            var bg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            bg.addColorStop(0, 'rgba(255,214,235,.8)');
            bg.addColorStop(1, 'rgba(255,214,235,0)');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.type === 'float') {
            p.y += p.vy * dt;
            p.x += Math.sin(this.t * p.sway + p.phase) * 20 * dt;
            p.rot += p.vrot * dt;
            if (p.y < -20) { p.y = h + 20; p.x = rand(0, w); }
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot * Math.PI / 180);
            ctx.globalAlpha = p.alpha;
            if (p.kind === 'heart') {
              ctx.fillStyle = '#ff9dc2';
              ctx.shadowColor = 'rgba(255,157,194,.8)'; ctx.shadowBlur = 10;
              drawHeart(ctx, p.size);
            } else if (p.kind === 'coin') {
              var cg = ctx.createRadialGradient(-p.size * 0.15, -p.size * 0.15, 0, 0, 0, p.size / 2);
              cg.addColorStop(0, '#fff6cf'); cg.addColorStop(0.6, '#f4d97b'); cg.addColorStop(1, '#b8860b');
              ctx.fillStyle = cg;
              ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill();
            } else {
              ctx.fillStyle = '#fff2b8';
              ctx.shadowColor = 'rgba(255,240,180,.8)'; ctx.shadowBlur = 8;
              drawSparkle(ctx, p.size);
            }
            ctx.restore();
          }
        }
        ctx.restore();
        break;
      }

      case 'hiro': {
        ctx.save();
        for (i = 0; i < this.particles.length; i++) {
          p = this.particles[i];
          if (p.type === 'geo') {
            p.rot += p.vrot * dt;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot * Math.PI / 180);
            ctx.globalAlpha = p.alpha;
            ctx.strokeStyle = 'rgba(150,205,255,.75)';
            ctx.lineWidth = 1.2;
            if (p.shape === 'tri') {
              ctx.beginPath();
              ctx.moveTo(0, -p.size / 2); ctx.lineTo(p.size / 2, p.size / 2); ctx.lineTo(-p.size / 2, p.size / 2);
              ctx.closePath(); ctx.stroke();
            } else {
              ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.restore();
          } else if (p.type === 'formula') {
            p.y += p.vy * dt;
            p.alpha = Math.min(0.85, p.alpha + dt * 0.8);
            if (p.y < -20) { p.y = h + 20; p.x = rand(0, w); p.alpha = 0; }
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot * Math.PI / 180);
            ctx.globalAlpha = p.alpha;
            ctx.font = '700 ' + p.size + 'px "JetBrains Mono", monospace';
            ctx.fillStyle = 'rgba(150,196,255,.9)';
            ctx.shadowColor = 'rgba(120,170,255,.7)'; ctx.shadowBlur = 8;
            ctx.textAlign = 'center';
            ctx.fillText(p.text, 0, 0);
            ctx.restore();
          }
        }
        this._nextGlitch -= dt;
        if (this._nextGlitch <= 0) {
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = 'rgba(150,210,255,.55)';
          ctx.fillRect(0, rand(0, h), w, 3);
          this._nextGlitch = rand(1.4, 3.2);
        }
        ctx.restore();
        break;
      }

      case 'tsubame': {
        ctx.save();
        for (i = 0; i < this.particles.length; i++) {
          p = this.particles[i];
          if (p.type === 'swallow') {
            p.x += p.vx * dt;
            p.flap += p.speed * dt;
            var yy = p.y + Math.sin(p.flap) * p.amp * 0.25;
            if (p.x > w + w * 0.25) { p.x = -w * 0.25; p.y = rand(h * 0.14, h * 0.8); }
            ctx.save();
            ctx.translate(p.x, yy);
            ctx.scale(p.scale, p.scale);
            ctx.globalAlpha = .92;
            ctx.fillStyle = '#ffb27a';
            ctx.shadowColor = 'rgba(255,157,92,.55)'; ctx.shadowBlur = 8;
            drawSwallow(ctx);
            ctx.restore();
          } else if (p.type === 'wisp') {
            p.y += p.vy * dt;
            p.x += Math.sin(this.t * p.sway + p.phase) * 12 * dt;
            if (p.y < -10) { p.y = h + 10; p.x = rand(0, w); }
            ctx.globalAlpha = p.alpha;
            ctx.globalCompositeOperation = 'lighter';
            var wg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.4);
            wg.addColorStop(0, 'rgba(255,242,214,.95)');
            wg.addColorStop(0.5, 'rgba(255,157,92,.5)');
            wg.addColorStop(1, 'rgba(255,157,92,0)');
            ctx.fillStyle = wg;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        ctx.restore();
        break;
      }
    }
  };

  function drawHeart(ctx, size) {
    var s = size / 20;
    ctx.beginPath();
    ctx.moveTo(0, 5 * s);
    ctx.bezierCurveTo(-10 * s, -4 * s, -4 * s, -10 * s, 0, -3 * s);
    ctx.bezierCurveTo(4 * s, -10 * s, 10 * s, -4 * s, 0, 5 * s);
    ctx.closePath();
    ctx.fill();
  }
  function drawSparkle(ctx, size) {
    var s = size / 2;
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.22, -s * 0.22);
    ctx.lineTo(s, 0); ctx.lineTo(s * 0.22, s * 0.22);
    ctx.lineTo(0, s); ctx.lineTo(-s * 0.22, s * 0.22);
    ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.22, -s * 0.22);
    ctx.closePath(); ctx.fill();
  }
  function drawSwallow(ctx) {
    ctx.save();
    ctx.scale(0.5, 0.5);
    ctx.translate(-50, -35);
    var p = new Path2D('M50 35 C30 10, 5 2, 0 0 C15 15, 30 30, 45 45 C30 50, 15 55, 0 70 C10 65, 30 55, 50 45 C70 55, 90 65, 100 70 C85 55, 70 50, 55 45 C70 30, 85 15, 100 0 C95 2, 70 10, 50 35 Z');
    ctx.fill(p);
    ctx.restore();
  }

  ParticleEngine.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    this._last = performance.now();
    var self = this;
    (function loop(now) {
      if (!self.running) return;
      var dt = Math.min(0.05, (now - self._last) / 1000);
      self._last = now;
      self.step(dt);
      self._raf = requestAnimationFrame(loop);
    })(this._last);
  };
  ParticleEngine.prototype.stop = function () {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
  };

  /* =================================================================
     字幕スタイルの台詞：単語ごとにブラー→クロスディゾルブ
  ================================================================= */
  function splitWords(text) {
    // 句読点の後ろで区切りつつ、あまり細切れにしすぎない程度の単語感覚で分割
    var chunks = text.match(/[^、。・―！]+[、。・―！]?/g) || [text];
    return chunks;
  }

  function showLine(dialogueEl, text, holdMs, cb) {
    var lineEl = document.createElement('div');
    lineEl.className = 'mpfx-dline mpfx-dline-in';
    var words = splitWords(text);
    words.forEach(function (w, idx) {
      var span = document.createElement('span');
      span.className = 'mpfx-word';
      span.textContent = w;
      span.style.animationDelay = REDUCE_MOTION ? '0s' : (idx * 0.16) + 's';
      lineEl.appendChild(span);
    });
    dialogueEl.appendChild(lineEl);

    var totalIn = REDUCE_MOTION ? 0 : (words.length * 0.16 + 0.5) * 1000;
    setTimeout(function () {
      setTimeout(function () {
        lineEl.classList.remove('mpfx-dline-in');
        lineEl.classList.add('mpfx-dline-out');
        setTimeout(function () { lineEl.remove(); }, REDUCE_MOTION ? 0 : 520);
        cb();
      }, holdMs);
    }, totalIn);
  }

  function typeAllLines(dialogueEl, lines, onAllDone) {
    var i = 0;
    function next() {
      if (i >= lines.length) { onAllDone(); return; }
      var isLast = i === lines.length - 1;
      showLine(dialogueEl, lines[i], REDUCE_MOTION ? 60 : (isLast ? 1500 : 1250), function () {
        i++;
        setTimeout(next, REDUCE_MOTION ? 0 : 180);
      });
    }
    next();
  }

  /* ---------------------------------------------------------------
     オーバーレイの組み立て・再生
  --------------------------------------------------------------- */
  var overlayEl = null;
  var engineRef = null;
  function getOverlay() {
    if (overlayEl) return overlayEl;
    overlayEl = document.createElement('div');
    overlayEl.className = 'mpfx-overlay';
    document.body.appendChild(overlayEl);
    return overlayEl;
  }
  function el(cls) { var e = document.createElement('div'); e.className = cls; return e; }

  function play(idolKey, href) {
    var data = IDOL_DATA[idolKey] || IDOL_DATA.saki;
    var overlay = getOverlay();
    overlay.setAttribute('data-theme', data.theme);
    overlay.innerHTML = '';

    if (engineRef) { engineRef.stop(); engineRef = null; }

    var scene = el('mpfx-scene');
    overlay.appendChild(scene);

    scene.appendChild(el('mpfx-bgwash'));

    var canvasWrap = el('mpfx-canvas-wrap');
    var canvas = document.createElement('canvas');
    canvasWrap.appendChild(canvas);
    scene.appendChild(canvasWrap);

    scene.appendChild(el('mpfx-lightsweep'));
    scene.appendChild(el('mpfx-grain'));
    scene.appendChild(el('mpfx-vignette'));

    var lbTop = el('mpfx-letterbox top'); scene.appendChild(lbTop);
    var lbBottom = el('mpfx-letterbox bottom'); scene.appendChild(lbBottom);

    var content = el('mpfx-content');
    content.appendChild(el('mpfx-emblem')).textContent = data.motif;

    var eyebrow = el('mpfx-eyebrow');
    var eline = el('mpfx-eyebrow-line'); eyebrow.appendChild(eline);
    var esub = document.createElement('span'); esub.textContent = data.sub; eyebrow.appendChild(esub);
    content.appendChild(eyebrow);

    var dialogue = el('mpfx-dialogue');
    content.appendChild(dialogue);

    var credit = el('mpfx-credit');
    var creditSub = el('mpfx-credit-sub'); creditSub.textContent = 'PRODUCER';
    var creditName = el('mpfx-credit-name'); creditName.textContent = data.name;
    var creditRule = el('mpfx-credit-rule');
    credit.appendChild(creditSub); credit.appendChild(creditRule); credit.appendChild(creditName);
    content.appendChild(credit);

    scene.appendChild(content);

    var skip = el('mpfx-skip'); skip.textContent = 'クリックでスキップ';
    scene.appendChild(skip);

    // 開幕シャッター＋フラッシュ
    var shutter = el('mpfx-shutter');
    shutter.appendChild(el('mpfx-shutter-half l'));
    shutter.appendChild(el('mpfx-shutter-half r'));
    overlay.appendChild(shutter);
    overlay.appendChild(el('mpfx-flash'));

    var engine = new ParticleEngine(canvas, data.particles, data.rgb);
    engineRef = engine;

    requestAnimationFrame(function () {
      overlay.classList.add('mpfx-active');
      engine.start();
    });

    var finished = false;
    var navTimer = null;

    function finish() {
      if (finished) return;
      finished = true;
      overlay.classList.add('mpfx-leaving');
      overlay.classList.remove('mpfx-active');
      clearTimeout(navTimer);
      if (engineRef) { engineRef.stop(); engineRef = null; }
      setTimeout(function () {
        window.location.href = href;
      }, 620);
    }

    overlay.addEventListener('click', finish);

    var dialogueStart = REDUCE_MOTION ? 250 : 1350;
    setTimeout(function () {
      typeAllLines(dialogue, data.lines, function () {
        credit.classList.add('mpfx-credit-show');
        navTimer = setTimeout(finish, REDUCE_MOTION ? 200 : 1600);
      });
    }, dialogueStart);

    // 最長でも十分な時間で強制的に遷移（保険）
    setTimeout(finish, REDUCE_MOTION ? 900 : 13000);
  }

  window.MainProduceFX = { play: play };
})();