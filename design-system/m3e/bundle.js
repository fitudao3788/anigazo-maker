/* @ds-bundle: {"format":4,"namespace":"M3E","components":[]} */
(function () {
  var M3E = {};

  // スプリングのステップ応答(質量1、Composeの stiffness / dampingRatio と同じ定義)
  function spring(zeta, k, t) {
    var w = Math.sqrt(k);
    if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
    var wd = w * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * t));
  }
  M3E.spring = spring;

  // 角丸ポリゴンの輪郭(androidx.graphics.shapes の RoundedCorner と同じ計算、smoothing = 0)
  function roundedOutline(vs) {
    var n = vs.length, out = [], info = [], i;
    function sub(a, b) { return { x: a.x - b.x, y: a.y - b.y }; }
    function len(a) { return Math.sqrt(a.x * a.x + a.y * a.y); }
    for (i = 0; i < n; i++) {
      var p0 = vs[(i + n - 1) % n], p1 = vs[i], p2 = vs[(i + 1) % n];
      var a = sub(p0, p1), b = sub(p2, p1), la = len(a), lb = len(b);
      var d1 = { x: a.x / la, y: a.y / la }, d2 = { x: b.x / lb, y: b.y / lb };
      var cos = d1.x * d2.x + d1.y * d2.y, sin = Math.sqrt(Math.max(0, 1 - cos * cos));
      var r = p1.r || 0;
      info.push({ d1: d1, d2: d2, cos: cos, sin: sin, exp: sin > 1e-3 ? r * (cos + 1) / sin : 0, r: r, cut: 0 });
    }
    for (i = 0; i < n; i++) info[i].cut = info[i].exp;
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n, side = len(sub(vs[j], vs[i])), sum = info[i].exp + info[j].exp;
      if (sum > side && sum > 0) {
        var ratio = side / sum;
        info[i].cut = Math.min(info[i].cut, info[i].exp * ratio);
        info[j].cut = Math.min(info[j].cut, info[j].exp * ratio);
      }
    }
    for (i = 0; i < n; i++) {
      var c = info[i], v = vs[i];
      if (c.cut <= 1e-6) { out.push({ x: v.x, y: v.y }); continue; }
      var t1 = { x: v.x + c.d1.x * c.cut, y: v.y + c.d1.y * c.cut };
      var t2 = { x: v.x + c.d2.x * c.cut, y: v.y + c.d2.y * c.cut };
      var half = Math.acos(Math.max(-1, Math.min(1, c.cos))) / 2;
      var rr = c.cut * Math.tan(half);
      var bx = c.d1.x + c.d2.x, by = c.d1.y + c.d2.y, bl = Math.sqrt(bx * bx + by * by);
      var dist = rr / Math.sin(half);
      var cen = { x: v.x + (bx / bl) * dist, y: v.y + (by / bl) * dist };
      var s = Math.atan2(t1.y - cen.y, t1.x - cen.x), e = Math.atan2(t2.y - cen.y, t2.x - cen.x);
      var d = e - s;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      for (var k = 0; k <= 14; k++) {
        var ang = s + (d * k) / 14;
        out.push({ x: cen.x + rr * Math.cos(ang), y: cen.y + rr * Math.sin(ang) });
      }
    }
    return out;
  }

  function star(n, inner, round) {
    var vs = [];
    for (var i = 0; i < n; i++) {
      var ao = (2 * Math.PI * i) / n, ai = (2 * Math.PI * (i + 0.5)) / n;
      vs.push({ x: Math.cos(ao), y: Math.sin(ao), r: round });
      vs.push({ x: inner * Math.cos(ai), y: inner * Math.sin(ai), r: round });
    }
    return vs;
  }

  // customPolygon + doRepeat(MaterialShapes.kt)
  function custom(pts, reps, mirroring) {
    var cx = 0.5, cy = 0.5, out = [], np = pts.length, i, it;
    var ang = pts.map(function (p) { return Math.atan2(p.y - cy, p.x - cx) * 180 / Math.PI; });
    var dis = pts.map(function (p) { return Math.hypot(p.x - cx, p.y - cy); });
    if (mirroring) {
      var actual = reps * 2, sec = 360 / actual;
      for (it = 0; it < actual; it++) {
        for (var idx = 0; idx < np; idx++) {
          i = it % 2 === 0 ? idx : np - idx - 1;
          if (i > 0 || it % 2 === 0) {
            var a = sec * it + (it % 2 === 0 ? ang[i] : sec - ang[i] + 2 * ang[0]);
            var rad = a * Math.PI / 180;
            out.push({ x: cx + dis[i] * Math.cos(rad), y: cy + dis[i] * Math.sin(rad), r: pts[i].r });
          }
        }
      }
    } else {
      for (it = 0; it < np * reps; it++) {
        var p = pts[it % np], deg = Math.floor(it / np) * 360 / reps, rr = deg * Math.PI / 180;
        var dx = p.x - cx, dy = p.y - cy;
        out.push({ x: cx + dx * Math.cos(rr) - dy * Math.sin(rr), y: cy + dx * Math.sin(rr) + dy * Math.cos(rr), r: p.r });
      }
    }
    return out;
  }

  function rot(pts, deg) {
    var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return pts.map(function (p) { return { x: p.x * c - p.y * s, y: p.x * s + p.y * c }; });
  }

  var DEFS = {
    SoftBurst: function () { return roundedOutline(custom([{ x: 0.193, y: 0.277, r: 0.053 }, { x: 0.176, y: 0.055, r: 0.053 }], 10, false)); },
    Cookie9Sided: function () { return rot(roundedOutline(star(9, 0.8, 0.5)), -90); },
    Pentagon: function () { return roundedOutline(custom([{ x: 0.5, y: -0.009, r: 0.172 }, { x: 1.03, y: 0.365, r: 0.164 }, { x: 0.828, y: 0.97, r: 0.169 }], 1, true)); },
    Pill: function () { return roundedOutline(custom([{ x: 0.961, y: 0.039, r: 0.426 }, { x: 1.001, y: 0.428, r: 0 }, { x: 1.0, y: 0.609, r: 1.0 }], 2, true)); },
    Sunny: function () { return roundedOutline(star(8, 0.8, 0.15)); },
    Cookie4Sided: function () { return roundedOutline(custom([{ x: 1.237, y: 1.236, r: 0.258 }, { x: 0.5, y: 0.918, r: 0.233 }], 4, false)); },
    Oval: function () {
      var pts = [];
      for (var i = 0; i < 180; i++) { var t = (2 * Math.PI * i) / 180; pts.push({ x: Math.cos(t), y: 0.64 * Math.sin(t) }); }
      return rot(pts, -45);
    }
  };

  var N = 240;
  // 外周を中心からの距離 r(θ) で表す(全形状が中心から見て星形のため、形状間の補間が滑らかになる)
  function radial(pts) {
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, i;
    pts.forEach(function (p) { minx = Math.min(minx, p.x); maxx = Math.max(maxx, p.x); miny = Math.min(miny, p.y); maxy = Math.max(maxy, p.y); });
    var side = Math.max(maxx - minx, maxy - miny), cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
    var q = pts.map(function (p) { return { x: (p.x - cx) / side, y: (p.y - cy) / side }; });
    var r = new Float32Array(N);
    for (i = 0; i < N; i++) {
      var th = (2 * Math.PI * i) / N, dx = Math.cos(th), dy = Math.sin(th), best = 0;
      for (var j = 0; j < q.length; j++) {
        var a = q[j], b = q[(j + 1) % q.length], ex = b.x - a.x, ey = b.y - a.y;
        var den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-12) continue;
        var t = (a.x * ey - a.y * ex) / den, u = (a.x * dy - a.y * dx) / den;
        if (t > 0 && u >= 0 && u <= 1 && t > best) best = t;
      }
      r[i] = best;
    }
    return r;
  }

  var cache = {};
  function shape(name) { return cache[name] || (cache[name] = radial(DEFS[name]())); }
  M3E.shapeNames = Object.keys(DEFS);
  M3E.shapeRadial = shape;

  function pathOf(r, scale) {
    var d = "";
    for (var i = 0; i < N; i++) {
      var th = (2 * Math.PI * i) / N;
      d += (i ? "L" : "M") + (r[i] * Math.cos(th) * scale).toFixed(4) + " " + (r[i] * Math.sin(th) * scale).toFixed(4);
    }
    return d + "Z";
  }
  M3E.shapePath = function (name, scale) { return pathOf(shape(name), scale || 1); };

  // LoadingIndicator(androidx.compose.material3 の定数)
  var POLY = ["SoftBurst", "Cookie9Sided", "Pentagon", "Pill", "Sunny", "Cookie4Sided", "Oval"];
  var MORPH_MS = 650, ROT_MS = 4666, ZETA = 0.6, STIFF = 200;
  var HAS_DOM = typeof document !== "undefined" && typeof document.addEventListener === "function";
  var reduce = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var NS = "ht" + "tp:" + "//www.w3" + ".org/2000/svg";

  function mountLoading(el) {
    if (el.__m3e) return;
    el.__m3e = true;
    var contained = el.classList.contains("m3e-loading--contained");
    var size = parseFloat(el.getAttribute("data-size")) || 48;
    el.style.width = el.style.height = size + "px";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "-0.5 -0.5 1 1");
    svg.setAttribute("width", size * 38 / 48);
    svg.setAttribute("height", size * 38 / 48);
    svg.style.overflow = "visible";
    var path = document.createElementNS(NS, "path");
    path.setAttribute("fill", "currentColor");
    svg.appendChild(path);
    el.appendChild(svg);
    el.style.color = contained ? "var(--on-primary-container)" : "var(--primary)";
    var polys = POLY.map(shape), rec = new Float32Array(N), raf = 0, t0 = performance.now();
    function draw(now) {
      // rAF の時刻は t0 より前になり得るため、負の経過時間を 0 に丸める
      var t = Math.max(0, now - t0), idx = Math.floor(t / MORPH_MS), tm = (t - idx * MORPH_MS) / 1000;
      var p = spring(ZETA, STIFF, tm), a = polys[idx % polys.length], b = polys[(idx + 1) % polys.length];
      for (var i = 0; i < N; i++) rec[i] = a[i] + (b[i] - a[i]) * p;
      path.setAttribute("d", pathOf(rec, 1));
      var deg = (idx % 4) * 90 + p * 90 + ((t % ROT_MS) / ROT_MS) * 360;
      path.setAttribute("transform", "rotate(" + deg.toFixed(2) + ")");
    }
    function loop(now) { if (!el.isConnected) return; draw(now); raf = requestAnimationFrame(loop); }
    function start() {
      cancelAnimationFrame(raf);
      if (reduce.matches) { path.setAttribute("d", pathOf(polys[0], 1)); path.removeAttribute("transform"); }
      else { t0 = performance.now(); draw(t0); raf = requestAnimationFrame(loop); }
    }
    start();
    if (reduce.addEventListener) reduce.addEventListener("change", start);
  }
  M3E.mountLoading = mountLoading;

  // リップル(Composeの既定: 拡大225ms、離したら150msでフェード)
  var RIPPLE = ".m3e-btn,.m3e-fab,.m3e-ib,.m3e-chip,.m3e-tab";
  if (HAS_DOM) document.addEventListener("pointerdown", function (e) {
    var host = e.target.closest ? e.target.closest(RIPPLE) : null;
    if (!host || host.disabled || reduce.matches || e.button > 0) return;
    var rc = host.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
    var r = Math.max(Math.hypot(x, y), Math.hypot(rc.width - x, y), Math.hypot(x, rc.height - y), Math.hypot(rc.width - x, rc.height - y));
    var s = document.createElement("span");
    s.className = "m3e-ripple";
    s.style.cssText = "left:" + (x - r) + "px;top:" + (y - r) + "px;width:" + 2 * r + "px;height:" + 2 * r + "px";
    host.appendChild(s);
    var grow = s.animate([{ transform: "scale(0.1)" }, { transform: "scale(1)" }], { duration: 225, easing: "cubic-bezier(0.4,0,0.2,1)", fill: "forwards" });
    var released = false;
    function release() {
      if (released) return;
      released = true;
      document.removeEventListener("pointerup", release, true);
      document.removeEventListener("pointercancel", release, true);
      grow.finished.then(function () {
        s.animate([{ opacity: 0.1 }, { opacity: 0 }], { duration: 150, fill: "forwards" }).finished.then(function () { s.remove(); });
      });
    }
    document.addEventListener("pointerup", release, true);
    document.addEventListener("pointercancel", release, true);
  }, true);

  function init() { document.querySelectorAll(".m3e-loading").forEach(mountLoading); }
  if (HAS_DOM) {
    try {
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
      if (typeof MutationObserver !== "undefined" && document.documentElement) new MutationObserver(init).observe(document.documentElement, { childList: true, subtree: true });
    } catch (err) { /* 描画は preview 側から mountLoading を呼ぶ */ }
  }
  if (typeof window !== "undefined") window.M3E = M3E;
})();
