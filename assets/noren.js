/* 株式会社翠 — noren (3-B2) for the corporate site.
   Top page: three real canvas noren = three services. Click (or tap) where you want to pass:
   the thick cloth is pushed in and held aside, then the shop inside appears with that service.
   Lower pages: a short noren hangs over the page photo; it sways and gives way under the pointer. */
(() => {
  const ROOT = document.documentElement.dataset.root || "";
  const DOORS = [
    {who:"飲食店・小売店の方", short:"仕入れたい方", svc:"酒類卸売事業（BtoB/BtoC）", det:"全国の蔵元から厳選した清酒・リキュールを、1本から。メニューづくりや輸出入までご相談いただけます。", fact:"税込30,000円以上のご注文は送料当社負担", href:"service/wholesale.html", go:"酒類卸売事業を見る"},
    {who:"お酒を楽しむ方", short:"楽しみたい方", svc:"酒販ECサイト運営事業", det:"目利きで選んだ日本の銘酒を、品質そのままでご自宅へ。のし・ラッピングなどギフトにも対応します。", fact:"税込11,000円以上で送料無料", href:"service/ec.html", go:"酒販ECサイト運営事業を見る"},
    {who:"EC事業者の方", short:"始めたい方", svc:"ECサイト構築支援サービス", det:"自社でECを運営しているから、支援できる。戦略立案から構築・運営代行・集客までワンストップで。", fact:"企画から開店まで3〜6ヶ月が目安", href:"service/ec-support.html", go:"ECサイト構築支援を見る"}
  ];
  const ASSET = {};
  const load = (k, src) => new Promise(res => { const im = new Image(); im.onload = () => { ASSET[k] = im; res(); }; im.onerror = () => res(); im.src = ROOT + src; });
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return c; };
  const cover = (iw, ih, W, H) => { const s = Math.max(W / iw, H / ih); return {s, ox:(W - iw * s) / 2, oy:(H - ih * s) / 2}; };
  function plateFrom(img, W, H, pos){ const dpr = Math.min(2, window.devicePixelRatio || 1), sc = Math.min(dpr, 2048 / Math.max(W, H)), c = canvas(W * sc, H * sc), x = c.getContext("2d");
    x.fillStyle = "#2a2620"; x.fillRect(0, 0, c.width, c.height);
    if (img){ const m = cover(img.naturalWidth, img.naturalHeight, c.width, c.height), py = pos == null ? .5 : pos; x.drawImage(img, m.ox, (c.height - img.naturalHeight * m.s) * py, img.naturalWidth * m.s, img.naturalHeight * m.s); }
    return c; }
  function rod(c, W, y){ const x = c.getContext("2d"), s = c.width / W, h = 9 * s, top = (y - 5) * s, g = x.createLinearGradient(0, top, 0, top + h);
    g.addColorStop(0, "#e2c595"); g.addColorStop(.5, "#c49a62"); g.addColorStop(1, "#7d5a33");
    x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, top + h, c.width, 3 * s); x.fillStyle = g; x.fillRect(0, top, c.width, h); }
  /* the noren print: the white logo mark and vertical lettering, dyed into the canvas (screen blend lets the weave through) */
  function print(x, cw, ch, label, o){
    const s = cw * (o.mark || .2), top = ch * (o.top || .075);
    if (ASSET.mark){ x.save(); x.globalAlpha = .86; x.globalCompositeOperation = "screen"; x.drawImage(ASSET.mark, cw / 2 - s / 2, top, s, s); x.restore(); }
    if (!label) return;
    const fs = Math.min(cw * .17, ch * .62 / (label.length * 1.3)); x.save(); x.fillStyle = "#E9E3D0"; x.globalAlpha = .9; x.globalCompositeOperation = "screen";
    x.font = `700 ${fs}px "Shippori Mincho B1","Hiragino Mincho ProN","Yu Mincho",serif`; x.textAlign = "center"; x.textBaseline = "top";
    [...label].forEach((c2, k) => x.fillText(c2, cw / 2, top + s + fs * .9 + k * fs * 1.3)); x.restore(); }
  /* cloth cut from the real noren photo (real-front.jpg); the middle panel is mirrored so the three are not identical */
  function clothTex(i, px, label, o = {}){
    const cw = 320, ch = Math.min(1024, Math.round(cw * px.h / px.w)), c = canvas(cw, ch), x = c.getContext("2d"), im = ASSET.front;
    if (im){ const sx = im.naturalWidth / 1600, ah = Math.min(690, 370 * px.h / px.w), crop = i % 3 === 2 ? [1018, 112, 370, ah] : [198, 112, 370, ah];
      x.save(); if (i % 3 === 1){ x.translate(cw, 0); x.scale(-1, 1); } x.drawImage(im, crop[0] * sx, crop[1] * sx, crop[2] * sx, crop[3] * sx, 0, 0, cw, ch); x.restore(); }
    else { x.fillStyle = "#123d26"; x.fillRect(0, 0, cw, ch); }
    x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(0, 0, cw, ch * .03);
    if (o.hem){ x.fillStyle = "rgba(0,0,0,.22)"; x.fillRect(0, ch * .93, cw, ch * .07); }
    print(x, cw, ch, label, o); return c; }

  /* the hero: the noren photo with the cloth removed (real-plate.jpg); panel boxes follow the photo's rod and doorway */
  const BOX = {x0:182, x1:1408, gap:12, top:72, h:752};
  function heroLayout(W, H){ const im = ASSET.plate, iw = im ? im.naturalWidth : 1600, ih = im ? im.naturalHeight : 900, m = cover(iw, ih, W, H);
    if (W < 560){ const x0 = W * .04, x1 = W * .96, g = W * .014, w = (x1 - x0 - 2 * g) / 3, t = m.oy + BOX.top * m.s; return [0,1,2].map(i => ({x:x0 + i * (w + g), w, top:t, h:Math.min(H * .62, w * 2.1)})); }
    const g = BOX.gap * m.s, x0 = m.ox + BOX.x0 * m.s, x1 = m.ox + BOX.x1 * m.s, w = (x1 - x0 - 2 * g) / 3;
    return [0,1,2].map(i => ({x:x0 + i * (w + g), w, top:m.oy + BOX.top * m.s, h:BOX.h * m.s})); }
  const HERO = { mode:1, fabric:"thick", push:true, follow:true,
    layout:heroLayout,
    plate(W, H){ const c = plateFrom(ASSET.plate, W, H); if (W < 560) rod(c, W, heroLayout(W, H)[0].top); return c; },
    tex:(i, px) => clothTex(i, px, DOORS[i].short) };

  /* lower pages: a short (half-length) noren over the page photo */
  function subSpec(img, pos){ return { mode:1, fabric:"thick",
    layout(W, H){ const n = W < 560 ? 3 : (W < 1100 ? 4 : 5), x0 = -W * .01, x1 = W * 1.01, g = Math.max(4, W * .006), w = (x1 - x0 - (n - 1) * g) / n, h = Math.min(H * .34, w * .95);
      return Array.from({length:n}, (_, i) => ({x:x0 + i * (w + g), w, top:H * .035, h})); },
    plate(W, H){ const c = plateFrom(img, W, H, pos); rod(c, W, H * .035); return c; },
    tex:(i, px) => clothTex(i, px, "", {mark:.26, top:.2, hem:true}) }; }

  function fallback2D(stage, spec){ const W = stage.clientWidth, H = stage.clientHeight, c = canvas(W, H), x = c.getContext("2d"); c.className = "clothgl";
    x.drawImage(spec.plate(W, H), 0, 0, W, H); spec.layout(W, H).forEach((p, i) => x.drawImage(spec.tex(i, p), p.x, p.top, p.w, p.h)); stage.prepend(c); }
  function placeHots(stage, px){ const W = stage.clientWidth, H = stage.clientHeight;
    stage.querySelectorAll(".hot").forEach((b, i) => { const p = px[i]; if (!p) return; Object.assign(b.style, {left:(p.x / W * 100) + "%", top:(p.top / H * 100) + "%", width:(p.w / W * 100) + "%", height:(p.h / H * 100) + "%"}); }); }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const lives = new Map();
  function mount(stage){
    const old = lives.get(stage); if (old){ old.destroy(); lives.delete(stage); }
    stage.querySelectorAll(".clothgl,.clothink").forEach(e => e.remove());
    if (!stage.clientWidth) return;
    const spec = stage._spec; let live = null;
    try { live = window.Cloth && Cloth.create(stage, spec); } // opened from file:// the photos can't go into WebGL: show a still noren instead
    catch (e) { stage.querySelectorAll(".clothgl,.clothink").forEach(el => el.remove()); live = null; }
    if (live) lives.set(stage, live); else fallback2D(stage, spec);
    if (stage.dataset.noren === "hero") placeHots(stage, spec.layout(stage.clientWidth, stage.clientHeight));
  }

  /* walking through on the top page */
  function walkIn(stage, i, ev){
    const hero = stage.closest(".hero"); if (!hero || hero.classList.contains("walk")) return;
    const d = DOORS[i]; if (!d) return;
    let cx = null; if (ev && ev.detail > 0){ const r = stage.getBoundingClientRect(); cx = (ev.clientX - r.left) * stage.clientWidth / r.width; }
    hero.querySelector(".in-card").innerHTML = `<p class="lbl">SERVICE 0${i + 1} ／ ${esc(d.who)}</p><h2>${esc(d.svc)}</h2><p class="det">${esc(d.det)}</p><p class="fact">${esc(d.fact)}</p>
      <div class="acts"><a class="btn" href="${ROOT}${d.href}">${esc(d.go)}<span aria-hidden="true">→</span></a><button type="button" class="back" data-walk-back>暖簾の外へ戻る</button></div>`;
    hero.classList.add("walk");
    const enter = () => { hero.classList.add("is-in"); const a = hero.querySelector(".in-card .btn"); if (a) a.focus({preventScroll:true}); };
    const live = lives.get(stage); if (live) live.walk(i, enter, cx); else enter();
  }
  function walkOut(hero){ hero.classList.remove("is-in", "walk"); const stage = hero.querySelector(".stage"), live = lives.get(stage); if (live) live.reset();
    const b = hero.querySelector(".hot"); if (b) b.focus({preventScroll:true}); }

  const ready = Promise.all([load("mark", "img/mark-white.png"), load("front", "img/real-front.jpg"), load("plate", "img/real-plate.jpg"),
    document.fonts && document.fonts.load ? document.fonts.load('700 40px "Shippori Mincho B1"', "仕入れたい方楽しみ始め").catch(() => {}) : Promise.resolve()]);

  async function init(){
    const stages = [...document.querySelectorAll(".stage[data-noren]")]; if (!stages.length) return;
    await ready;
    for (const s of stages){
      if (s.dataset.noren === "hero") s._spec = HERO;
      else { const im = await new Promise(res => { const m = new Image(); m.onload = () => res(m); m.onerror = () => res(null); m.src = ROOT + s.dataset.plate; }); s._spec = subSpec(im, s.dataset.pos != null ? +s.dataset.pos : .5); }
      mount(s); }
    document.addEventListener("click", e => {
      const hot = e.target.closest(".hot[data-walk]"); if (hot){ walkIn(hot.closest(".stage"), +hot.dataset.walk, e); return; }
      const row = e.target.closest("[data-walk-row]"); if (row){ const hero = document.querySelector(".hero"); hero.scrollIntoView({behavior:"smooth", block:"start"}); walkIn(hero.querySelector(".stage"), +row.dataset.walkRow, null); return; }
      if (e.target.closest("[data-walk-back]")) walkOut(e.target.closest(".hero")); });
    document.addEventListener("keydown", e => { if (e.key === "Escape"){ const h = document.querySelector(".hero.walk"); if (h) walkOut(h); } });
    let w = innerWidth, tm = 0;
    addEventListener("resize", () => { if (Math.abs(innerWidth - w) < 40) return; w = innerWidth; clearTimeout(tm);
      tm = setTimeout(() => stages.forEach(s => { const h = s.closest(".hero"); if (h && h.classList.contains("walk")) return; mount(s); }), 250); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
