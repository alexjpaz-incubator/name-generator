import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ADJECTIVES, PEOPLE, formatName, makeBatch, makeName, randomBelow } from '../public/names.js';

const read = (file) => readFileSync(new URL(`../public/${file}`, import.meta.url), 'utf8');

test('words are plain lowercase and never listed twice', () => {
  for (const words of [ADJECTIVES, PEOPLE.map((p) => p.name)]) {
    assert.ok(words.length > 100);
    assert.equal(new Set(words).size, words.length);
    for (const word of words) assert.match(word, /^[a-z]+$/);
  }
});

test('every person has a one-sentence fact', () => {
  for (const { name, fact } of PEOPLE) assert.match(fact ?? '', /^\p{Lu}.+\.$/u, name);
});

test('names look like Docker names by default', () => {
  for (let i = 0; i < 500; i++) assert.match(formatName(makeName()), /^[a-z]+_[a-z]+$/);
});

test('separator and number', () => {
  const name = { adjective: 'sleepy', person: { name: 'turing' }, number: 7 };
  assert.equal(formatName(name), 'sleepy_turing');
  assert.equal(formatName(name, { separator: '-', digits: true }), 'sleepy-turing-07');
  assert.equal(formatName(name, { separator: '' }), 'sleepyturing');
});

test('same first letter', () => {
  for (let i = 0; i < 500; i++) {
    const { adjective, person } = makeName({ match: true });
    assert.equal(adjective[0], person.name[0]);
  }
});

test('a batch has no repeats', () => {
  assert.equal(new Set(makeBatch(200).map((n) => formatName(n))).size, 200);
});

test('randomBelow covers the range and stays inside it', () => {
  const seen = new Set(Array.from({ length: 2000 }, () => randomBelow(7)));
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4, 5, 6]);
});

test('every element app.js looks up is on the page', () => {
  const html = read('index.html');
  const ids = new Set([...read('app.js').matchAll(/\$\('([a-z]+)'\)/g)].map((m) => m[1]));
  assert.ok(ids.size > 10);
  for (const id of ids) assert.ok(html.includes(`id="${id}"`), `#${id} is missing`);
});
