// Writes a scenario the way the war files are kept: two-space JSON, with
// short lists of plain values (a pin, a key row) on one line.
export function format(value, indent = '') {
  const next = indent + '  ';
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    const flat = value.every((v) => v === null || typeof v !== 'object');
    const nested = value.every((v) => Array.isArray(v) && v.every((x) => x === null || typeof x !== 'object'));
    if (flat) {
      const line = '[' + value.map((v) => JSON.stringify(v)).join(', ') + ']';
      if (line.length + indent.length <= 110) return line;
    }
    if (nested && !flat) return '[\n' + value.map((v) => next + '[' + v.map((x) => JSON.stringify(x)).join(', ') + ']').join(',\n') + '\n' + indent + ']';
    return '[\n' + value.map((v) => next + format(v, next)).join(',\n') + '\n' + indent + ']';
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    if (!keys.length) return '{}';
    const small = keys.every((k) => value[k] === null || typeof value[k] !== 'object');
    if (small) {
      const line = '{ ' + keys.map((k) => JSON.stringify(k) + ': ' + JSON.stringify(value[k])).join(', ') + ' }';
      if (line.length + indent.length <= 110) return line;
    }
    return '{\n' + keys.map((k) => next + JSON.stringify(k) + ': ' + format(value[k], next)).join(',\n') + '\n' + indent + '}';
  }
  return JSON.stringify(value);
}
