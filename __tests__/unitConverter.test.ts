import { convertValue, UNIT_CATEGORIES } from '../src/unitConverter';

function getCategory(id: string) {
  const category = UNIT_CATEGORIES.find(item => item.id === id);
  if (!category) {
    throw new Error(`Missing unit category: ${id}`);
  }
  return category;
}

describe('unit conversions', () => {
  test('converts newly added length and temperature units', () => {
    expect(convertValue(1, getCategory('length'), 'nmi', 'm')).toBe(1852);
    expect(
      convertValue(0, getCategory('temperature'), 'c', 'rankine'),
    ).toBeCloseTo(491.67);
  });

  test('converts pressure and binary storage units', () => {
    expect(
      convertValue(1, getCategory('pressure'), 'bar', 'psi'),
    ).toBeCloseTo(14.5038, 4);
    expect(
      convertValue(1, getCategory('digital-storage'), 'gibibyte', 'byte'),
    ).toBe(1073741824);
  });

  test('all categories contain unique, valid units', () => {
    UNIT_CATEGORIES.forEach(category => {
      const ids = category.units.map(unit => unit.id);
      expect(new Set(ids).size).toBe(ids.length);
      category.units.forEach(unit => {
        expect(Number.isFinite(unit.factor)).toBe(true);
        expect(unit.factor).toBeGreaterThan(0);
        expect(unit.offset === undefined || Number.isFinite(unit.offset)).toBe(
          true,
        );
      });
    });
  });
});
