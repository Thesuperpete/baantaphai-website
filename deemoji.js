/* Public pages show one line-icon set instead of emoji. Saved admin content still contains emoji, so this cleans
   what is on screen (never the saved data): an emoji next to words is removed, an emoji standing alone as an icon
   becomes the matching Font Awesome icon (unknown ones stay). Admin editors and form controls are left alone.
   Loaded after i18n.js/app.js so translation (whose keys contain emoji) happens first. */
(function (root) {
  // true emoji only: text symbols such as ★ ✓ → ฿ © stay
  var RX = /(?:[\u{1F000}-\u{1FAFF}]|\p{Emoji_Presentation}|\p{Extended_Pictographic}️|[⛩⚠☀☁✈✉✏❤♨⛱])[️\u{1F3FB}-\u{1F3FF}]*(?:‍\p{Extended_Pictographic}[️\u{1F3FB}-\u{1F3FF}]*)*/gu;

  var ICON = {
    '☕': 'mug-hot', '🍵': 'mug-hot', '🌿': 'leaf', '🍃': 'leaf', '🌳': 'tree', '🌸': 'seedling', '🎂': 'cake-candles',
    '🛶': 'sailboat', '🚣': 'sailboat', '🚲': 'bicycle', '🚴': 'bicycle', '🍳': 'utensils', '🍽': 'utensils', '🍲': 'bowl-food',
    '🍱': 'bowl-food', '🌊': 'water', '🏡': 'house', '🏠': 'house', '⛩': 'torii-gate', '📸': 'camera', '📷': 'camera',
    '🎋': 'scroll', '💡': 'lightbulb', '⭐': 'star', '🌟': 'star', '✨': 'star', '📞': 'phone', '💬': 'comment', '🐾': 'paw',
    '🐶': 'dog', '🐱': 'cat', '🦁': 'paw', '🔥': 'fire', '🎁': 'gift', '✅': 'circle-check', '📍': 'location-dot', '🗺': 'map',
    '📅': 'calendar-days', '👥': 'user-group', '🛏': 'bed', '🚗': 'car', '📶': 'wifi', '🎣': 'fish', '🐟': 'fish',
    '🌅': 'sun', '☀': 'sun', '🌙': 'moon', '⛅': 'cloud-sun', '🌤': 'cloud-sun', '🌧': 'cloud-rain', '⚠': 'triangle-exclamation',
    '🎟': 'ticket', '🕒': 'clock', '🛒': 'cart-shopping', '🥩': 'drumstick-bite', '🪷': 'spa'
  };

  function stripEmoji(s) {
    var out = s.replace(RX, '');
    if (out === s) return s;
    out = out.replace(/ {2,}/g, ' ');
    RX.lastIndex = 0;
    return s.search(RX) === 0 ? out.replace(/^\s+/, '') : out;
  }

  function iconFor(s) {
    var m = s.match(RX);
    return m ? ICON[m[0].replace(/️/g, '')] || null : null;
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { stripEmoji: stripEmoji, iconFor: iconFor }; return; }

  var SKIP = 'script,style,textarea,select,option,[data-keep-emoji],[id^="edit"],[id^="manage"],#adminBar,#adminToolsPanel,#publishModal,#adminPinModal,[id$="AdminTrigger"],[id$="AdminTriggers"],#previewModeFloatingBar,.modal-admin-only,.extra-admin,.hero-edit-btn';

  function clean(n) {
    var v = n.nodeValue, p = n.parentElement;
    if (!v || !p) return;
    var r = stripEmoji(v);
    if (r === v || p.closest(SKIP)) return;
    if (typeof isAdminMode !== 'undefined' && isAdminMode) return;
    if (r.trim()) { n.nodeValue = r; return; }
    var prev = n.previousElementSibling;
    if (prev && prev.tagName === 'I') { n.nodeValue = r; return; }   // already has an icon beside it
    var name = iconFor(v);
    if (!name) return;
    var i = document.createElement('i');
    i.className = 'fa-solid fa-' + name + ' ico';
    i.setAttribute('aria-hidden', 'true');
    p.replaceChild(i, n);
  }

  function walk(node) {
    if (node.nodeType === 3) { clean(node); return; }
    if (node.nodeType !== 1) return;
    var w = document.createTreeWalker(node, 4), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(clean);
  }

  walk(document.body);
  new MutationObserver(function (recs) {
    recs.forEach(function (r) {
      if (r.type === 'characterData') clean(r.target);
      else r.addedNodes.forEach(walk);
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})(typeof window !== 'undefined' ? window : globalThis);
