'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  extractScaleFacts,
  isConsistentWithFacts,
  buildVerifiedGuidance
} = require('../server/tutor');

test('Tutor AI: mengambil angka skala dan jarak dari soal terbaru secara tepat', () => {
  const facts = extractScaleFacts([
    { role: 'user', content: 'Sebelumnya skala 1:200 dan jarak pada peta 3 cm.' },
    { role: 'assistant', content: 'Baik.' },
    { role: 'user', content: 'Jelaskan jarak sebenarnya jika skala peta 1:100 dan jarak pada peta 5 cm.' }
  ]);
  assert.ok(facts);
  assert.equal(facts.denominator, 100);
  assert.equal(facts.distance, 5);
  assert.equal(facts.unit, 'cm');
  assert.equal(facts.actualCm, 500);
});

test('Tutor AI: mengenali jawaban yang mengganti angka soal sebagai tidak konsisten', () => {
  const facts = extractScaleFacts([
    { role: 'user', content: 'Skala peta 1:100 dan jarak pada peta 5 cm. Hitung jarak sebenarnya.' }
  ]);
  assert.equal(isConsistentWithFacts('Jarak sebenarnya = 3 cm × 200 = 600 cm.', facts), false);
  assert.equal(isConsistentWithFacts('Data: 5 cm, skala 1:100. Hasil 500 cm.', facts), true);
});

test('Tutor AI: panduan aman memakai angka dan satuan yang benar', () => {
  const facts = extractScaleFacts([
    { role: 'user', content: 'Skala 1:100, jarak pada peta 5 cm.' }
  ]);
  const reply = buildVerifiedGuidance(facts);
  assert.match(reply, /5\\,\\text\{cm\}/);
  assert.match(reply, /\\times 100/);
  assert.match(reply, /Berapa hasilnya/);
  assert.doesNotMatch(reply, /3\\,\\text\{cm\}/);
});

test('Tutor AI: jawaban Gemini yang mengubah angka soal diganti dengan panduan terverifikasi', async () => {
  const { makeTutor } = require('../server/tutor');
  const originalFetch = global.fetch;
  let requestBody;
  global.fetch = async (_url, options) => {
    requestBody = JSON.parse(options.body);
    return {
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Jarak sebenarnya = 3 cm × 200 = 600 cm.' }] } }]
      })
    };
  };
  try {
    const tutor = makeTutor({ GEMINI_API_KEY: 'test-key', GEMINI_MODEL: 'test-model' });
    const reply = await tutor([
      { role: 'user', content: 'Jelaskan jarak sebenarnya jika skala peta 1:100 dan jarak pada peta 5 cm.' }
    ]);
    assert.match(requestBody.systemInstruction.parts[0].text, /Jarak pada peta: 5 cm/);
    assert.match(reply, /5\\,\\text\{cm\}/);
    assert.match(reply, /\\times 100/);
    assert.match(reply, /Berapa hasilnya/);
    assert.doesNotMatch(reply, /3\\,\\text\{cm\}/);
  } finally {
    global.fetch = originalFetch;
  }
});

test('Tutor AI: jawaban lanjutan tidak dipaksa mengulang semua angka soal', async () => {
  const { makeTutor } = require('../server/tutor');
  const originalFetch = global.fetch;
  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      candidates: [{ content: { parts: [{ text: 'Betul, 500 cm sama dengan 5 m.' }] } }]
    })
  });
  try {
    const tutor = makeTutor({ GEMINI_API_KEY: 'test-key', GEMINI_MODEL: 'test-model' });
    const reply = await tutor([
      { role: 'user', content: 'Jelaskan jarak sebenarnya jika skala peta 1:100 dan jarak pada peta 5 cm.' },
      { role: 'assistant', content: 'Coba hitung 5 × 100.' },
      { role: 'user', content: '500 cm' }
    ]);
    assert.equal(reply, 'Betul, 500 cm sama dengan 5 m.');
  } finally {
    global.fetch = originalFetch;
  }
});
