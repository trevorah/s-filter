# s-filter

Filter items in a stream

## Installation

```bash
npm install s-filter
```

## Usage

```javascript
import sFilter from 's-filter';

const input = [1, 2, 3, 4, 5, 6];
const readable = ReadableStream.from(input);
const filtered = readable.pipeThrough(sFilter(x => x % 2 === 0));

const result = await Array.fromAsync(filtered);
console.log(result); // [2, 4, 6]
```

### Async predicates

```javascript
const words = ['apple', 'banana', 'cherry', 'apricot'];
const readable = ReadableStream.from(words);
const filtered = readable.pipeThrough(
  sFilter(async (word) => {
    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 10));
    return word.startsWith('a');
  })
);

const result = await Array.fromAsync(filtered);
console.log(result); // ['apple', 'apricot']
```

### Filtering objects

```javascript
const users = [
  { name: 'Alice', age: 25 },
  { name: 'Bob', age: 17 },
  { name: 'Charlie', age: 30 }
];

const readable = ReadableStream.from(users);
const filtered = readable.pipeThrough(sFilter(user => user.age >= 18));

const result = await Array.fromAsync(filtered);
console.log(result); // [{ name: 'Alice', age: 25 }, { name: 'Charlie', age: 30 }]
```

## API

### `sFilter(predicate)`

Creates a TransformStream that filters chunks based on a predicate function.

- `predicate` - A function that receives each chunk and returns a boolean (or Promise resolving to a boolean) indicating whether the chunk should be included in the output stream
  - Return `true` to include the chunk
  - Return `false` to exclude the chunk

Returns a `TransformStream<T, T>` that can be used with `pipeThrough()`.