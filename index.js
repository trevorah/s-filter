export default function sFilter(predicate) {
  if (typeof predicate !== 'function') {
    throw new TypeError('predicate must be a function');
  }

  return new TransformStream({
    async transform(chunk, controller) {
      try {
        const shouldInclude = await predicate(chunk);
        if (shouldInclude) {
          controller.enqueue(chunk);
        }
      } catch (error) {
        controller.error(error);
      }
    }
  });
}