export default function sFilter<T, U extends T>(
  predicate: (chunk: T) => chunk is U
): TransformStream<T, U>;