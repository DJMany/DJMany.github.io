/* djmany.jp home page — FIND ME: live map + Free Drink Find Me Game.
   Fills <div id="findme-root"></div>. Reads the public live position from the Worker (window.LIVE_API). */
(function () {
  var API = String(window.LIVE_API || '').replace(/\/+$/, '');
  var KICK = 'https://kick.com/djmany';
  var CSS = ''
    + '#findme{position:relative;padding:44px 48px 56px;max-width:1300px;margin:0 auto;font-family:"JetBrains Mono",ui-monospace,Menlo,monospace}'
    + '#findme *{box-sizing:border-box}'
    + '#fm-grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:24px;align-items:stretch}'
    + '.fm-term{border-radius:10px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.6);display:flex;flex-direction:column}'
    + '.fm-bar{height:38px;display:flex;align-items:center;padding:0 16px;gap:9px;font-size:12.5px;flex:none}'
    + '.fm-bar i{width:10px;height:10px;border-radius:50%;background:#555}'
    + '.fm-bar span{margin-left:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#fm-mapwrap{position:relative;flex:1;min-height:440px;background:#0d0a0a}'
    + '#fm-map{position:absolute;inset:0;background:#0d0a0a;z-index:1}'
    + '#fm-map .leaflet-tile-pane{filter:invert(1) hue-rotate(180deg) brightness(.82) contrast(.92) saturate(.55)}'
    + '#fm-map.leaflet-container{font:inherit;background:#0d0a0a}'
    + '#fm-map .leaflet-control-attribution{background:rgba(10,7,7,.75);color:#777;font-size:10px}'
    + '#fm-map .leaflet-control-attribution a{color:#999}'
    + '#fm-off{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;color:#999;font-size:14px;line-height:1.8;'
    +   'background:#0d0a0a linear-gradient(rgba(255,60,60,.05) 1px,transparent 1px) 0 0/100% 34px}'
    + '#fm-off b{display:block;color:#666;font-size:13px;letter-spacing:4px;font-weight:400;margin-bottom:10px}'
    + '#fm-foot{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:14px 18px;border-top:1px solid rgba(83,252,24,.2);background:rgba(10,7,7,.9);color:#999;font-size:13px}'
    + '#fm-foot b{color:#f2f2f2;font-weight:400}'
    + '#fm-foot[hidden]{display:none}'
    + '#__bundler_err{display:none!important}'   /* a failed map tile must not pop the page's debug box */
    + '.fm-btn{display:inline-flex;align-items:center;gap:8px;background:#53fc18;color:#0a0a0a!important;font-weight:700;font-size:13px;letter-spacing:1px;padding:10px 18px;border-radius:6px;text-decoration:none;white-space:nowrap}'
    + '.fm-btn.line{background:transparent;color:#53fc18!important;border:1px solid rgba(83,252,24,.5)}'
    + '.fm-dot{width:20px;height:20px;border-radius:50%;background:#53fc18;border:3px solid #060303;box-shadow:0 0 0 2px #53fc18,0 0 18px #53fc18;position:relative}'
    + '.fm-dot:after{content:"";position:absolute;inset:-5px;border-radius:50%;border:2px solid #53fc18;animation:fmPing 2s ease-out infinite}'
    + '.fm-dot.stale{background:#777;box-shadow:0 0 0 2px #777}.fm-dot.stale:after{display:none}'
    + '@keyframes fmPing{from{transform:scale(1);opacity:.8}to{transform:scale(3.4);opacity:0}}'
    + '#fm-photo{display:block;width:100%;height:230px;object-fit:cover;object-position:center 42%;border-bottom:1px solid rgba(238,32,32,.2)}'
    + '#fm-award{padding:26px 28px 28px;color:#999;font-size:14.5px;line-height:1.75;flex:1}'
    + '#fm-award h3{margin:0 0 4px;font-family:"Space Grotesk",sans-serif;font-weight:700;font-size:30px;line-height:1.1;color:#f2f2f2;text-shadow:0 0 30px rgba(238,32,32,.35)}'
    + '#fm-award .jp{color:#777}'
    + '#fm-award ul{list-style:none;margin:16px 0 0;padding:14px 0 0;border-top:1px solid rgba(238,32,32,.2);font-size:13px;line-height:1.9}'
    + '#fm-award li:before{content:"> ";color:#ee2020}'
    + '#fm-award li span{color:#666}'
    + '@media (max-width:1400px){#nav-links [data-sub]{display:none!important}}'
    + '@media (max-width:900px){#fm-grid{grid-template-columns:1fr}#fm-mapwrap{min-height:360px}}'
    + '@media (max-width:640px){#findme{padding:28px 20px 40px}#fm-mapwrap{min-height:320px}#fm-photo{height:210px}#fm-award{padding:22px 20px}#fm-award h3{font-size:26px}}'
    + '@media (prefers-reduced-motion:reduce){.fm-dot:after{animation:none}}';

  var HTML = ''
    + '<div style="display:flex;align-items:center;gap:14px;margin-bottom:24px;flex-wrap:wrap">'
    +   '<div style="color:#53fc18;font-size:13px;letter-spacing:4px">// FIND ME — 現在地 🇯🇵</div>'
    +   '<div id="fm-led" style="width:9px;height:9px;border-radius:50%;background:#666"></div>'
    +   '<span id="fm-state" style="color:#666;font-size:13px;font-weight:700;letter-spacing:1px">CHECKING / 確認中…</span>'
    + '</div>'
    + '<div id="fm-grid">'
    +   '<div class="fm-term" id="fm-term" style="background:#000;border:1px solid rgba(238,32,32,.35)">'
    +     '<div class="fm-bar" style="background:rgba(11,17,8,.9);border-bottom:1px solid rgba(83,252,24,.25)"><i id="fm-bardot"></i><i></i><i></i><span style="color:#8fae7c">live_location.log — 現在地トラッカー</span></div>'
    +     '<div id="fm-mapwrap"><div id="fm-map"></div>'
    +       '<div id="fm-off"><b>TRACKER OFFLINE / 追跡オフ</b>No signal right now. The map comes back when my phone checks in.<br><span style="color:#666">現在位置情報なし。スマホが位置を送ると表示されます。</span>'
    +       '<a class="fm-btn line" style="margin-top:18px" href="' + KICK + '" target="_blank" rel="noopener">WATCH ON KICK →</a></div>'
    +     '</div>'
    +     '<div id="fm-foot" hidden><div>UPDATED / 更新: <b id="fm-upd">—</b></div><span id="fm-area" hidden style="color:#666">AREA ONLY / エリアのみ表示</span><a class="fm-btn" id="fm-gmaps" target="_blank" rel="noopener">OPEN IN GOOGLE MAPS →</a></div>'
    +   '</div>'
    +   '<div class="fm-term" style="background:rgba(14,9,9,.7);border:1px solid rgba(238,32,32,.25)">'
    +     '<div class="fm-bar" style="background:rgba(22,11,11,.9);border-bottom:1px solid rgba(238,32,32,.2)"><i style="background:#ee2020"></i><i></i><i></i><span style="color:#999">./find-me --game</span></div>'
    +     '<img id="fm-photo" src="/live/drink.jpg" alt="DJ Many pouring a drink at a bar" loading="lazy">'
    +     '<div id="fm-award">'
    +       '<div style="color:#ee2020;font-size:12px;letter-spacing:4px;margin-bottom:12px">🍺 FREE DRINK FIND ME GAME</div>'
    +       '<h3>FIND ME,<br>DRINK FREE.</h3>'
    +       '<div class="jp" style="font-size:15px;margin-bottom:14px">見つけたら一杯おごります。</div>'
    +       'Track me down in person while the map is <span style="color:#53fc18">LIVE</span> and your first drink is on me.'
    +       '<div class="jp">マップがLIVEの間に会いに来てくれたら、最初の一杯は僕のおごり。</div>'
    +       '<ul>'
    +         '<li>20+ only. ID will be checked. <span>20歳以上限定・年齢確認します</span></li>'
    +         '<li>Liquor only. No soft drinks. <span>お酒のみ・ソフトドリンク不可</span></li>'
    +         '<li>One drink per person. <span>お一人様一杯</span></li>'
    +         '<li>Drink price cap: ¥1,000 per person. <span>お一人様1,000円まで</span></li>'
    +         '<li>Say “DJMany.jp sent me.” <span>合言葉は「DJMany.jp」</span></li>'
    +       '</ul>'
    +     '</div>'
    +   '</div>'
    + '</div>';

  var map = null, marker = null, ring = null, wasFuzzy = null, follow = true, data = null, skew = 0, leafletLoading = null, timer = null;

  function $(id) { return document.getElementById(id); }

  function loadLeaflet() {
    if (window.L) return Promise.resolve();
    if (leafletLoading) return leafletLoading;
    leafletLoading = new Promise(function (ok, fail) {
      var l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(l);
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      s.onload = ok; s.onerror = function () { leafletLoading = null; fail(); }; document.head.appendChild(s);
    });
    return leafletLoading;
  }

  function ago(ms) {
    var s = Math.round(ms / 1000);
    if (s < 20) return 'just now / たった今';
    if (s < 90) return s + ' sec ago / ' + s + '秒前';
    var m = Math.round(s / 60);
    if (m < 90) return m + ' min ago / ' + m + '分前';
    var h = Math.round(m / 60); return h + ' hr ago / ' + h + '時間前';
  }

  function setState(live, stale) {
    var c = live ? (stale ? '#ff6b3d' : '#53fc18') : '#666';
    $('fm-led').style.background = c;
    $('fm-led').style.animation = live && !stale ? 'kickPulse 1.8s infinite' : 'none';
    $('fm-state').style.color = c;
    var fz = live && data && data.fuzzy;
    $('fm-state').textContent = live ? (stale ? 'LAST SEEN / 最終確認' : (fz ? 'IN THIS AREA / このエリア内' : 'LIVE NOW / 追跡中')) : 'OFFLINE / オフライン';
    $('fm-gmaps').style.display = fz ? 'none' : '';
    $('fm-area').hidden = !fz;
    $('fm-bardot').style.background = live ? '#53fc18' : '#555';
    $('fm-term').style.borderColor = live ? 'rgba(83,252,24,.45)' : 'rgba(238,32,32,.35)';
    $('fm-off').style.display = live ? 'none' : 'flex';
    $('fm-foot').hidden = !live;
  }

  function paint() {
    if (!data || !data.live || data.lat == null) return setState(false);
    var now = Date.now() + skew;
    if (now >= data.expires) { data = null; return setState(false); }
    var age = now - data.updated, stale = age > 240000;
    setState(true, stale);
    $('fm-upd').textContent = ago(age);
    if (marker && marker.getElement()) marker.getElement().firstChild.className = 'fm-dot' + (stale ? ' stale' : '');
  }

  function show(d) {
    data = d; skew = d.now - Date.now();
    if (!d.live || d.lat == null) { paint(); return; }
    loadLeaflet().then(function () {
      var ll = [d.lat, d.lng], el = $('fm-map');
      if (!el) return;
      if (!map || map.getContainer() !== el) {          // first time, or the page re-drew the section
        wasFuzzy = null;
        map = L.map(el, { zoomControl: true, scrollWheelZoom: false }).setView(ll, 16);
        map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
        map.on('dragstart', function () { follow = false; });
        marker = L.marker(ll, { interactive: false, icon: L.divIcon({ className: '', html: '<div class="fm-dot"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);
        ring = L.circle(ll, { radius: d.acc || 0, color: '#53fc18', weight: 1, opacity: .5, fillOpacity: .08, interactive: false }).addTo(map);
      } else {
        marker.setLatLng(ll); ring.setLatLng(ll); ring.setRadius(d.acc || 0);
        if (follow) map.panTo(ll);
      }
      // Inside a privacy zone the server only gives an area: show the circle, not a dot.
      var fz = !!d.fuzzy;
      if (marker.getElement()) marker.getElement().style.display = fz ? 'none' : '';
      ring.setStyle({ weight: fz ? 2 : 1, fillOpacity: fz ? .14 : .08 });
      if (fz !== wasFuzzy) {
        if (fz) map.fitBounds(ring.getBounds(), { padding: [24, 24] }); else map.setView(ll, 16);
        wasFuzzy = fz;
      }
      $('fm-gmaps').href = 'https://www.google.com/maps/search/?api=1&query=' + d.lat.toFixed(6) + ',' + d.lng.toFixed(6);
      paint();
      setTimeout(function () { if (map) map.invalidateSize(); }, 60);
    }).catch(paint);
  }

  function poll() {
    if (document.hidden || !$('fm-map')) return;
    fetch(API + '/api/live', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(show)
      .catch(function () { if (!data) setState(false); });
  }

  function mount(root) {
    if (!$('fm-style')) { var st = document.createElement('style'); st.id = 'fm-style'; st.textContent = CSS; document.head.appendChild(st); }
    root.innerHTML = '<div id="findme">' + HTML + '</div>';
    map = null; marker = null; ring = null; wasFuzzy = null;
    if (!/^https?:\/\//.test(API)) return setState(false);
    poll();
  }

  // The page draws itself after load, so wait for the placeholder; re-mount if it is ever re-drawn empty.
  setInterval(function () {
    var root = $('findme-root');
    if (root && !root.firstChild) mount(root);
  }, 500);
  timer = setInterval(function () { poll(); }, 15000);
  setInterval(paint, 5000);
  document.addEventListener('visibilitychange', poll);
})();
