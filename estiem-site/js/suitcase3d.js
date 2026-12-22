/* =====================================================================
   ESTIEM LG Saint Petersburg — Vintage Weathered 3D Suitcase (Three.js)
   Matches reference art:
   - Matte-satin weathered vintage emerald hardshell (procedural scuff,
     micro-scratch & roughness PBR maps) + worn cognac leather corners
     with brass dome rivets + brushed aluminum latches & perimeter seam
   - 10 aged vintage paper travel stickers (planes, mountains, lighthouse,
     compass rose, FOUR SEAS, LED ✈ EU · PULKOVO)
   - Zero bottom buttons — the suitcase shakes periodically while Nerpa
     is inside! Clicking opens the lid, pops out the Nerpa AI assistant
     with a greeting bubble & quick chips, then glides her cleanly to
     the bottom-right corner
   - Deep sage-green quilted interior with live interactive boarding pass,
     passport, sculpted 3D hoodie (hood + drawstrings), retro Polaroid
     camera, real-bearing brass compass, rolled flag, thermos, coaster
     pad, and woven mesh lid pocket with tilted vintage Europe postcard
   - Click open right lid to close suitcase
   ===================================================================== */
(function () {
  "use strict";

  var T = window.ESTIEM_THREE;
  var UI = window.ESTIEM_UI;

  var active = null;

  function bi(ru, en) { return UI ? UI.bi(ru, en) : ru; }
  function esc(s) { return UI ? UI.esc(s) : String(s || ""); }
  function reduced() { return !!(UI && UI.isReduced()); }
  function play() { return window.ESTIEM_PLAY || null; }
  function sfx(name) { var p = play(); if (p && p.Sfx && p.Sfx[name]) p.Sfx[name](); }
  function unlock(id) { var p = play(); if (p && p.unlockStamp) p.unlockStamp(id); }
  function isHatched() {
    var p = play();
    if (p && p.isNerpaHatched) return p.isNerpaHatched();
    try { return sessionStorage.getItem("lg-nerpa-hatched") === "1"; } catch (e) { return false; }
  }

  function bearingDeg(lat1, lng1, lat2, lng2) {
    var r = Math.PI / 180;
    var p1 = lat1 * r, p2 = lat2 * r, dl = (lng2 - lng1) * r;
    var y = Math.sin(dl) * Math.cos(p2);
    var x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    var R = 6371, r = Math.PI / 180;
    var dp = (lat2 - lat1) * r, dl = (lng2 - lng1) * r;
    var a = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function seededRand(seed) {
    var s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = s * 16807 % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  /* ---------- Procedural Vintage Weathered PBR Textures ---------- */
  function makeShadowTex() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    g.addColorStop(0, "rgba(8, 22, 16, 0.42)");
    g.addColorStop(0.55, "rgba(8, 22, 16, 0.16)");
    g.addColorStop(1, "rgba(8, 22, 16, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    var tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  function makeWeatheredShellMaps() {
    var sz = 512;
    var colC = document.createElement("canvas"); colC.width = sz; colC.height = sz;
    var bmpC = document.createElement("canvas"); bmpC.width = sz; bmpC.height = sz;
    var rghC = document.createElement("canvas"); rghC.width = sz; rghC.height = sz;

    var col = colC.getContext("2d");
    var bmp = bmpC.getContext("2d");
    var rgh = rghC.getContext("2d");
    var rnd = seededRand(1990);

    // Base rich vintage emerald coat (matches reference depth under ACES tone mapping)
    var bg = col.createLinearGradient(0, 0, sz, sz);
    bg.addColorStop(0, "#2b7855");
    bg.addColorStop(0.5, "#216144");
    bg.addColorStop(1, "#184832");
    col.fillStyle = bg; col.fillRect(0, 0, sz, sz);

    bmp.fillStyle = "#808080"; bmp.fillRect(0, 0, sz, sz);
    rgh.fillStyle = "#b0b0b0"; rgh.fillRect(0, 0, sz, sz);

    // Soft mottled patina blotches
    for (var i = 0; i < 420; i++) {
      var x = rnd() * sz, y = rnd() * sz, rr = 8 + rnd() * 34;
      var light = rnd() > 0.52;
      col.fillStyle = light ? "rgba(130, 190, 158, 0.055)" : "rgba(14, 48, 33, 0.065)";
      col.beginPath(); col.arc(x, y, rr, 0, Math.PI * 2); col.fill();
      rgh.fillStyle = light ? "rgba(220,220,220,0.08)" : "rgba(120,120,120,0.08)";
      rgh.beginPath(); rgh.arc(x, y, rr, 0, Math.PI * 2); rgh.fill();
    }

    // Fine surface grain & micro-creases
    for (var j = 0; j < 2600; j++) {
      var gx = rnd() * sz, gy = rnd() * sz;
      col.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)";
      col.fillRect(gx, gy, 2, 2);
      bmp.fillStyle = rnd() > 0.5 ? "rgba(165,165,165,0.18)" : "rgba(95,95,95,0.18)";
      bmp.fillRect(gx, gy, 2, 2);
    }

    // Subtle vintage scuffs & travel scratches
    for (var s = 0; s < 140; s++) {
      var sx = rnd() * sz, sy = rnd() * sz;
      var len = 10 + rnd() * 68, ang = rnd() * Math.PI * 2;
      var ex = sx + Math.cos(ang) * len, ey = sy + Math.sin(ang) * len;
      col.strokeStyle = rnd() > 0.35 ? "rgba(182, 212, 194, 0.16)" : "rgba(15, 42, 30, 0.22)";
      col.lineWidth = 0.7 + rnd() * 1.3;
      col.beginPath(); col.moveTo(sx, sy); col.lineTo(ex, ey); col.stroke();
      bmp.strokeStyle = "rgba(40,40,40,0.32)";
      bmp.lineWidth = 1.2;
      bmp.beginPath(); bmp.moveTo(sx, sy); bmp.lineTo(ex, ey); bmp.stroke();
      rgh.strokeStyle = "rgba(230,230,230,0.28)";
      rgh.lineWidth = 1.6;
      rgh.beginPath(); rgh.moveTo(sx, sy); rgh.lineTo(ex, ey); rgh.stroke();
    }

    // Edge chip scuffs near left/right seams (like well-traveled luggage!)
    for (var c = 0; c < 48; c++) {
      var edgeX = rnd() > 0.5 ? rnd() * 26 : sz - rnd() * 26;
      var edgeY = 30 + rnd() * (sz - 60);
      var w = 3 + rnd() * 10, h = 4 + rnd() * 14;
      col.fillStyle = "rgba(195, 200, 192, 0.36)";
      col.beginPath(); col.ellipse(edgeX, edgeY, w * 0.5, h * 0.5, rnd() * 1.5, 0, Math.PI * 2); col.fill();
      bmp.fillStyle = "rgba(35,35,35,0.5)";
      bmp.beginPath(); bmp.ellipse(edgeX, edgeY, w * 0.5, h * 0.5, rnd() * 1.5, 0, Math.PI * 2); bmp.fill();
    }

    var map = new T.CanvasTexture(colC); map.colorSpace = T.SRGBColorSpace;
    var bumpMap = new T.CanvasTexture(bmpC);
    var roughnessMap = new T.CanvasTexture(rghC);
    return { map: map, bumpMap: bumpMap, roughnessMap: roughnessMap };
  }

  function makeLeatherMaps() {
    var sz = 256;
    var colC = document.createElement("canvas"); colC.width = sz; colC.height = sz;
    var bmpC = document.createElement("canvas"); bmpC.width = sz; bmpC.height = sz;
    var col = colC.getContext("2d"), bmp = bmpC.getContext("2d");
    var rnd = seededRand(404);

    col.fillStyle = "#a66a35"; col.fillRect(0, 0, sz, sz);
    bmp.fillStyle = "#808080"; bmp.fillRect(0, 0, sz, sz);

    // Warm worn mottling + pebbled leather grain
    for (var i = 0; i < 650; i++) {
      var x = rnd() * sz, y = rnd() * sz, r = 1.6 + rnd() * 3.8;
      col.fillStyle = rnd() > 0.5 ? "rgba(212, 154, 98, 0.16)" : "rgba(92, 48, 16, 0.22)";
      col.beginPath(); col.arc(x, y, r, 0, Math.PI * 2); col.fill();
      bmp.fillStyle = rnd() > 0.5 ? "rgba(190,190,190,0.22)" : "rgba(70,70,70,0.24)";
      bmp.beginPath(); bmp.arc(x, y, r * 0.7, 0, Math.PI * 2); bmp.fill();
    }
    var g = col.createRadialGradient(sz / 2, sz / 2, sz * 0.25, sz / 2, sz / 2, sz * 0.72);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(72, 36, 12, 0.26)");
    col.fillStyle = g; col.fillRect(0, 0, sz, sz);

    var map = new T.CanvasTexture(colC); map.colorSpace = T.SRGBColorSpace;
    var bumpMap = new T.CanvasTexture(bmpC);
    return { map: map, bumpMap: bumpMap };
  }

  function makeQuiltTex() {
    var sz = 512;
    var c = document.createElement("canvas"); c.width = sz; c.height = sz;
    var ctx = c.getContext("2d");
    // Deep sage-green quilted fabric
    ctx.fillStyle = "#6e8e79"; ctx.fillRect(0, 0, sz, sz);

    var step = 52;
    ctx.strokeStyle = "rgba(38, 60, 47, 0.36)";
    ctx.lineWidth = 2.4;
    for (var i = -sz; i < sz * 2; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + sz, sz); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, sz); ctx.lineTo(i + sz, 0); ctx.stroke();
    }
    // Highlight parallel stitches
    ctx.strokeStyle = "rgba(210, 232, 214, 0.16)";
    ctx.lineWidth = 1.2;
    for (var j = -sz; j < sz * 2; j += step) {
      ctx.beginPath(); ctx.moveTo(j + 2, 0); ctx.lineTo(j + sz + 2, sz); ctx.stroke();
    }
    // Ambient occlusion vignette near inner cavity edges
    var g = ctx.createRadialGradient(sz / 2, sz / 2, sz * 0.22, sz / 2, sz / 2, sz * 0.68);
    g.addColorStop(0, "rgba(255,255,255,0.03)");
    g.addColorStop(0.75, "rgba(18, 36, 26, 0.22)");
    g.addColorStop(1, "rgba(10, 24, 16, 0.56)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, sz, sz);

    var tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  function makeMeshPocketTex() {
    var W = 512, H = 640;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    var rnd = seededRand(777);

    // Forest green woven base liner
    ctx.fillStyle = "#203d2e";
    ctx.fillRect(0, 0, W, H);

    // Subtle fabric grain
    for (var n = 0; n < 2400; n++) {
      ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.06)";
      ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
    }

    // Outer stitched tan dashed border
    roundRect(ctx, 26, 26, W - 52, H - 52, 28);
    ctx.strokeStyle = "rgba(196, 168, 108, 0.62)";
    ctx.lineWidth = 3.5;
    ctx.setLineDash([11, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Mesh diamond grid inside pocket
    ctx.save();
    roundRect(ctx, 44, 48, W - 88, 340, 20);
    ctx.clip();
    ctx.fillStyle = "#172d22";
    ctx.fillRect(44, 48, W - 88, 340);
    ctx.strokeStyle = "rgba(116, 152, 128, 0.24)";
    ctx.lineWidth = 1.6;
    for (var d = -400; d < 900; d += 12) {
      ctx.beginPath(); ctx.moveTo(d, 48); ctx.lineTo(d + 360, 408); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(d, 408); ctx.lineTo(d + 360, 48); ctx.stroke();
    }
    ctx.restore();
    roundRect(ctx, 44, 48, W - 88, 340, 20);
    ctx.strokeStyle = "#355a46";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Horizontal brass zipper + pull tab
    ctx.fillStyle = "#12231a";
    ctx.fillRect(44, 146, W - 88, 16);
    ctx.strokeStyle = "#d5b262";
    ctx.lineWidth = 5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(52, 154); ctx.lineTo(W - 52, 154); ctx.stroke();
    ctx.setLineDash([]);
    // Zipper slider + leather pull
    roundRect(ctx, 186, 142, 34, 24, 5);
    ctx.fillStyle = "#c9a553"; ctx.fill();
    ctx.strokeStyle = "#5c4314"; ctx.lineWidth = 2; ctx.stroke();

    // Tilted vintage postcard peeking out / clipped onto mesh (matches reference!)
    ctx.save();
    ctx.translate(274, 266);
    ctx.rotate(0.11);
    ctx.shadowColor = "rgba(0,0,0,0.48)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    roundRect(ctx, -138, -94, 276, 188, 10);
    ctx.fillStyle = "#efe2c6";
    ctx.fill();
    ctx.shadowColor = "transparent";
    // Aged paper speckle
    for (var p = 0; p < 180; p++) {
      ctx.fillStyle = "rgba(130, 96, 54, 0.08)";
      ctx.fillRect(-132 + rnd() * 264, -88 + rnd() * 176, 3, 2);
    }
    roundRect(ctx, -128, -84, 256, 168, 6);
    ctx.strokeStyle = "rgba(104, 78, 44, 0.28)";
    ctx.lineWidth = 2; ctx.stroke();
    // Clip tab at top
    ctx.fillStyle = "#b8a88a";
    ctx.fillRect(-16, -102, 32, 22);

    ctx.fillStyle = "#26513c";
    ctx.font = "700 22px Georgia, serif";
    ctx.fillText("GREETINGS FROM", -104, -34);
    ctx.fillStyle = "#b85031";
    ctx.font = "800 42px sans-serif";
    ctx.fillText("EUROPE ✈", -106, 16);
    ctx.fillStyle = "#2b4d3c";
    ctx.font = "700 17px monospace";
    ctx.fillText("ESTIEM · LG SPB", -104, 58);
    ctx.restore();

    // Bottom stitched Packing List patch
    roundRect(ctx, 44, 424, W - 88, 168, 20);
    ctx.fillStyle = "#183024";
    ctx.fill();
    ctx.strokeStyle = "rgba(198, 174, 118, 0.52)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#d9c892";
    ctx.font = "800 22px monospace";
    ctx.fillText("ESTIEM LG SPB · PACKING LIST", 66, 466);
    ctx.fillStyle = "#e2ece3";
    ctx.font = "600 20px sans-serif";
    ctx.fillText("☑ Загранпаспорт + виза", 68, 504);
    ctx.fillText("☑ Посадочный LED ✈ EU", 68, 536);
    ctx.fillText("☑ Худи, флаг и нерпа-талисман", 68, 568);

    var tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  /* ---------- Crisp Full-Color European Local Group Logos ---------- */
  function makeCrispLgLogoTex(key, src, fallbackLabel) {
    var sz = 256, cx = 128, cy = 128, r = 116;
    var c = document.createElement("canvas"); c.width = sz; c.height = sz;
    var ctx = c.getContext("2d");

    function drawLogo(img) {
      ctx.clearRect(0, 0, sz, sz);
      // Clean white die-cut ring with crisp hairline outline
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff"; ctx.fill();

      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r - 9, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, sz, sz);
      if (img) {
        var box = (r - 9) * 2;
        var scale = Math.max(box / img.width, box / img.height);
        var dw = img.width * scale, dh = img.height * scale;
        ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
      } else {
        ctx.fillStyle = "#184b36"; ctx.font = "800 32px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(fallbackLabel || "LG", cx, cy);
      }
      ctx.restore();

      ctx.beginPath(); ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 8; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(16, 41, 31, 0.24)"; ctx.lineWidth = 2.5; ctx.stroke();
    }

    drawLogo(null);
    var tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    var im = new Image();
    var inlineSrc = (window.ESTIEM_SUITCASE_LOGOS && window.ESTIEM_SUITCASE_LOGOS[key]) || src;
    im.onload = function () { drawLogo(im); tex.needsUpdate = true; };
    im.src = inlineSrc;
    if (im.complete && im.naturalWidth > 0) { drawLogo(im); tex.needsUpdate = true; }
    return tex;
  }

  // 15 crisp full-color European Local Group logos from clubAvatars (matching Screenshot 2)
  var LG_STICKERS = [
    { key: "spb",    src: "img/stickers/0.webp",                   label: "SPb", x: 18, y: 17, rot: -7,  s: 0.44 },
    { key: "aachen", src: "img/stickers/ig-aachen.webp",           label: "AAH", x: 49, y: 15, rot: 4,   s: 0.41 },
    { key: "ist",    src: "img/stickers/1.webp",                   label: "IST", x: 80, y: 18, rot: 8,   s: 0.43 },
    { key: "bcn",    src: "img/stickers/ig-barcelona.webp",        label: "BCN", x: 24, y: 34, rot: 6,   s: 0.42 },
    { key: "beg",    src: "img/stickers/4.webp",                   label: "BEG", x: 54, y: 33, rot: -5,  s: 0.42 },
    { key: "bru",    src: "img/stickers/ig-brussels.webp",         label: "BRU", x: 81, y: 35, rot: -6,  s: 0.41 },
    { key: "ank",    src: "img/stickers/ig-ankarametu.webp",       label: "ANK", x: 19, y: 51, rot: -8,  s: 0.42 },
    { key: "zag",    src: "img/stickers/ig-zagreb.webp",           label: "ZAG", x: 48, y: 50, rot: 3,   s: 0.43 },
    { key: "dar",    src: "img/stickers/ig-darmstadt.webp",        label: "DAR", x: 78, y: 52, rot: 7,   s: 0.42 },
    { key: "kai",    src: "img/stickers/ig-kaiserslautern.webp",   label: "KAI", x: 22, y: 68, rot: 5,   s: 0.41 },
    { key: "lla",    src: "img/stickers/ig-lulea.webp",            label: "LLA", x: 51, y: 67, rot: -4,  s: 0.42 },
    { key: "muc",    src: "img/stickers/ig-munich.webp",           label: "MUC", x: 80, y: 68, rot: -7,  s: 0.42 },
    { key: "nis",    src: "img/stickers/ig-nis.webp",              label: "NIS", x: 21, y: 84, rot: -6,  s: 0.41 },
    { key: "svq",    src: "img/stickers/ig-seville.webp",          label: "SVQ", x: 51, y: 84, rot: 5,   s: 0.42 },
    { key: "skp",    src: "img/stickers/ig-skopje.webp",           label: "SKP", x: 80, y: 84, rot: 6,   s: 0.41 }
  ];

  /* ---------- Interior Graphic Textures ---------- */
  function drawBoardingPass(canvas, ev) {
    var ctx = canvas.getContext("2d");
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    var S = UI ? UI.getSite() : null;
    var city = ev && S && ev.city ? S.cities[ev.city] : null;
    var iata = (city && city.iata) || "EU";
    var cityName = city ? UI.L(city.name) : bi("Европа", "Europe");
    var title = ev ? UI.L(ev.title) : bi("Скоро новые вылеты!", "More departures soon!");
    var dates = ev ? UI.evDatesText(ev) : "2026";
    var est = ev && UI.estimate ? UI.estimate(ev) : null;
    var priceTxt = est ? "≈ " + UI.rub(est.total) : bi("Цена уточняется", "Est. soon");
    var openNow = ev && UI.stillOpen ? UI.stillOpen(ev) : false;

    // Warm paper body
    roundRect(ctx, 8, 8, W - 16, H - 16, 26);
    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#f8f3e6");
    bg.addColorStop(1, "#ebe1ca");
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = "#194331"; ctx.lineWidth = 6; ctx.stroke();

    // Right dark-emerald stub + top strip
    ctx.save();
    roundRect(ctx, 8, 8, W - 16, H - 16, 26); ctx.clip();
    ctx.fillStyle = "#1b4432"; ctx.fillRect(W - 262, 0, 262, H);
    ctx.fillStyle = "#266146"; ctx.fillRect(0, 0, W - 262, 74);
    ctx.restore();

    // Tear notches & dashed perforation
    ctx.fillStyle = "#214b38";
    ctx.beginPath(); ctx.arc(W - 262, 10, 18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W - 262, H - 10, 18, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = "rgba(25, 67, 49, 0.45)";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(W - 262, 34); ctx.lineTo(W - 262, H - 34); ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#d9f09f"; ctx.font = "800 24px monospace";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText("ESTIEM BOARDING PASS", 40, 40);
    ctx.fillStyle = "#edf5ef"; ctx.font = "700 20px monospace"; ctx.textAlign = "right";
    ctx.fillText(openNow ? "● OPEN" : "LED ✈ " + iata, W - 290, 40);

    // Big bold route
    ctx.fillStyle = "#153224"; ctx.font = "800 94px monospace";
    ctx.textAlign = "left"; ctx.fillText("LED", 40, 158);
    ctx.textAlign = "right"; ctx.fillText(iata, W - 292, 158);

    ctx.strokeStyle = "rgba(21, 50, 36, 0.35)"; ctx.lineWidth = 5; ctx.setLineDash([10, 9]);
    ctx.beginPath(); ctx.moveTo(246, 154); ctx.lineTo(W - 498, 154); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#1e5940"; ctx.font = "700 50px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("✈", 386, 156);

    ctx.fillStyle = "#1e5940"; ctx.font = "800 32px sans-serif"; ctx.textAlign = "left";
    ctx.fillText(cityName.toUpperCase(), 42, 232);
    ctx.fillStyle = "#183327"; ctx.font = "700 27px sans-serif";
    ctx.fillText(title.length > 35 ? title.slice(0, 34) + "…" : title, 42, 274);

    // Date & Sage Price Pill
    roundRect(ctx, 40, 316, 356, 56, 14);
    ctx.fillStyle = "#e1d8c2"; ctx.fill();
    ctx.fillStyle = "#193a2b"; ctx.font = "700 23px monospace";
    ctx.fillText(dates.slice(0, 22), 58, 346);

    roundRect(ctx, 412, 316, 314, 56, 14);
    ctx.fillStyle = "#cbd89d"; ctx.fill();
    ctx.strokeStyle = "#224634"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#162d21"; ctx.font = "800 24px monospace"; ctx.textAlign = "center";
    ctx.fillText(priceTxt, 569, 346);

    ctx.fillStyle = "#2a543f"; ctx.font = "700 20px monospace"; ctx.textAlign = "left";
    ctx.fillText(bi("▸ НАЖМИ, ЧТОБЫ ОТКРЫТЬ БИЛЕТ И МАРШРУТ", "▸ CLICK TO OPEN TICKET & ROUTE"), 42, 410);

    // Stub
    ctx.fillStyle = "#bdd6c3"; ctx.font = "700 18px monospace"; ctx.textAlign = "center";
    ctx.fillText("ESTIEM PASS", W - 131, 46);
    ctx.fillStyle = "#d9f09f"; ctx.font = "800 44px monospace";
    ctx.fillText(iata, W - 131, 106);
    ctx.fillStyle = "#f2f5f0"; ctx.font = "700 22px sans-serif";
    ctx.fillText(cityName.slice(0, 14), W - 131, 152);
    ctx.fillStyle = "#d4e3d7"; ctx.font = "600 19px monospace";
    ctx.fillText("GATE LED-01", W - 131, 196);
    ctx.fillText(ev && ev.portalId ? "ES" + (ev.portalId % 900 + 100) : "ES199", W - 131, 226);

    roundRect(ctx, W - 232, 264, 202, 134, 14);
    ctx.fillStyle = "#f6f2e8"; ctx.fill();
    var bx = W - 216, seed = (ev && ev.portalId ? ev.portalId : 2026) * 31;
    ctx.fillStyle = "#14261d";
    for (var i = 0; i < 29; i++) {
      var bw = ((seed + i * 17) % 3) * 2 + 2;
      if (bx + bw > W - 44) break;
      ctx.fillRect(bx, 280, bw, 88);
      bx += bw + (((seed + i * 13) % 2) * 2 + 2);
    }
    ctx.font = "700 15px monospace";
    ctx.fillText("59N · 30E · SPB", W - 131, 384);
  }

  function makePassportTex() {
    var c = document.createElement("canvas"); c.width = 320; c.height = 420;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 320, 420);
    g.addColorStop(0, "#7f243a"); g.addColorStop(1, "#4e1121");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 420);
    roundRect(ctx, 18, 18, 284, 384, 14);
    ctx.strokeStyle = "#ebd08a"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#f0d791"; ctx.textAlign = "center";
    ctx.font = "700 21px monospace"; ctx.fillText("ESTIEM UNION", 160, 74);
    ctx.font = "800 32px Georgia, serif"; ctx.fillText("PASSPORT", 160, 118);
    ctx.strokeStyle = "#f0d791"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(160, 224, 58, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(160, 224, 28, 58, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(102, 224); ctx.lineTo(218, 224); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(112, 194); ctx.lineTo(208, 194); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(112, 254); ctx.lineTo(208, 254); ctx.stroke();
    ctx.font = "700 22px monospace"; ctx.fillText("VISA GUIDE", 160, 336);
    ctx.font = "700 17px monospace"; ctx.fillStyle = "#d9ba6a"; ctx.fillText("LG SAINT PETERSBURG", 160, 368);
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; return tex;
  }

  function makeMerchTex() {
    var c = document.createElement("canvas"); c.width = 360; c.height = 320;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#266c50"; ctx.fillRect(0, 0, 360, 320);
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    for (var y = 0; y < 320; y += 5) ctx.fillRect(0, y, 360, 2);
    ctx.fillStyle = "#f2efe6"; ctx.textAlign = "center";
    ctx.font = "800 38px sans-serif"; ctx.fillText("ESTIEM", 180, 212);
    ctx.fillStyle = "#d6e6da"; ctx.font = "700 18px monospace";
    ctx.fillText("SPb · EST. 1990", 180, 248);
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; return tex;
  }

  function makeCompassFaceTex() {
    var c = document.createElement("canvas"); c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#efe4cb";
    ctx.beginPath(); ctx.arc(128, 128, 126, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#453a28"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.stroke();
    for (var i = 0; i < 36; i++) {
      var a = i * Math.PI / 18;
      var len = i % 9 === 0 ? 18 : i % 3 === 0 ? 12 : 7;
      ctx.strokeStyle = i === 0 ? "#b83b2a" : "#3a352a";
      ctx.lineWidth = i % 9 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(128 + Math.sin(a) * (112 - len), 128 - Math.cos(a) * (112 - len));
      ctx.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112);
      ctx.stroke();
    }
    ctx.font = "800 26px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#b83b2a"; ctx.fillText("N", 128, 52);
    ctx.fillStyle = "#2b2922"; ctx.fillText("S", 128, 206);
    ctx.fillText("E", 206, 128); ctx.fillText("W", 50, 128);
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; return tex;
  }

  function makeNerpaTokenTex() {
    var sz = 256, cx = 128, cy = 128, r = 118;
    var c = document.createElement("canvas"); c.width = sz; c.height = sz;
    var ctx = c.getContext("2d");

    function paint(img) {
      ctx.clearRect(0, 0, sz, sz);
      // Deep emerald enamel ring + cream center
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#144834"; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, r - 18, 0, Math.PI * 2);
      ctx.fillStyle = "#f2eee2"; ctx.fill();

      if (img) {
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, r - 22, 0, Math.PI * 2); ctx.clip();
        var box = (r - 28) * 2;
        var s = Math.min(box / img.width, box / img.height);
        var dw = img.width * s, dh = img.height * s;
        ctx.drawImage(img, cx - dw / 2, cy - dh / 2 - 12, dw, dh);
        ctx.restore();
      } else {
        ctx.fillStyle = "#144834"; ctx.font = "800 32px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("AI", cx, cy - 8);
      }

      // Bottom emerald AI CHAT pill banner
      roundRect(ctx, 56, 174, 144, 42, 21);
      ctx.fillStyle = "#144834"; ctx.fill();
      ctx.strokeStyle = "#d9f09f"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#d9f09f"; ctx.font = "800 21px monospace";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("AI CHAT", cx, 196);
    }

    paint(null);
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    var im = new Image();
    var sealSrc = (window.ESTIEM_SUITCASE_LOGOS && window.ESTIEM_SUITCASE_LOGOS.seal) || "img/brand/seal.png";
    im.onload = function () { paint(im); tex.needsUpdate = true; };
    im.src = sealSrc;
    if (im.complete && im.naturalWidth > 0) { paint(im); tex.needsUpdate = true; }
    return tex;
  }

  function makeFlagTex() {
    var c = document.createElement("canvas"); c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#1f6145"; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#a58355"; ctx.fillRect(0, 96, 256, 62);
    ctx.fillStyle = "#d9c296"; ctx.fillRect(0, 88, 256, 8); ctx.fillRect(0, 158, 256, 8);
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; return tex;
  }

  function makeScrollTex() {
    var c = document.createElement("canvas"); c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#628675"; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#d4e0d2"; ctx.fillRect(0, 82, 256, 74);
    ctx.fillStyle = "#2b4f3e"; ctx.fillRect(0, 74, 256, 10); ctx.fillRect(0, 156, 256, 10);
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; return tex;
  }

  function getTrips() {
    return (window.ESTIEM_UI && window.ESTIEM_UI.getUpcomingTrips ? window.ESTIEM_UI.getUpcomingTrips() : []).slice(0, 6);
  }

  /* ---------- Boarding Pass Quick-View Popover ---------- */
  function renderTicketPopover(state) {
    var pop = state.ticketPop;
    if (!pop) return;
    var trips = getTrips();
    if (!trips.length) { pop.hidden = true; return; }
    state.ticketIdx = state.ticketIdx % trips.length;
    var ev = trips[state.ticketIdx];
    var S = UI.getSite();
    var city = ev.city ? S.cities[ev.city] : null;
    var est = UI.estimate ? UI.estimate(ev) : null;
    var hasVisa = !!(city && S.visa && S.visa.countries[city.country.en]);
    var openNow = UI.stillOpen ? UI.stillOpen(ev) : false;

    pop.innerHTML =
      '<div class="tp-head">' +
        '<span class="tp-tag">' + (openNow ? '● ' + esc(bi("ПРИЁМ ОТКРЫТ", "OPEN NOW")) : '✈ ' + esc(bi("БЛИЖАЙШИЙ ВЫЛЕТ", "NEXT DEPARTURE"))) + '</span>' +
        '<button type="button" class="tp-x" data-tp="close" aria-label="' + esc(bi("Закрыть билет", "Close ticket")) + '">×</button>' +
      '</div>' +
      '<div class="tp-route">' +
        '<b>LED</b><span class="tp-line"><i></i><em>✈</em><i></i></span><b>' + esc((city && city.iata) || "EU") + '</b>' +
      '</div>' +
      '<div class="tp-main">' +
        '<strong>' + (city ? UI.flag(city.flag) + ' ' : '') + esc(city ? UI.L(city.name) : "") + ' — ' + esc(UI.L(ev.title)) + '</strong>' +
        '<small>' + esc(UI.evDatesText(ev)) + (est ? ' · <b>≈ ' + esc(UI.rub(est.total)) + '</b>' : '') + '</small>' +
      '</div>' +
      '<div class="tp-actions">' +
        '<button type="button" class="tp-btn pri" data-calc="' + esc(ev.id) + '" data-tp-action="calc">✈ ' + esc(bi("Маршрут", "Route")) + '</button>' +
        '<button type="button" class="tp-btn" data-info="' + esc(ev.id) + '" data-tp-action="info">📋 ' + esc(bi("Детали", "Details")) + '</button>' +
        '<button type="button" class="tp-btn" data-visa="' + esc(ev.id) + '" data-tp-action="visa">🛂 ' + esc(hasVisa ? bi("Виза", "Visa") : bi("Гид", "Guide")) + '</button>' +
      '</div>' +
      (trips.length > 1
        ? '<div class="tp-nav">' +
            '<button type="button" data-tp="prev" aria-label="' + esc(bi("Предыдущее событие", "Previous event")) + '">◀</button>' +
            '<span>' + (state.ticketIdx + 1) + ' / ' + trips.length + '</span>' +
            '<button type="button" data-tp="next" aria-label="' + esc(bi("Следующее событие", "Next event")) + '">▶</button>' +
          '</div>'
        : '');
  }

  /* ---------- Nerpa Pop-Out & Glide-to-Corner Animation ---------- */
  function showHatchOverlay(state) {
    var hatch = state.hatchEl;
    if (!hatch || state.hatchActive) return;
    state.hatchActive = true;
    hatch.hidden = false;
    hatch.innerHTML =
      '<div class="sc3d-hatch-inner">' +
        '<button type="button" class="sc3d-hatch-seal" data-hatch="dock" aria-label="' + esc(bi("Открыть ИИ-ассистента Нерпу", "Open Nerpa AI assistant")) + '">' +
          '<img src="img/brand/seal.png" alt="ESTIEM Nerpa" draggable="false">' +
        '</button>' +
        '<div class="sc3d-hatch-bubble">' +
          '<button type="button" class="sc3d-hb-x" data-hatch="dock" aria-label="' + esc(bi("Свернуть в угол", "Move to corner")) + '">×</button>' +
          '<p>' + esc(bi("Привет! Я твой ассистент ESTIEM! Чем могу помочь? ✨", "Hi! I’m your ESTIEM AI assistant! How can I help? ✨")) + '</p>' +
          '<div class="sc3d-hatch-chips">' +
            '<button type="button" data-hatch-q="' + esc(bi("Куда поехать?", "Where can I travel?")) + '">' + esc(bi("Куда поехать?", "Where to go?")) + '</button>' +
            '<button type="button" data-hatch-q="' + esc(bi("О проектах ESTIEM", "About ESTIEM projects")) + '">' + esc(bi("О проектах", "Projects")) + '</button>' +
            '<button type="button" data-hatch-q="' + esc(bi("Как организовать поездку?", "How to organise a trip?")) + '">' + esc(bi("Задать вопрос", "Ask a question")) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    sfx("pop");
    var p = play();
    var sealBtn = hatch.querySelector(".sc3d-hatch-seal");
    if (p && p.burstSparkles && sealBtn) p.burstSparkles(sealBtn);

    clearTimeout(state.hatchTimer);
    state.hatchTimer = setTimeout(function () {
      dockNerpaToCorner(state, "");
    }, 7000);
  }

  function dockNerpaToCorner(state, initialPrompt) {
    if (!state || state.docking) return;
    state.docking = true;
    clearTimeout(state.hatchTimer);
    var hatch = state.hatchEl;
    var sealImg = hatch && hatch.querySelector(".sc3d-hatch-seal img");

    var finish = function () {
      if (hatch) { hatch.hidden = true; hatch.innerHTML = ""; }
      state.hatchActive = false;
      state.docking = false;
      var p = play();
      if (p && p.onNerpaHatched) p.onNerpaHatched(initialPrompt || "");
    };

    if (!sealImg || reduced()) {
      finish();
      return;
    }

    var from = sealImg.getBoundingClientRect();
    var mobile = window.innerWidth <= 820;
    var targetW = mobile ? 66 : 82;
    var targetRight = mobile ? 14 : 22;
    var targetBottom = mobile ? 86 : 22;
    var toX = window.innerWidth - targetRight - targetW / 2;
    var toY = window.innerHeight - targetBottom - targetW / 2;
    var fromX = from.left + from.width / 2;
    var fromY = from.top + from.height / 2;

    if (hatch) { hatch.hidden = true; hatch.innerHTML = ""; }

    var fly = document.createElement("img");
    fly.src = "img/brand/seal.png";
    fly.alt = "";
    fly.className = "sc3d-fly-nerpa";
    fly.style.left = fromX + "px";
    fly.style.top = fromY + "px";
    fly.style.width = Math.max(96, from.width) + "px";
    document.body.appendChild(fly);

    var t0 = performance.now(), dur = 680;
    var startScale = 1, endScale = targetW / Math.max(96, from.width);
    (function step(now) {
      var u = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - u, 3);
      var cx = (fromX + toX) * 0.5 + 48;
      var cy = Math.min(fromY, toY) - 90;
      var x = (1 - e) * (1 - e) * fromX + 2 * (1 - e) * e * cx + e * e * toX;
      var y = (1 - e) * (1 - e) * fromY + 2 * (1 - e) * e * cy + e * e * toY;
      var sc = startScale + (endScale - startScale) * e;
      var rot = Math.sin(u * Math.PI) * 14;
      fly.style.transform = "translate(-50%, -50%) translate(" + (x - fromX).toFixed(1) + "px, " + (y - fromY).toFixed(1) + "px) scale(" + sc.toFixed(3) + ") rotate(" + rot.toFixed(1) + "deg)";
      if (u < 1) requestAnimationFrame(step);
      else { fly.remove(); finish(); }
    })(t0);
  }

  /* ---------- Unmount & Dispose GPU Resources ---------- */
  function unmount() {
    if (!active) return;
    var a = active;
    active = null;
    clearTimeout(a.hatchTimer);
    if (a.raf) cancelAnimationFrame(a.raf);
    if (a.io) a.io.disconnect();
    if (a.ro) a.ro.disconnect();
    if (a.cleanup) a.cleanup.forEach(function (fn) { try { fn(); } catch (e) {} });
    if (a.scene) {
      a.scene.traverse(function (obj) {
        if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
        if (obj.material) {
          var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach(function (m) {
            ["map", "roughnessMap", "metalnessMap", "normalMap", "bumpMap"].forEach(function (k) {
              if (m[k] && m[k].dispose) m[k].dispose();
            });
            if (m.dispose) m.dispose();
          });
        }
      });
    }
    if (a.pmrem) a.pmrem.dispose();
    if (a.envRT && a.envRT.dispose) a.envRT.dispose();
    if (a.renderer) { a.renderer.dispose(); a.renderer = null; }
  }

  /* ---------- Mount Three.js Scene ---------- */
  function mount() {
    unmount();
    var stage = document.getElementById("hero-suitcase");
    var viewport = document.getElementById("sc3d-viewport");
    var canvas = document.getElementById("sc3d-canvas");
    var fallback = document.getElementById("sc3d-fallback");
    if (!stage || !viewport || !canvas) return;

    if (!T) {
      if (fallback) fallback.hidden = false;
      canvas.style.display = "none";
      return;
    }

    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch (e) {
      if (fallback) fallback.hidden = false;
      canvas.style.display = "none";
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(34, 1, 0.1, 60);
    camera.position.set(0, 0.08, 6.75);

    var pmrem = new T.PMREMGenerator(renderer);
    var envScene = new T.RoomEnvironment();
    var envRT = pmrem.fromScene(envScene, 0.05);
    scene.environment = envRT.texture;
    if (envScene.dispose) envScene.dispose();

    var hemi = new T.HemisphereLight(0xf6fbf7, 0x3b4d42, 0.92);
    scene.add(hemi);
    var keyLight = new T.DirectionalLight(0xfff6e8, 1.55);
    keyLight.position.set(4.2, 6.0, 6.2);
    scene.add(keyLight);
    var rimLight = new T.DirectionalLight(0x9bd7b6, 0.72);
    rimLight.position.set(-4.8, 2.2, -3.5);
    scene.add(rimLight);
    var interiorLight = new T.PointLight(0xfff2d2, 0.0, 5.0, 1.6);
    interiorLight.position.set(0, 0.35, 0.9);
    scene.add(interiorLight);
    var flashLight = new T.PointLight(0xffffff, 0, 8.0, 1.2);
    flashLight.position.set(-0.5, -0.7, 1.0);
    scene.add(flashLight);

    var trips = UI && UI.getUpcomingTrips ? UI.getUpcomingTrips().slice(0, 6) : [];
    var state = {
      renderer: renderer, scene: scene, camera: camera, pmrem: pmrem, envRT: envRT,
      trips: trips, ticketIdx: 0, isOpen: false, ticketPopOpen: false,
      dragging: false, hoveredId: null,
      hatchActive: false, docking: false, hatchTimer: 0,
      shakeBurst: 0, nextShakeAt: performance.now() + 1800,
      ticketFlip: 0, cameraFlash: 0, compassSpin: 0,
      visible: true, raf: 0, cleanup: [],
      ticketPop: document.getElementById("sc3d-ticket-pop"),
      tooltip: document.getElementById("sc3d-tooltip"),
      hint: document.getElementById("sc3d-hint"),
      hatchEl: document.getElementById("sc3d-hatch")
    };
    active = state;

    // Update hint if Nerpa already hatched in this session
    if (isHatched() && state.hint) {
      state.hint.textContent = bi("Кликни, чтобы открыть чемодан", "Click to open suitcase");
    }

    // Weathered PBR materials
    var shellMaps = makeWeatheredShellMaps();
    var leatherMaps = makeLeatherMaps();
    var shellMat = new T.MeshPhysicalMaterial({
      color: 0xd8d8d8, map: shellMaps.map, bumpMap: shellMaps.bumpMap, bumpScale: 0.016,
      roughnessMap: shellMaps.roughnessMap, roughness: 0.74, metalness: 0.05,
      clearcoat: 0.12, clearcoatRoughness: 0.58, envMapIntensity: 0.34
    });
    var ribMat = new T.MeshPhysicalMaterial({
      color: 0x205d41, bumpMap: shellMaps.bumpMap, bumpScale: 0.012,
      roughness: 0.68, metalness: 0.07, clearcoat: 0.16, envMapIntensity: 0.38
    });
    var leatherMat = new T.MeshStandardMaterial({
      color: 0xd8d8d8, map: leatherMaps.map, bumpMap: leatherMaps.bumpMap, bumpScale: 0.012,
      roughness: 0.86, metalness: 0.02, envMapIntensity: 0.28
    });
    var metalMat = new T.MeshStandardMaterial({ color: 0xbdc4be, roughness: 0.42, metalness: 0.78, envMapIntensity: 0.85 });
    var brassMat = new T.MeshStandardMaterial({ color: 0xc9a34e, roughness: 0.36, metalness: 0.84, envMapIntensity: 0.9 });
    var darkMat = new T.MeshStandardMaterial({ color: 0x2a2f2c, roughness: 0.76, metalness: 0.12 });

    // Soft contact shadow plane
    var shadowPlane = new T.Mesh(
      new T.PlaneGeometry(3.8, 3.8),
      new T.MeshBasicMaterial({ map: makeShadowTex(), transparent: true, opacity: 0.65, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.66, 0);
    scene.add(shadowPlane);

    var root = new T.Group();
    scene.add(root);

    var W = 2.16, H = 2.66, backD = 0.52;
    var backGroup = new T.Group();
    root.add(backGroup);

    // Back shell outer panel
    var backPanel = new T.Mesh(new T.RoundedBoxGeometry(W, H, 0.10, 4, 0.08), shellMat);
    backPanel.position.set(0, 0, -0.42);
    backGroup.add(backPanel);

    // Recessed cavity walls
    var leftWall = new T.Mesh(new T.RoundedBoxGeometry(0.11, H - 0.02, backD, 3, 0.03), shellMat);
    leftWall.position.set(-W / 2 + 0.055, 0, -0.18);
    var rightWall = leftWall.clone(); rightWall.position.x = W / 2 - 0.055;
    var topWall = new T.Mesh(new T.RoundedBoxGeometry(W - 0.02, 0.11, backD, 3, 0.03), shellMat);
    topWall.position.set(0, H / 2 - 0.055, -0.18);
    var botWall = topWall.clone(); botWall.position.y = -H / 2 + 0.055;
    backGroup.add(leftWall, rightWall, topWall, botWall);

    // Brushed aluminum seam band framing suitcase opening
    var seamTop = new T.Mesh(new T.BoxGeometry(W + 0.01, 0.04, 0.06), metalMat);
    seamTop.position.set(0, H / 2 - 0.01, 0.06);
    var seamBot = seamTop.clone(); seamBot.position.y = -H / 2 + 0.01;
    var seamL = new T.Mesh(new T.BoxGeometry(0.04, H + 0.01, 0.06), metalMat);
    seamL.position.set(-W / 2 + 0.01, 0, 0.06);
    var seamR = seamL.clone(); seamR.position.x = W / 2 - 0.01;
    backGroup.add(seamTop, seamBot, seamL, seamR);

    // Sage-green quilted interior lining
    var liner = new T.Mesh(
      new T.PlaneGeometry(W - 0.21, H - 0.21),
      new T.MeshStandardMaterial({ map: makeQuiltTex(), roughness: 0.96, metalness: 0.0, envMapIntensity: 0.14 })
    );
    liner.position.set(0, 0, -0.365);
    backGroup.add(liner);

    // Corner leather straps tucked behind items
    var strapMat = new T.MeshStandardMaterial({ color: 0x2a4f3b, roughness: 0.85 });
    var stGeo = new T.BoxGeometry(0.75, 0.045, 0.012);
    var st1 = new T.Mesh(stGeo, strapMat); st1.position.set(-0.62, -1.04, -0.34); st1.rotation.z = -0.68;
    var st2 = new T.Mesh(stGeo, strapMat); st2.position.set(0.62, -1.04, -0.34); st2.rotation.z = 0.68;
    backGroup.add(st1, st2);

    // Side leather handle + brackets
    var sideGrip = new T.Mesh(new T.CapsuleGeometry(0.048, 0.56, 6, 10), leatherMat);
    sideGrip.position.set(-W / 2 - 0.09, 0, -0.10);
    backGroup.add(sideGrip);
    [-0.31, 0.31].forEach(function (sy) {
      var cap = new T.Mesh(new T.BoxGeometry(0.11, 0.085, 0.10), metalMat);
      cap.position.set(-W / 2 - 0.03, sy, -0.10);
      backGroup.add(cap);
    });

    // Two detailed metallic TSA latches on left wall
    [-0.66, 0.66].forEach(function (ly) {
      var latch = new T.Mesh(new T.RoundedBoxGeometry(0.10, 0.34, 0.18, 3, 0.02), metalMat);
      latch.position.set(-W / 2 - 0.035, ly, 0.04);
      var slot = new T.Mesh(new T.BoxGeometry(0.035, 0.14, 0.06), darkMat);
      slot.position.set(-0.042, 0, 0.01);
      latch.add(slot);
      backGroup.add(latch);
    });

    // Top stitched leather carry handle
    var topGrip = new T.Mesh(new T.CapsuleGeometry(0.048, 0.54, 6, 10), leatherMat);
    topGrip.rotation.z = Math.PI / 2;
    topGrip.position.set(0, H / 2 + 0.095, -0.10);
    backGroup.add(topGrip);
    [-0.30, 0.30].forEach(function (tx) {
      var mb = new T.Mesh(new T.BoxGeometry(0.095, 0.10, 0.10), metalMat);
      mb.position.set(tx, H / 2 + 0.035, -0.10);
      backGroup.add(mb);
    });

    // Telescoping twin-tube brushed aluminum pull handle
    var handleGroup = new T.Group();
    handleGroup.position.set(0, H / 2 + 0.02, -0.34);
    var tubeGeo = new T.CylinderGeometry(0.033, 0.033, 0.72, 12);
    var tL = new T.Mesh(tubeGeo, metalMat); tL.position.set(-0.36, 0.28, 0);
    var tR = new T.Mesh(tubeGeo, metalMat); tR.position.set(0.36, 0.28, 0);
    var crossBar = new T.Mesh(new T.RoundedBoxGeometry(0.88, 0.115, 0.105, 4, 0.04), darkMat);
    crossBar.position.set(0, 0.64, 0);
    handleGroup.add(tL, tR, crossBar);
    backGroup.add(handleGroup);

    // 4 Dual-Spinner Caster Wheels with brass axle hubs
    [[-0.80, -0.30], [0.80, -0.30], [-0.80, 0.08], [0.80, 0.08]].forEach(function (wp) {
      var wg = new T.Group();
      wg.position.set(wp[0], -H / 2 - 0.16, wp[1]);
      var fork = new T.Mesh(new T.CylinderGeometry(0.055, 0.044, 0.17, 10), metalMat);
      fork.position.y = 0.09;
      var wheelL = new T.Mesh(new T.CylinderGeometry(0.115, 0.115, 0.06, 16), darkMat);
      wheelL.rotation.z = Math.PI / 2; wheelL.position.set(-0.048, -0.02, 0);
      var wheelR = wheelL.clone(); wheelR.position.x = 0.048;
      var hub = new T.Mesh(new T.CylinderGeometry(0.052, 0.052, 0.17, 12), brassMat);
      hub.rotation.z = Math.PI / 2; hub.position.y = -0.02;
      wg.add(fork, wheelL, wheelR, hub);
      backGroup.add(wg);
    });

    // ---------- Hinged Front Lid (swings RIGHT on +X spine) ----------
    var lidPivot = new T.Group();
    lidPivot.position.set(W / 2, 0, 0.06);
    root.add(lidPivot);

    var lidBody = new T.Group();
    lidBody.position.set(-W / 2, 0, 0.10);
    lidPivot.add(lidBody);

    var lidShell = new T.Mesh(new T.RoundedBoxGeometry(W, H, 0.22, 5, 0.08), shellMat);
    lidBody.add(lidShell);

    // 7 Sculpted vertical polycarbonate flutes across outer lid
    for (var rf = -3; rf <= 3; rf++) {
      var flute = new T.Mesh(new T.CapsuleGeometry(0.044, H - 0.50, 5, 10), ribMat);
      flute.position.set(rf * 0.255, 0, 0.098);
      lidBody.add(flute);
    }

    // 4 Worn Cognac Leather Corner Bumpers with brass dome rivets
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (cp) {
      var bumper = new T.Mesh(new T.RoundedBoxGeometry(0.35, 0.35, 0.255, 4, 0.075), leatherMat);
      bumper.position.set(cp[0] * (W / 2 - 0.11), cp[1] * (H / 2 - 0.11), 0.016);
      lidBody.add(bumper);
      var rv1 = new T.Mesh(new T.SphereGeometry(0.032, 10, 10), brassMat);
      rv1.position.set(cp[0] * (W / 2 - 0.21), cp[1] * (H / 2 - 0.22), 0.145);
      var rv2 = new T.Mesh(new T.SphereGeometry(0.028, 10, 10), brassMat);
      rv2.position.set(cp[0] * (W / 2 - 0.25), cp[1] * (H / 2 - 0.11), 0.145);
      lidBody.add(rv1, rv2);
    });

    // 2 Hinge barrels along right spine
    [-0.72, 0.72].forEach(function (hy) {
      var hBarrel = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.32, 12), metalMat);
      hBarrel.position.set(W / 2 + 0.01, hy, -0.02);
      lidBody.add(hBarrel);
    });

    // Inner lid woven mesh pocket + tilted vintage postcard (tag ALL lid parts to close suitcase on click!)
    var lidInnerMesh = new T.Mesh(
      new T.PlaneGeometry(W - 0.20, H - 0.20),
      new T.MeshStandardMaterial({ map: makeMeshPocketTex(), color: 0xdadada, roughness: 0.94, metalness: 0.0, envMapIntensity: 0.12 })
    );
    lidInnerMesh.rotation.y = Math.PI;
    lidInnerMesh.position.set(0, 0, -0.114);
    lidBody.add(lidInnerMesh);

    // 15 Crisp Full-Color European Local Group Logos (true original colors via MeshBasicMaterial)
    var stickerGroup = new T.Group();
    lidBody.add(stickerGroup);
    LG_STICKERS.forEach(function (st, idx) {
      var mat = new T.MeshBasicMaterial({
        map: makeCrispLgLogoTex(st.key, st.src, st.label),
        transparent: true, alphaTest: 0.08
      });
      var m = new T.Mesh(new T.PlaneGeometry(st.s, st.s), mat);
      var lx = ((st.x / 100) - 0.5) * (W - 0.56);
      var ly = (0.5 - (st.y / 100)) * (H - 0.58);
      m.position.set(lx, ly, 0.156 + idx * 0.0024);
      m.rotation.z = -(st.rot || 0) * Math.PI / 180;
      stickerGroup.add(m);
    });

    // Tag EVERY mesh on the open lid so clicking anywhere on the right lid closes the suitcase
    lidBody.traverse(function (ch) { if (ch.isMesh) ch.userData.itemId = "closeLid"; });

    // ---------- Interior Packed Items (8 Interactive 3D Objects!) ----------
    var interiorGroup = new T.Group();
    backGroup.add(interiorGroup);
    var items = {};
    var pickablesOpen = [lidBody];

    function registerItem(id, group, basePos, meta) {
      group.position.set(basePos[0], basePos[1], basePos[2]);
      group.userData = Object.assign({
        itemId: id, baseX: basePos[0], baseY: basePos[1], baseZ: basePos[2], hoverAmt: 0
      }, meta);
      group.traverse(function (ch) { if (ch.isMesh) ch.userData.itemId = id; });
      interiorGroup.add(group);
      items[id] = group;
      pickablesOpen.push(group);
    }

    // 1. Centerpiece LIVE Interactive Boarding Pass
    var ticketCanvas = document.createElement("canvas");
    ticketCanvas.width = 1024; ticketCanvas.height = 460;
    drawBoardingPass(ticketCanvas, trips[0] || null);
    var ticketTex = new T.CanvasTexture(ticketCanvas);
    ticketTex.colorSpace = T.SRGBColorSpace;
    ticketTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    var ticketGroup = new T.Group();
    var tEdge = new T.MeshStandardMaterial({ color: 0x204b37, roughness: 0.72, envMapIntensity: 0.2 });
    var tFace = new T.MeshStandardMaterial({ map: ticketTex, color: 0xd0d0d0, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.08 });
    var ticketMesh = new T.Mesh(new T.BoxGeometry(1.24, 0.58, 0.032), [tEdge, tEdge, tEdge, tEdge, tFace, tFace]);
    ticketGroup.add(ticketMesh);
    ticketGroup.rotation.x = -0.06;
    registerItem("ticket", ticketGroup, [0, 0.72, -0.08], {
      liftZ: 0.34,
      title: function () {
        var ev = trips[state.ticketIdx];
        var c = ev && ev.city ? UI.getSite().cities[ev.city] : null;
        return ev ? ("LED ✈ " + ((c && c.iata) || "EU") + " · " + UI.L(c ? c.name : ev.title)) : bi("Билет на ближайший вылет", "Next departure ticket");
      },
      sub: function () {
        var ev = trips[state.ticketIdx];
        if (!ev) return bi("Открой раздел «Путешествия»", "Open Travel");
        var est = UI.estimate ? UI.estimate(ev) : null;
        return UI.evDatesText(ev) + (est ? " · ≈ " + UI.rub(est.total) : "") + " · " + bi("Нажми!", "Click!");
      }
    });

    // 2. Rolled LG SPb Banner Flag (top-left — slightly chunkier for easy click/tap)
    var flagGroup = new T.Group();
    var flagRoll = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.80, 20), new T.MeshStandardMaterial({ map: makeFlagTex(), roughness: 0.88 }));
    var fb1 = new T.Mesh(new T.TorusGeometry(0.108, 0.012, 8, 20), brassMat);
    fb1.rotation.x = Math.PI / 2; fb1.position.y = 0.20;
    var fb2 = fb1.clone(); fb2.position.y = -0.20;
    flagGroup.add(flagRoll, fb1, fb2);
    flagGroup.rotation.z = 0.03;
    registerItem("flag", flagGroup, [-0.82, 0.70, -0.20], {
      liftZ: 0.24,
      title: function () { return bi("Флаг LG Saint Petersburg", "LG Saint Petersburg Flag"); },
      sub: function () { return bi("Перейти в комитеты →", "Go to Committees →"); }
    });

    // 3. Rolled Travel Scroll / Thermos (top-right — slightly chunkier for easy click/tap)
    var scrollGroup = new T.Group();
    var sRoll = new T.Mesh(new T.CylinderGeometry(0.102, 0.096, 0.76, 20), new T.MeshStandardMaterial({ map: makeScrollTex(), roughness: 0.85 }));
    var sCap = new T.Mesh(new T.CylinderGeometry(0.106, 0.106, 0.08, 20), metalMat);
    sCap.position.y = 0.36;
    scrollGroup.add(sRoll, sCap);
    scrollGroup.rotation.z = -0.04;
    registerItem("thermos", scrollGroup, [0.82, 0.70, -0.20], {
      liftZ: 0.24,
      title: function () { return bi("Дорожный термос 59°N", "59°N Travel Tumbler"); },
      sub: function () { return bi("Спросить лайфхак у Нерпы", "Ask Nerpa for a LED tip"); }
    });

    // 4. Burgundy Passport Book (mid-left)
    var passGroup = new T.Group();
    var pPages = new T.Mesh(new T.BoxGeometry(0.58, 0.78, 0.085), new T.MeshStandardMaterial({ color: 0xebe0c7, roughness: 0.92 }));
    var pCover = new T.Mesh(
      new T.BoxGeometry(0.60, 0.80, 0.025),
      new T.MeshStandardMaterial({ map: makePassportTex(), color: 0xdadada, roughness: 0.82, metalness: 0.06, envMapIntensity: 0.22 })
    );
    pCover.position.z = 0.048;
    var pSpine = new T.Mesh(new T.BoxGeometry(0.04, 0.80, 0.11), new T.MeshStandardMaterial({ color: 0x450e1d, roughness: 0.78 }));
    pSpine.position.x = -0.29;
    passGroup.add(pPages, pCover, pSpine);
    passGroup.rotation.z = 0.08;
    registerItem("passport", passGroup, [-0.45, -0.06, -0.21], {
      liftZ: 0.28,
      title: function () { return bi("Загранпаспорт · Виза", "Passport · Visa Guide"); },
      sub: function () {
        var ev = trips[state.ticketIdx];
        var c = ev && ev.city ? UI.getSite().cities[ev.city] : null;
        return c ? (bi("Открыть визу в ", "Visa info for ") + UI.L(c.country) + " →") : bi("Открыть визовый гид →", "Open visa guide →");
      }
    });

    // 5. Sculpted Folded Emerald ESTIEM Hoodie (mid-right — proper neckline + sleeves + hanging drawstrings!)
    var merchGroup = new T.Group();
    var hoodieMat = new T.MeshStandardMaterial({ color: 0x266c50, roughness: 0.94, metalness: 0.0, envMapIntensity: 0.18 });
    var hoodieDark = new T.MeshStandardMaterial({ color: 0x184734, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.14 });
    var foldBack = new T.Mesh(new T.RoundedBoxGeometry(0.84, 0.72, 0.11, 4, 0.05), hoodieDark);
    foldBack.position.z = -0.04;
    var foldTop = new T.Mesh(
      new T.RoundedBoxGeometry(0.80, 0.68, 0.10, 4, 0.048),
      new T.MeshStandardMaterial({ map: makeMerchTex(), color: 0xd8d8d8, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.16 })
    );
    foldTop.position.z = 0.038;
    // Soft folded sleeve ridges along left & right edges
    var slGeo = new T.RoundedBoxGeometry(0.14, 0.56, 0.09, 3, 0.04);
    var slL = new T.Mesh(slGeo, hoodieMat); slL.position.set(-0.34, -0.02, 0.02);
    var slR = new T.Mesh(slGeo, hoodieMat); slR.position.set(0.34, -0.02, 0.02);
    // Low rounded hoodie collar flush at top edge (dark inner opening + ribbed emerald trim)
    var collarOuter = new T.Mesh(new T.CylinderGeometry(0.19, 0.21, 0.055, 22), hoodieMat);
    collarOuter.rotation.x = Math.PI / 2;
    collarOuter.scale.set(1.0, 1.0, 0.52);
    collarOuter.position.set(0, 0.30, 0.082);
    var collarHole = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.06, 20), hoodieDark);
    collarHole.rotation.x = Math.PI / 2;
    collarHole.scale.set(1.0, 1.0, 0.44);
    collarHole.position.set(0, 0.30, 0.086);
    // Two crisp white hanging drawstrings dropping cleanly below neckline
    var cordMat = new T.MeshStandardMaterial({ color: 0xf2eee2, roughness: 0.85 });
    var cordL = new T.Mesh(new T.CapsuleGeometry(0.012, 0.16, 4, 6), cordMat);
    cordL.position.set(-0.065, 0.14, 0.098); cordL.rotation.z = 0.06;
    var cordR = new T.Mesh(new T.CapsuleGeometry(0.012, 0.17, 4, 6), cordMat);
    cordR.position.set(0.065, 0.135, 0.098); cordR.rotation.z = -0.06;
    merchGroup.add(foldBack, foldTop, slL, slR, collarOuter, collarHole, cordL, cordR);
    merchGroup.rotation.z = -0.04;
    registerItem("merch", merchGroup, [0.44, -0.06, -0.21], {
      liftZ: 0.26,
      title: function () { return bi("Худи ESTIEM SPb", "ESTIEM SPb Hoodie"); },
      sub: function () { return bi("Открыть мерч →", "Open Merch →"); }
    });

    // 6. Retro Polaroid Camera (bottom-left)
    var camGroup = new T.Group();
    var camBody = new T.Mesh(new T.RoundedBoxGeometry(0.56, 0.46, 0.20, 4, 0.05), new T.MeshStandardMaterial({ color: 0xeae5d6, roughness: 0.62 }));
    var camBase = new T.Mesh(new T.RoundedBoxGeometry(0.56, 0.14, 0.22, 3, 0.03), darkMat);
    camBase.position.y = -0.17;
    var camStripe = new T.Mesh(new T.BoxGeometry(0.08, 0.30, 0.215), new T.MeshStandardMaterial({ color: 0xc25536, roughness: 0.6 }));
    camStripe.position.set(-0.18, -0.02, 0.002);
    var lensRim = new T.Mesh(new T.CylinderGeometry(0.14, 0.15, 0.09, 24), metalMat);
    lensRim.rotation.x = Math.PI / 2; lensRim.position.set(0.03, 0.02, 0.12);
    var lensGlass = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.095, 24), new T.MeshPhysicalMaterial({ color: 0x0b1f26, roughness: 0.10, metalness: 0.25, clearcoat: 1 }));
    lensGlass.rotation.x = Math.PI / 2; lensGlass.position.set(0.03, 0.02, 0.13);
    var flashWin = new T.Mesh(new T.BoxGeometry(0.13, 0.08, 0.04), new T.MeshStandardMaterial({ color: 0xfff0c8, roughness: 0.25, emissive: 0xffeba8, emissiveIntensity: 0.2 }));
    flashWin.position.set(0.17, 0.14, 0.10);
    var shutter = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.04, 16), new T.MeshStandardMaterial({ color: 0xc24832, roughness: 0.5 }));
    shutter.rotation.x = Math.PI / 2; shutter.position.set(-0.17, 0.13, 0.105);
    camGroup.add(camBody, camBase, camStripe, lensRim, lensGlass, flashWin, shutter);
    camGroup.rotation.z = -0.06;
    registerItem("camera", camGroup, [-0.57, -0.80, -0.19], {
      liftZ: 0.28,
      title: function () { return bi("Полароидная камера", "Polaroid Camera"); },
      sub: function () { return bi("Вспышка! К скрапбуку фото →", "Flash! Jump to Polaroids →"); }
    });

    // 7. Antique Brass Real-Bearing Compass (bottom-center)
    var compGroup = new T.Group();
    var cCase = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.09, 28), brassMat);
    cCase.rotation.x = Math.PI / 2;
    var cFace = new T.Mesh(new T.CircleGeometry(0.195, 28), new T.MeshStandardMaterial({ map: makeCompassFaceTex(), color: 0xd4d4d4, roughness: 0.94, metalness: 0.0, envMapIntensity: 0.08 }));
    cFace.position.z = 0.048;
    var needleGroup = new T.Group(); needleGroup.position.z = 0.056;
    var nRed = new T.Mesh(new T.BoxGeometry(0.032, 0.145, 0.012), new T.MeshStandardMaterial({ color: 0xb83529, roughness: 0.45 }));
    nRed.position.y = 0.065;
    var nWht = new T.Mesh(new T.BoxGeometry(0.032, 0.145, 0.012), new T.MeshStandardMaterial({ color: 0x353228, roughness: 0.55 }));
    nWht.position.y = -0.065;
    var nPin = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.02, 12), brassMat);
    nPin.rotation.x = Math.PI / 2;
    needleGroup.add(nRed, nWht, nPin);
    var cRing = new T.Mesh(new T.TorusGeometry(0.05, 0.012, 8, 16), brassMat);
    cRing.position.y = 0.25;
    var cGlass = new T.Mesh(new T.CircleGeometry(0.20, 28), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.06, clearcoat: 1 }));
    cGlass.position.z = 0.068;
    compGroup.add(cCase, cFace, needleGroup, cRing, cGlass);
    registerItem("compass", compGroup, [0, -0.80, -0.17], {
      liftZ: 0.26,
      title: function () {
        var ev = trips[state.ticketIdx];
        var c = ev && ev.city ? UI.getSite().cities[ev.city] : null;
        if (c && c.lat != null) {
          var km = haversineKm(59.93, 30.33, c.lat, c.lng);
          return bi("Компас на ", "Compass to ") + UI.L(c.name) + " · " + km + " км";
        }
        return bi("Компас путешественника", "Travel Compass");
      },
      sub: function () { return bi("Курс из Санкт-Петербурга →", "Bearing from SPb →"); }
    });

    function getTargetNeedleAngle() {
      var ev = trips[state.ticketIdx];
      var c = ev && ev.city ? UI.getSite().cities[ev.city] : null;
      if (c && c.lat != null && c.lng != null) return -bearingDeg(59.93, 30.33, c.lat, c.lng) * Math.PI / 180;
      return -0.5;
    }

    // 8. Enamel Nerpa AI Medallion (bottom-right — unmistakable interactive AI chat button!)
    var coasterGroup = new T.Group();
    var coasterRim = new T.Mesh(new T.CylinderGeometry(0.275, 0.275, 0.07, 28), new T.MeshStandardMaterial({ color: 0x164734, roughness: 0.55, metalness: 0.2 }));
    coasterRim.rotation.x = Math.PI / 2;
    var coasterTop = new T.Mesh(
      new T.CircleGeometry(0.268, 28),
      new T.MeshStandardMaterial({ map: makeNerpaTokenTex(), color: 0xdcdcdc, roughness: 0.92, metalness: 0.0, envMapIntensity: 0.08 })
    );
    coasterTop.position.z = 0.038;
    coasterGroup.add(coasterRim, coasterTop);
    registerItem("nerpaSpot", coasterGroup, [0.58, -0.80, -0.22], {
      liftZ: 0.24,
      title: function () { return bi("Нерпа · ИИ-ассистент", "Nerpa · AI Assistant"); },
      sub: function () { return bi("Открыть чат с Нерпой ✨", "Open Nerpa AI chat ✨"); }
    });

    // ---------- Lighting Theme Sync ----------
    function syncTheme(isDark) {
      if (isDark) {
        hemi.color.setHex(0x88c7b0); hemi.groundColor.setHex(0x0b1a14); hemi.intensity = 0.85;
        keyLight.color.setHex(0xffe9c2); keyLight.intensity = 1.65;
        rimLight.color.setHex(0xc6ee52); rimLight.intensity = 1.25;
        renderer.toneMappingExposure = 1.05;
        shadowPlane.material.opacity = 0.9;
      } else {
        hemi.color.setHex(0xf6fbf7); hemi.groundColor.setHex(0x3b4d42); hemi.intensity = 0.92;
        keyLight.color.setHex(0xfff6e8); keyLight.intensity = 1.55;
        rimLight.color.setHex(0x9bd7b6); rimLight.intensity = 0.72;
        renderer.toneMappingExposure = 0.98;
        shadowPlane.material.opacity = 0.65;
      }
    }
    syncTheme(!!(UI && UI.isDark && UI.isDark()));
    state.syncTheme = syncTheme;

    // ---------- Open / Close Controller ----------
    function setOpen(next) {
      state.isOpen = !!next;
      stage.classList.toggle("is-open", state.isOpen);
      state.hoveredId = null;
      hideTooltip();
      if (state.hint) {
        state.hint.textContent = state.isOpen
          ? bi("Кликай по билету и вещам · Крышка — закрыть", "Click ticket & items · Lid closes")
          : (isHatched() ? bi("Кликни, чтобы открыть чемодан", "Click to open suitcase") : bi("Кто-то внутри! Кликни по чемодану", "Someone’s inside! Click the suitcase"));
      }
      if (!state.isOpen) {
        state.ticketPopOpen = false;
        if (state.ticketPop) state.ticketPop.hidden = true;
        if (state.tooltip) state.tooltip.hidden = true;
        if (state.hatchActive) dockNerpaToCorner(state, "");
      } else {
        unlock("suitcase");
        if (!isHatched() && !state.hatchActive && !state.docking) {
          setTimeout(function () {
            if (active === state && state.isOpen && !isHatched()) showHatchOverlay(state);
          }, 280);
        }
      }
      sfx("flap");
    }

    function switchTicket(delta) {
      var live = getTrips();
      if (live.length <= 1) return;
      state.trips = live;
      state.ticketIdx = (state.ticketIdx + delta + live.length) % live.length;
      state.ticketFlip = Math.PI * 2;
      state.compassSpin = Math.PI * 2;
      drawBoardingPass(ticketCanvas, live[state.ticketIdx]);
      ticketTex.needsUpdate = true;
      if (state.ticketPopOpen) renderTicketPopover(state);
      sfx("flap");
    }

    // ---------- Raycasting & Drag Orbit ----------
    var raycaster = new T.Raycaster();
    var pointer = new T.Vector2();
    var dragYaw = 0, dragPitch = 0;
    var downX = 0, downY = 0, lastX = 0, lastY = 0, moved = false;

    function setPointer(e) {
      var r = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    }

    function showTooltip(txtTitle, txtSub, clientX, clientY) {
      if (!state.tooltip) return;
      var r = viewport.getBoundingClientRect();
      state.tooltip.innerHTML = '<b>' + esc(txtTitle) + '</b>' + (txtSub ? '<small>' + esc(txtSub) + '</small>' : '');
      var tx = Math.max(12, Math.min(r.width - 215, clientX - r.left + 14));
      var ty = Math.max(12, Math.min(r.height - 68, clientY - r.top - 54));
      state.tooltip.style.left = tx + "px";
      state.tooltip.style.top = ty + "px";
      state.tooltip.hidden = false;
    }

    function hideTooltip() { if (state.tooltip) state.tooltip.hidden = true; }

    function handleItemClick(id) {
      var ev = trips[state.ticketIdx];
      var p = play();
      if (id === "closeLid") {
        setOpen(false);
      } else if (id === "ticket") {
        state.ticketPopOpen = true;
        renderTicketPopover(state);
        if (state.ticketPop) state.ticketPop.hidden = false;
        sfx("pop");
      } else if (id === "passport") {
        sfx("pop");
        if (ev && UI.openVisa) UI.openVisa(ev.id);
        else location.hash = "#/guide";
      } else if (id === "merch") {
        sfx("pop"); location.hash = "#/merch";
      } else if (id === "flag") {
        sfx("pop"); location.hash = "#/committees";
      } else if (id === "camera") {
        sfx("pop"); state.cameraFlash = 1.0;
        var gal = document.getElementById("gallery");
        if (gal) gal.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" });
        if (p && p.shufflePolaroids) setTimeout(p.shufflePolaroids, 500);
      } else if (id === "compass") {
        sfx("flap"); state.compassSpin = Math.PI * 4;
        setTimeout(function () { if (UI && UI.getRoute().page === "home") location.hash = "#/travel"; }, 220);
      } else if (id === "thermos") {
        sfx("pop");
        if (p && p.openAssistant) p.openAssistant(bi("Дай лайфхак для вылета из Пулково LED", "Give me a Pulkovo LED flight tip"));
      } else if (id === "nerpaSpot") {
        sfx("pop");
        if (p && p.openAssistant) p.openAssistant("");
      }
    }

    function bind(el, ev, fn, opts) {
      el.addEventListener(ev, fn, opts);
      state.cleanup.push(function () { el.removeEventListener(ev, fn, opts); });
    }

    bind(canvas, "pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      state.dragging = true; moved = false;
      downX = lastX = e.clientX; downY = lastY = e.clientY;
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      canvas.classList.add("is-grabbing");
    });

    bind(canvas, "pointermove", function (e) {
      if (state.dragging) {
        var dx = e.clientX - lastX, dy = e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) moved = true;
        if (moved) {
          dragYaw += dx * 0.011;
          dragPitch = Math.max(-0.45, Math.min(0.45, dragPitch + dy * 0.008));
          hideTooltip();
        }
        return;
      }

      setPointer(e);
      raycaster.setFromCamera(pointer, camera);
      if (state.isOpen) {
        var hits = raycaster.intersectObjects(pickablesOpen, true);
        if (hits.length) {
          var id = hits[0].object.userData.itemId;
          state.hoveredId = id;
          canvas.style.cursor = "pointer";
          if (id === "closeLid") showTooltip(bi("Закрыть чемодан", "Close suitcase"), bi("Нажми на крышку", "Click the lid"), e.clientX, e.clientY);
          else if (items[id]) showTooltip(items[id].userData.title(), items[id].userData.sub(), e.clientX, e.clientY);
          return;
        }
      } else {
        var cHits = raycaster.intersectObject(root, true);
        if (cHits.length) {
          canvas.style.cursor = "pointer";
          showTooltip(
            isHatched() ? bi("Открыть чемодан", "Open suitcase") : bi("Кто-то внутри! 🦭", "Someone’s inside! 🦭"),
            isHatched() ? bi("Кликни, чтобы заглянуть", "Click to look inside") : bi("Нажми, чтобы открыть", "Click to open"),
            e.clientX, e.clientY
          );
          return;
        }
      }
      state.hoveredId = null;
      canvas.style.cursor = "grab";
      hideTooltip();
    });

    function onUp(e) {
      if (!state.dragging) return;
      state.dragging = false;
      canvas.classList.remove("is-grabbing");
      if (!moved) {
        setPointer(e);
        raycaster.setFromCamera(pointer, camera);
        if (state.isOpen) {
          var hits = raycaster.intersectObjects(pickablesOpen, true);
          var hitId = hits.length ? hits[0].object.userData.itemId : null;
          if (state.ticketPopOpen && hitId !== "ticket") {
            state.ticketPopOpen = false;
            if (state.ticketPop) state.ticketPop.hidden = true;
          }
          if (hitId) handleItemClick(hitId);
        } else {
          var cHits = raycaster.intersectObject(root, true);
          if (cHits.length) setOpen(true);
        }
      }
    }
    bind(canvas, "pointerup", onUp);
    bind(canvas, "pointercancel", onUp);
    bind(canvas, "pointerleave", function () { state.hoveredId = null; hideTooltip(); });

    // Hatch overlay click handlers (stop propagation so canvas never catches them)
    if (state.hatchEl) {
      bind(state.hatchEl, "click", function (e) {
        e.stopPropagation();
        var q = e.target.closest("[data-hatch-q]");
        if (q) { dockNerpaToCorner(state, q.dataset.hatchQ); return; }
        if (e.target.closest("[data-hatch='dock']")) { dockNerpaToCorner(state, ""); return; }
      });
    }

    // Ticket Popover events — let data-calc/data-info/data-visa bubble natively to app.js, with direct fallback!
    if (state.ticketPop) {
      bind(state.ticketPop, "pointerdown", function (e) { e.stopPropagation(); });
      bind(state.ticketPop, "click", function (e) {
        var navBtn = e.target.closest("[data-tp]");
        if (navBtn) {
          e.stopPropagation();
          var act = navBtn.dataset.tp;
          if (act === "close") { state.ticketPopOpen = false; state.ticketPop.hidden = true; }
          else if (act === "prev") switchTicket(-1);
          else if (act === "next") switchTicket(1);
          return;
        }
        var actBtn = e.target.closest("[data-tp-action]");
        if (actBtn) {
          var kind = actBtn.dataset.tpAction;
          var evId = actBtn.dataset.calc || actBtn.dataset.info || actBtn.dataset.visa || "";
          state.ticketPopOpen = false;
          state.ticketPop.hidden = true;
          // Do NOT stopPropagation so app.js global [data-calc]/[data-info]/[data-visa] handles it natively!
          // Safety fallback in case a dialog did not open synchronously:
          setTimeout(function () {
            var dlgEl = document.getElementById("dlg");
            var vsdEl = document.getElementById("vsd");
            if (kind === "calc" && !(dlgEl && dlgEl.open)) {
              if (window.ESTIEM_UI && window.ESTIEM_UI.openCalc) window.ESTIEM_UI.openCalc(evId);
              if (!(dlgEl && dlgEl.open)) location.hash = "#/travel";
            } else if (kind === "info" && !(dlgEl && dlgEl.open)) {
              if (window.ESTIEM_UI && window.ESTIEM_UI.openInfo) window.ESTIEM_UI.openInfo(evId);
              if (!(dlgEl && dlgEl.open)) location.hash = "#/travel";
            } else if (kind === "visa" && !(vsdEl && vsdEl.open)) {
              if (window.ESTIEM_UI && window.ESTIEM_UI.openVisa) window.ESTIEM_UI.openVisa(evId);
            }
          }, 0);
        }
      });
    }

    // Read-only screen projection helper for diagnostics/tests
    state.getItemScreenCoords = function (itemId) {
      var obj = itemId === "closeLid" ? lidInnerMesh : items[itemId];
      if (!obj) return null;
      root.updateMatrixWorld(true);
      var wp = new T.Vector3();
      obj.getWorldPosition(wp);
      wp.project(camera);
      var rect = canvas.getBoundingClientRect();
      return {
        x: rect.left + (wp.x * 0.5 + 0.5) * rect.width,
        y: rect.top + (-wp.y * 0.5 + 0.5) * rect.height
      };
    };

    // ResizeObserver & IntersectionObserver
    function resize() {
      if (!active) return;
      var w = Math.max(240, viewport.clientWidth);
      var h = Math.max(300, viewport.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    var ro = new ResizeObserver(resize);
    ro.observe(viewport);
    state.ro = ro;
    resize();

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) { state.visible = entries[0].isIntersecting; }, { threshold: 0.02 });
      io.observe(viewport);
      state.io = io;
    }

    // Main animation loop with alive periodic Nerpa shake!
    var lastTime = performance.now();
    var lidAngle = 0, curYaw = -0.34, curPitch = 0.06, curX = 0, curCamZ = 6.75;

    function tick(now) {
      if (active !== state) return;
      state.raf = requestAnimationFrame(tick);
      if (!state.visible) return;

      var dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      var t = now * 0.001;
      var mobile = viewport.clientWidth < 420;

      // Periodic playful shake while Nerpa is still trapped inside!
      if (!state.isOpen && !isHatched() && !reduced()) {
        if (now >= state.nextShakeAt) {
          state.shakeBurst = 0.72;
          state.nextShakeAt = now + 2900 + Math.random() * 900;
        }
      } else {
        state.shakeBurst = 0;
      }

      var shX = 0, shY = 0, shRotZ = 0, lidRattle = 0, handleBump = 0;
      if (state.shakeBurst > 0) {
        state.shakeBurst = Math.max(0, state.shakeBurst - dt);
        var env = Math.sin((state.shakeBurst / 0.72) * Math.PI);
        shX = Math.sin(t * 48) * 0.065 * env;
        shY = Math.abs(Math.sin(t * 24)) * 0.075 * env;
        shRotZ = Math.sin(t * 44) * 0.065 * env;
        lidRattle = Math.abs(Math.sin(t * 36)) * 0.07 * env;
        handleBump = Math.abs(Math.sin(t * 30)) * 0.06 * env;
      }

      var aspect = Math.max(0.72, camera.aspect || 1);
      var tanHalfFov = Math.tan((camera.fov || 34) * Math.PI / 360);
      var targetLid = state.isOpen ? (mobile ? 2.14 : 2.02) : lidRattle;
      var baseYaw = state.isOpen ? -0.10 : -0.34;
      var basePitch = state.isOpen ? 0.05 : 0.06;
      var baseX = state.isOpen ? (mobile ? -0.42 : -0.56) : 0;
      var openHalfW = mobile ? 2.38 : 2.45;
      var targetCamZ = state.isOpen
        ? Math.max(7.65, openHalfW / (tanHalfFov * aspect) + 1.85)
        : Math.max(6.65, 1.65 / (tanHalfFov * aspect) + 0.55);

      var idleY = reduced() ? 0 : Math.sin(t * 1.4) * 0.025;
      var idleYaw = (!state.dragging && !reduced()) ? Math.sin(t * 0.65) * 0.032 : 0;

      var k = reduced() ? 1 : Math.min(1, dt * 8.0);
      lidAngle += (targetLid - lidAngle) * (state.isOpen ? k : Math.min(1, dt * 22));
      curYaw += (baseYaw + dragYaw + idleYaw - curYaw) * k;
      curPitch += (basePitch + dragPitch - curPitch) * k;
      curX += (baseX - curX) * k;
      curCamZ += (targetCamZ - curCamZ) * k;

      root.position.set(curX + shX, idleY + shY, 0);
      root.rotation.set(curPitch, curYaw, shRotZ);
      lidPivot.rotation.y = lidAngle;
      shadowPlane.position.x = curX;
      camera.position.z = curCamZ;

      interiorLight.intensity = Math.max(0, (lidAngle / 1.9) * 0.65);
      handleGroup.position.y = H / 2 + 0.02 + (state.isOpen ? 0.14 : 0) + handleBump;

      if (state.cameraFlash > 0) {
        state.cameraFlash = Math.max(0, state.cameraFlash - dt * 3.5);
        flashLight.intensity = state.cameraFlash * 10;
      } else flashLight.intensity = 0;

      Object.keys(items).forEach(function (id) {
        var g = items[id], ud = g.userData;
        var hovered = state.isOpen && state.hoveredId === id;
        ud.hoverAmt += ((hovered ? ud.liftZ : 0) - ud.hoverAmt) * Math.min(1, dt * 12);
        g.position.set(ud.baseX, ud.baseY, ud.baseZ + ud.hoverAmt);
        if (id === "ticket") {
          if (state.ticketFlip > 0.01) state.ticketFlip = Math.max(0, state.ticketFlip - dt * 11);
          else state.ticketFlip = 0;
          g.rotation.y = state.ticketFlip;
          g.rotation.x = hovered ? -0.13 : -0.06;
        }
      });

      if (state.compassSpin > 0.01) state.compassSpin *= Math.pow(0.08, dt);
      else state.compassSpin = 0;
      needleGroup.rotation.z = getTargetNeedleAngle() + state.compassSpin + (reduced() ? 0 : Math.sin(t * 1.9) * 0.04);

      renderer.render(scene, camera);
    }

    lastTime = performance.now();
    state.raf = requestAnimationFrame(tick);
  }

  function syncThemeGlobal(isDark) {
    if (active && active.syncTheme) active.syncTheme(isDark);
  }

  function getItemScreenCoordsGlobal(itemId) {
    return active && active.getItemScreenCoords ? active.getItemScreenCoords(itemId) : null;
  }

  window.ESTIEM_SUITCASE3D = { mount: mount, unmount: unmount, syncTheme: syncThemeGlobal, getItemScreenCoords: getItemScreenCoordsGlobal };
})();
