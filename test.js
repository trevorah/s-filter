import { test } from 'node:test';
import assert from 'node:assert';
import sFilter from './index.js';

test('filters stream based on predicate', async () => {
  const input = [1, 2, 3, 4, 5, 6];
  const readable = ReadableStream.from(input);
  const filtered = readable.pipeThrough(sFilter(x => x % 2 === 0));
  
  const result = await Array.fromAsync(filtered);
  assert.deepStrictEqual(result, [2, 4, 6]);
});

test('supports async predicates', async () => {
  const input = ['apple', 'banana', 'cherry', 'apricot'];
  const readable = ReadableStream.from(input);
  const filtered = readable.pipeThrough(
    sFilter(async (word) => {
      await new Promise(resolve => setTimeout(resolve, 10));
      return word.startsWith('a');
    })
  );
  
  const result = await Array.fromAsync(filtered);
  assert.deepStrictEqual(result, ['apple', 'apricot']);
});

test('filters objects', async () => {
  const input = [
    { name: 'Alice', age: 25 },
    { name: 'Bob', age: 17 },
    { name: 'Charlie', age: 30 },
    { name: 'David', age: 16 }
  ];
  const readable = ReadableStream.from(input);
  const filtered = readable.pipeThrough(sFilter(person => person.age >= 18));
  
  const result = await Array.fromAsync(filtered);
  assert.deepStrictEqual(result, [
    { name: 'Alice', age: 25 },
    { name: 'Charlie', age: 30 }
  ]);
});

test('handles empty stream', async () => {
  const readable = ReadableStream.from([]);
  const filtered = readable.pipeThrough(sFilter(() => true));
  
  const result = await Array.fromAsync(filtered);
  assert.deepStrictEqual(result, []);
});

test('filters all items when predicate returns false', async () => {
  const input = [1, 2, 3, 4, 5];
  const readable = ReadableStream.from(input);
  const filtered = readable.pipeThrough(sFilter(() => false));
  
  const result = await Array.fromAsync(filtered);
  assert.deepStrictEqual(result, []);
});

test('keeps all items when predicate returns true', async () => {
  const input = [1, 2, 3, 4, 5];
  const readable = ReadableStream.from(input);
  const filtered = readable.pipeThrough(sFilter(() => true));
  
  const result = await Array.fromAsync(filtered);
  assert.deepStrictEqual(result, [1, 2, 3, 4, 5]);
});

test('propagates errors from predicate', async () => {
  const input = [1, 2, 3];
  const readable = ReadableStream.from(input);
  const filtered = readable.pipeThrough(
    sFilter(() => {
      throw new Error('Predicate error');
    })
  );
  
  await assert.rejects(
    Array.fromAsync(filtered),
    /Predicate error/
  );
});

test('throws TypeError when predicate is not a function', () => {
  assert.throws(
    () => sFilter('not a function'),
    /predicate must be a function/
  );
});

test('works with complex filtering logic', async () => {
  const input = [
    { type: 'user', active: true, name: 'Alice' },
    { type: 'user', active: false, name: 'Bob' },
    { type: 'admin', active: true, name: 'Charlie' },
    { type: 'user', active: true, name: 'David' }
  ];
  
  const readable = ReadableStream.from(input);
  const filtered = readable.pipeThrough(
    sFilter(item => item.type === 'user' && item.active)
  );
  
  const result = await Array.fromAsync(filtered);
  assert.deepStrictEqual(result, [
    { type: 'user', active: true, name: 'Alice' },
    { type: 'user', active: true, name: 'David' }
  ]);
});