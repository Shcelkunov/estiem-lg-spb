/* Небольшой движок векторной карты: страны (TopoJSON Natural Earth), проекция Меркатора, плавное приближение.
   Границы стран грузятся один раз из CDN (world-atlas). Если интернета нет — вызывающий код рисует запасной вариант. */
(function () {
  "use strict";
  var W0 = 1000;
  var URLS = [
    "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json",
    "https://unpkg.com/world-atlas@2.0.2/countries-50m.json",
    "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json"
  ];
  var NS = "http://www.w3.org/2000/svg";
  function px(lng) { return (lng + 180) / 360 * W0; }
  function py(lat) { var s = Math.sin(Math.max(-85, Math.min(85, lat)) * Math.PI / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * W0; }

  /* ---------- TopoJSON → пути ---------- */
  function decode(t, region) {
    var sc = t.transform ? t.transform.scale : [1, 1], tl = t.transform ? t.transform.translate : [0, 0];
    var arcs = t.arcs.map(function (a) {
      var x = 0, y = 0;
      return a.map(function (p) {
        if (t.transform) { x += p[0]; y += p[1]; return [x * sc[0] + tl[0], y * sc[1] + tl[1]]; }
        return [p[0], p[1]];
      });
    });
    function ring(idx) {
      var pts = [];
      idx.forEach(function (i) {
        var a = i < 0 ? arcs[~i].slice().reverse() : arcs[i];
        pts = pts.concat(pts.length ? a.slice(1) : a);
      });
      return pts;
    }
    function ringPath(r) {
      /* кольца пересекают линию перемены дат (±180°): «разворачиваем» долготу, иначе рисуется полоса через всю карту */
      var sh = 0, u = [], j;
      for (j = 0; j < r.length; j++) {
        var lg = r[j][0] + sh;
        if (j && Math.abs(lg - u[j - 1][0]) > 180) { sh += lg > u[j - 1][0] ? -360 : 360; lg = r[j][0] + sh; }
        u.push([lg, r[j][1]]);
      }
      var ml = 0; for (j = 0; j < u.length; j++) ml += u[j][0]; ml /= u.length;
      var k360 = Math.round(((region[0] + region[2]) / 2 - ml) / 360) * 360;
      if (k360) for (j = 0; j < u.length; j++) u[j][0] += k360;
      r = u;
      var mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9, i;
      for (i = 0; i < r.length; i++) { var p = r[i]; if (p[0] < mnx) mnx = p[0]; if (p[0] > mxx) mxx = p[0]; if (p[1] < mny) mny = p[1]; if (p[1] > mxy) mxy = p[1]; }
      if (mxx < region[0] || mnx > region[2] || mxy < region[1] || mny > region[3]) return "";
      var d = "", lx = -1e9, ly = -1e9, n = 0;
      for (i = 0; i < r.length; i++) {
        var X = px(r[i][0]), Y = py(r[i][1]);
        if (i && i < r.length - 1 && Math.abs(X - lx) < 0.04 && Math.abs(Y - ly) < 0.04) continue;
        d += (n ? "L" : "M") + X.toFixed(2) + " " + Y.toFixed(2); lx = X; ly = Y; n++;
      }
      if (n > 2) rbs.push([mnx, mny, mxx, mxy]);
      return n > 2 ? d + "Z" : "";
    }
    var rbs = [];
    var key = Object.keys(t.objects).indexOf("countries") >= 0 ? "countries" : Object.keys(t.objects)[0];
    return t.objects[key].geometries.map(function (g) {
      var polys = g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : [], d = "";
      rbs = [];
      polys.forEach(function (rings) { rings.forEach(function (r) { d += ringPath(ring(r)); }); });
      var id = parseInt(g.id, 10);
      /* границы «основной» территории: без далёких островов и мелких кусочков (Шпицберген, Канары, Азоры) */
      var b = null;
      if (rbs.length) {
        var ar = function (q) { return (q[2] - q[0]) * (q[3] - q[1]); }, big = rbs[0];
        rbs.forEach(function (q) { if (ar(q) > ar(big)) big = q; });
        var cx = (big[0] + big[2]) / 2, cy = (big[1] + big[3]) / 2;
        rbs.forEach(function (q) {
          /* кусок берём, только если он рядом с основной территорией (до 3° от её рамки): Шпицберген, Канары, Азоры отпадают */
          if (q !== big && (q[0] < big[0] - 3 || q[2] > big[2] + 3 || q[1] < big[1] - 3 || q[3] > big[3] + 3)) return;
          b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q.slice();
        });
      }
      return { id: isNaN(id) ? -1 : id, name: (g.properties && g.properties.name) || "", d: d, b: b };
    }).filter(function (f) { return f.d; });
  }
  var world = null, loading = null;
  function fetchTry(i, region) {
    if (i >= URLS.length) return Promise.reject(new Error("no world"));
    var ctl = ("AbortController" in window) ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
    return fetch(URLS[i], ctl ? { signal: ctl.signal } : {}).then(function (r) { clearTimeout(to); if (!r.ok) throw new Error("http"); return r.json(); })
      .then(function (j) { return decode(j, region); })
      .catch(function () { clearTimeout(to); return fetchTry(i + 1, region); });
  }
  function load(region) {
    if (world) return Promise.resolve(world);
    if (window.__WORLD_TOPO) { world = decode(window.__WORLD_TOPO, region); return Promise.resolve(world); }
    if (!loading) loading = fetchTry(0, region).then(function (w) { world = w; return w; }, function (e) { loading = null; throw e; });
    return loading;
  }

  /* ---------- карта в контейнере ---------- */
  function el(name, attrs) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function mount(host, o) {
    o = o || {};
    var svg = el("svg", { "class": "gm", role: "img", preserveAspectRatio: "xMidYMid meet" });
    if (o.label) svg.setAttribute("aria-label", o.label);
    var land = el("g", { "class": "gm-land" }), over = el("g", { "class": "gm-over" });
    svg.appendChild(land); svg.appendChild(over);
    host.appendChild(svg);
    var m = { svg: svg, land: land, over: over, vb: null, k: 1, cbs: [], cbsStart: [], cbsEnd: [], raf: 0, dead: false };
    function size() { var r = host.getBoundingClientRect(); return { w: Math.max(r.width, 200), h: Math.max(r.height, 160) }; }
    m.onview = function (cb) { m.cbs.push(cb); };
    m.onstart = function (cb) { m.cbsStart.push(cb); };
    m.onsettle = function (cb) { m.cbsEnd.push(cb); };
    function settled() { m.cbsEnd.forEach(function (cb) { cb(m.k, m.vb); }); }
    function apply(vb) {
      m.vb = vb;
      svg.setAttribute("viewBox", vb.x.toFixed(3) + " " + vb.y.toFixed(3) + " " + vb.w.toFixed(3) + " " + vb.h.toFixed(3));
      m.k = vb.w / size().w;
      m.cbs.forEach(function (cb) { cb(m.k, vb); });
    }
    /* вписать прямоугольник (lng/lat) в контейнер */
    m.target = function (b, pad) {
      var s = size(), p = (pad && typeof pad === "object") ? pad : { l: pad || 0.08, r: pad || 0.08, t: pad || 0.08, b: pad || 0.08 };
      var pl = p.l * s.w, pr = p.r * s.w, pt = p.t * s.h, pb = p.b * s.h;
      var x0 = px(b[0]), x1 = px(b[2]), y0 = py(b[3]), y1 = py(b[1]);
      var aw = Math.max(s.w - pl - pr, 40), ah = Math.max(s.h - pt - pb, 40);
      var k = Math.max((x1 - x0) / aw, (y1 - y0) / ah, 0.0006);
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, sx = pl + aw / 2, sy = pt + ah / 2;
      return { x: cx - sx * k, y: cy - sy * k, w: s.w * k, h: s.h * k };
    };
    m.fit = function (b, pad, animate) {
      var t = m.target(b, pad), a = m.vb;
      cancelAnimationFrame(m.raf);
      if (!animate || !a || o.reduced) { apply(t); settled(); return; }
      m.cbsStart.forEach(function (cb) { cb(); });
      var t0 = performance.now(), D = 750;
      (function step(now) {
        if (m.dead) return;
        var p = Math.min((now - t0) / D, 1), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        /* приближение по центру и масштабу (в логарифме) — без «ныряния» */
        var lw = Math.log(a.w) + (Math.log(t.w) - Math.log(a.w)) * e, w = Math.exp(lw), h = w * t.h / t.w;
        var cx = a.x + a.w / 2 + ((t.x + t.w / 2) - (a.x + a.w / 2)) * e, cy = a.y + a.h / 2 + ((t.y + t.h / 2) - (a.y + a.h / 2)) * e;
        apply({ x: cx - w / 2, y: cy - h / 2, w: w, h: h });
        if (p < 1) m.raf = requestAnimationFrame(step); else settled();
      })(t0);
    };
    m.apply = apply;
    m.zoomAt = function (f, cx, cy) {
      var s = size(), v = m.vb; if (!v) return;
      var nw = v.w * f;
      if (m.minW && nw < m.minW) nw = m.minW; if (m.maxW && nw > m.maxW) nw = m.maxW;
      var nh = nw * v.h / v.w, ax = v.x + cx / s.w * v.w, ay = v.y + cy / s.h * v.h;
      cancelAnimationFrame(m.raf);
      apply({ x: ax - cx / s.w * nw, y: ay - cy / s.h * nh, w: nw, h: nh });
    };
    m.panBy = function (dx, dy) {
      var s = size(), v = m.vb; if (!v) return;
      cancelAnimationFrame(m.raf);
      apply({ x: v.x - dx / s.w * v.w, y: v.y - dy / s.h * v.h, w: v.w, h: v.h });
    };
    m.X = px; m.Y = py;
    m.destroy = function () { m.dead = true; cancelAnimationFrame(m.raf); if (svg.parentNode) svg.parentNode.removeChild(svg); };
    return m;
  }
  window.GeoMap = { load: load, mount: mount, px: px, py: py };
})();
