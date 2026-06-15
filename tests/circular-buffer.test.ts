import { describe, it, expect } from 'vitest';
import { CircularBuffer } from '../shared/circular-buffer';

describe('CircularBuffer', () => {
  it('stores items up to capacity', () => {
    const buf = new CircularBuffer<number>(3);
    buf.push(1); buf.push(2); buf.push(3);
    expect(buf.drain()).toEqual([1, 2, 3]);
  });

  it('overwrites oldest when full', () => {
    const buf = new CircularBuffer<number>(3);
    buf.push(1); buf.push(2); buf.push(3); buf.push(4);
    expect(buf.drain()).toEqual([2, 3, 4]);
  });

  it('reports correct size', () => {
    const buf = new CircularBuffer<number>(5);
    buf.push(1); buf.push(2);
    expect(buf.size).toBe(2);
  });

  it('clears properly', () => {
    const buf = new CircularBuffer<number>(3);
    buf.push(1); buf.push(2);
    buf.clear();
    expect(buf.size).toBe(0);
    expect(buf.drain()).toEqual([]);
  });
});
