/* Chaitrishodaya theme switcher (for testing themes before release).
   Picks a colour family and rewrites the site's colours on every page: gold accents and navy bases are
   moved to the chosen hues with their lightness kept, so contrast stays the same. 3D scenes read the
   same mapping through window.CSMap. The choice is stored in localStorage and applies to every page. */
(function(){
  var THEMES = [
    { id: 'midnight-gold',  name: 'Midnight Gold',   note: 'Default (current site)', sw: ['#16202E', '#E3B95A'] },
    { id: 'sapphire-gold',  name: 'Sapphire & Gold', note: '', sw: ['#0E2366', '#E3B95A'], base: [224, 1.9] },
    { id: 'royal-sapphire', name: 'Royal Sapphire',  sw: ['#0E2366', '#9CC2FF'], base: [224, 1.9], acc: [214, 1.05], cream: 218 },
    { id: 'aurora-emerald', name: 'Aurora Emerald',  sw: ['#06302B', '#5EE6C4'], base: [172, 1.5], acc: [160, 1.0], cream: 150 },
    { id: 'imperial-violet',name: 'Imperial Violet', sw: ['#1E0B3D', '#E879F9'], base: [266, 1.7], acc: [296, 1.0], cream: 280 },
    { id: 'obsidian-copper',name: 'Obsidian Copper', sw: ['#171210', '#F08A4B'], base: [22, .45], acc: [22, 1.15], cream: 24 }
  ];
  var KEY = 'cs-theme', id;
  try { id = localStorage.getItem(KEY) || 'midnight-gold'; } catch(e){ id = 'midnight-gold'; }
  var th = THEMES.filter(function(t){ return t.id === id; })[0] || THEMES[0];
  var active = th.id !== 'midnight-gold';

  function rgb2hsl(r, g, b){ r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2;
    if (mx !== mn){ var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function hsl2rgb(h, s, l){ h = ((h % 360) + 360) % 360 / 360; s = Math.max(0, Math.min(1, s));
    if (!s) return [l * 255, l * 255, l * 255];
    function f(p, q, t){ if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1/6 ? p + (q - p) * 6 * t : t < 1/2 ? q : t < 2/3 ? p + (q - p) * (2/3 - t) * 6 : p; }
    var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1/3) * 255, f(p, q, h) * 255, f(p, q, h - 1/3) * 255]; }
  // the mapping: one colour in, the themed colour out
  function mapRGB(r, g, b){
    if (!active) return [r, g, b];
    var x = rgb2hsl(r, g, b), h = x[0], s = x[1], l = x[2];
    if (s < .06) return [r, g, b];                                   // greys, white, black stay
    var warm = h >= 25 && h <= 62, cool = h >= 190 && h <= 250;
    if (warm && l > .86 && th.cream !== undefined) return hsl2rgb(th.cream, s * .7, l);  // ivory and cream panels
    if (warm && th.acc) return hsl2rgb(th.acc[0] + (h - 42) * .3, s * th.acc[1], l);    // gold accents
    if (cool && th.base) return hsl2rgb(th.base[0] + (h - 218) * .3, Math.min(1, s * th.base[1]), l); // navy bases
    return [r, g, b];
  }
  function hex2(n){ var v = Math.round(Math.max(0, Math.min(255, n))).toString(16); return v.length < 2 ? '0' + v : v; }
  function mapHex(c){
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c).trim()); if (!m) return c;
    var x = m[1]; if (x.length === 3) x = x[0] + x[0] + x[1] + x[1] + x[2] + x[2];
    var o = mapRGB(parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16));
    return '#' + hex2(o[0]) + hex2(o[1]) + hex2(o[2]);
  }
  window.CSMap = mapHex;
  window.CSMapNum = function(n){ return parseInt(mapHex('#' + ('000000' + n.toString(16)).slice(-6)).slice(1), 16); };

  var RX = /#([0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(,\s*[\d.]+\s*)?\)/gi;
  function mapText(t){
    return t.replace(RX, function(all, hx, r, g, b, a){
      if (hx) return mapHex('#' + hx);
      var o = mapRGB(+r, +g, +b), c = Math.round(o[0]) + ', ' + Math.round(o[1]) + ', ' + Math.round(o[2]);
      return a ? 'rgba(' + c + a + ')' : 'rgb(' + c + ')';
    });
  }
  function mapRules(rules){
    for (var i = 0; i < rules.length; i++){ var r = rules[i];
      if (r.cssRules && !r.style) { mapRules(r.cssRules); continue; }
      if (!r.style) continue;
      for (var k = 0; k < r.style.length; k++){ var p = r.style[k], v = r.style.getPropertyValue(p);
        if (RX.test(v)){ RX.lastIndex = 0; r.style.setProperty(p, mapText(v), r.style.getPropertyPriority(p)); } RX.lastIndex = 0; }
      if (r.cssRules) mapRules(r.cssRules);
    }
  }
  function apply(){
    if (!active) return;
    for (var i = 0; i < document.styleSheets.length; i++){ try { mapRules(document.styleSheets[i].cssRules); } catch(e){} }
    document.querySelectorAll('[style]').forEach(function(el){ var v = el.getAttribute('style'); if (RX.test(v)){ RX.lastIndex = 0; el.setAttribute('style', mapText(v)); } RX.lastIndex = 0; });
    document.querySelectorAll('stop[stop-color],[fill^="#"],[stroke^="#"]').forEach(function(el){
      ['stop-color', 'fill', 'stroke'].forEach(function(a){ var v = el.getAttribute(a); if (v && v[0] === '#') el.setAttribute(a, mapHex(v)); }); });
    document.documentElement.classList.remove('cs-theming');
  }
  if (active){ document.documentElement.classList.add('cs-theming');
    var hide = document.createElement('style'); hide.textContent = 'html.cs-theming body{opacity:0}'; document.head.appendChild(hide); }

  // the switcher: a small palette button on the right edge
  function ui(){
    var css = document.createElement('style');
    css.textContent = '.cs-tbtn{position:fixed;right:16px;top:50%;transform:translateY(-50%);z-index:60;width:46px;height:46px;border-radius:50%;border:1.5px solid rgba(227,185,90,.8);background:linear-gradient(135deg,#1C2B4D,#0A1222);color:#F3D58C;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 24px -8px rgba(0,0,0,.6),0 0 18px -6px rgba(227,185,90,.7)}' +
      '.cs-tbtn svg{width:22px;height:22px}.cs-tbtn:hover{transform:translateY(-50%) scale(1.06)}' +
      '.cs-tpanel{position:fixed;right:72px;top:50%;transform:translateY(-50%);z-index:60;width:286px;padding:14px;border-radius:18px;background:#FFFFFF;color:#13203A;box-shadow:0 30px 70px -20px rgba(0,0,0,.55);border:1px solid rgba(0,0,0,.08);font:500 14px/1.3 Inter,system-ui,sans-serif;display:none}' +
      '.cs-tpanel.open{display:block}.cs-tpanel h3{margin:2px 6px 10px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#56606E}' +
      '.cs-topt{display:flex;align-items:center;gap:12px;width:100%;padding:10px;border-radius:12px;border:1.5px solid transparent;background:none;cursor:pointer;text-align:left;font:inherit;color:inherit}' +
      '.cs-topt:hover{background:#F4F1EA}.cs-topt[aria-pressed="true"]{border-color:#13203A;background:#F7F4EC}' +
      '.cs-sw{display:flex;flex:none}.cs-sw i{width:22px;height:22px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.12)}.cs-sw i+i{margin-left:-8px}' +
      '.cs-topt small{display:block;color:#7A8291;font-size:12px;margin-top:2px}' +
      '@media (max-width:760px){.cs-tbtn{top:auto;bottom:88px;transform:none}.cs-tbtn:hover{transform:scale(1.06)}.cs-tpanel{right:12px;left:12px;width:auto;top:auto;bottom:144px;transform:none}}';
    document.head.appendChild(css);
    var b = document.createElement('button'); b.className = 'cs-tbtn'; b.type = 'button'; b.setAttribute('aria-label', 'Change colour theme'); b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.9-.7-1.3-.7-2.2 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7.3" r="1.2"/><circle cx="14.5" cy="7.3" r="1.2"/></svg>';
    var p = document.createElement('div'); p.className = 'cs-tpanel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Colour themes');
    var h = '<h3>Colour theme</h3>';
    THEMES.forEach(function(t){ h += '<button type="button" class="cs-topt" data-t="' + t.id + '" aria-pressed="' + (t.id === th.id) + '"><span class="cs-sw"><i style="background:' + t.sw[0] + '"></i><i style="background:' + t.sw[1] + '"></i></span><span>' + t.name + (t.note ? '<small>' + t.note + '</small>' : '') + '</span></button>'; });
    p.innerHTML = h; document.body.appendChild(p); document.body.appendChild(b);
    b.addEventListener('click', function(){ var o = p.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && p.classList.contains('open')){ p.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); b.focus(); } });
    document.addEventListener('click', function(e){ if (!p.contains(e.target) && !b.contains(e.target)){ p.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); } });
    p.addEventListener('click', function(e){ var o = e.target.closest('.cs-topt'); if (!o) return;
      try { localStorage.setItem(KEY, o.getAttribute('data-t')); } catch(err){}
      location.reload(); });
  }
  document.addEventListener('DOMContentLoaded', function(){ apply(); ui(); });
})();
