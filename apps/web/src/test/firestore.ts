import { vi } from 'vitest';

/** One spy per Firestore call, so a test can say what the database returns. */
export const fs = {
  getDocs: vi.fn(),
  getDoc: vi.fn(),
  addDoc: vi.fn(),
  updateDoc: vi.fn(),
  setDoc: vi.fn(),
  deleteDoc: vi.fn(),
};

class FakeTimestamp {
  constructor(private readonly date: Date) {}
  toDate() {
    return this.date;
  }
}
export const timestamp = (iso: string) => new FakeTimestamp(new Date(iso));

/** Path-aware stand-ins for the builders, so tests can check which document or collection was used. */
export const firestoreMock = () => ({
  collection: (_db: unknown, ...path: string[]) => ({ path: path.join('/') }),
  doc: (_db: unknown, ...path: string[]) => ({ path: path.join('/') }),
  query: (ref: unknown) => ref,
  orderBy: (field: string, direction: string) => ({ field, direction }),
  serverTimestamp: () => 'SERVER_TIME',
  Timestamp: FakeTimestamp,
  getDocs: (...a: unknown[]) => fs.getDocs(...a),
  getDoc: (...a: unknown[]) => fs.getDoc(...a),
  addDoc: (...a: unknown[]) => fs.addDoc(...a),
  updateDoc: (...a: unknown[]) => fs.updateDoc(...a),
  setDoc: (...a: unknown[]) => fs.setDoc(...a),
  deleteDoc: (...a: unknown[]) => fs.deleteDoc(...a),
});

export const docSnap = (id: string, data: object) => ({ id, exists: () => true, data: () => data });
export const missingSnap = { id: 'x', exists: () => false, data: () => undefined };
export const listSnap = (docs: { id: string; data: () => object }[]) => ({ docs });
export const resetFirestore = () => {
  for (const spy of Object.values(fs)) spy.mockReset();
};
