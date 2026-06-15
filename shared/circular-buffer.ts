export class CircularBuffer<T> {
  private buffer: (T | undefined)[];
  private head = 0;
  private _size = 0;

  constructor(private capacity: number) {
    this.buffer = new Array(capacity);
  }

  get size(): number {
    return this._size;
  }

  push(item: T): void {
    this.buffer[this.head] = item;
    this.head = (this.head + 1) % this.capacity;
    this._size = Math.min(this._size + 1, this.capacity);
  }

  drain(): T[] {
    const items: T[] = [];
    const start = (this.head - this._size + this.capacity) % this.capacity;
    for (let i = 0; i < this._size; i++) {
      items.push(this.buffer[(start + i) % this.capacity] as T);
    }
    return items;
  }

  clear(): void {
    this.buffer = new Array(this.capacity);
    this.head = 0;
    this._size = 0;
  }
}
