import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { stripEmoji, iconFor } = createRequire(import.meta.url)('../../deemoji.js');

test('removes emoji next to words, keeps the words and their spacing', () => {
  assert.equal(stripEmoji('☕คาเฟ่ & อาหารริมน้ำ'), 'คาเฟ่ & อาหารริมน้ำ');
  assert.equal(stripEmoji('⭐ อาหารและเครื่องดื่ม'), 'อาหารและเครื่องดื่ม');
  assert.equal(stripEmoji(' 🌤️ อ.ท่าเรือ 30°C '), ' อ.ท่าเรือ 30°C ');
  assert.equal(stripEmoji('ครอบครัว 👨‍👩‍👧 พักได้'), 'ครอบครัว พักได้');
});

test('leaves text symbols, prices and digits alone', () => {
  for (const s of ['★★★★★ ✓ ✕ → • ฿1,200 © 2026 ®', 'Wi-Fi 100% #1 *', 'ดูรายละเอียด ➜']) assert.equal(stripEmoji(s), s);
});

test('same result when called repeatedly (global regex state)', () => {
  assert.equal(stripEmoji('🛶 พายเรือ'), 'พายเรือ');
  assert.equal(stripEmoji('🛶 พายเรือ'), 'พายเรือ');
});

test('maps a lone emoji to an icon name, with or without variation selector', () => {
  assert.equal(iconFor('⛩️'), 'torii-gate');
  assert.equal(iconFor(' ☕ '), 'mug-hot');
  assert.equal(iconFor('🦄'), null);
});
