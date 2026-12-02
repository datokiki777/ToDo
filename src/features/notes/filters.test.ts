import { describe, expect, it } from 'vitest';
import { parseGroupId } from './filters';

describe('the remembered group', () => {
  it('a saved group id is kept', () => {
    expect(parseGroupId('g-1')).toBe('g-1');
  });
  it('anything else means all groups', () => {
    expect(parseGroupId(null)).toBeNull();
    expect(parseGroupId(undefined)).toBeNull();
    expect(parseGroupId('')).toBeNull();
    expect(parseGroupId(5)).toBeNull();
  });
});
