import { SimpleFaker } from '@faker-js/faker';
import {
  createZodFactory,
  createZodListFactory,
} from '@testing/utils/factoryTools';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const nestedSchema = z.object({
  id: z.number(),
  name: z.string(),
  items: z.array(
    z.object({
      id: z.number(),
      value: z.string(),
      tags: z.array(z.string()),
    }),
  ),
});

describe('createZodFactory', () => {
  it('seeds Faker once per object, not once per nested field', () => {
    const seed = vi.spyOn(SimpleFaker.prototype, 'seed');

    createZodFactory(nestedSchema)();

    expect(seed).toHaveBeenCalledTimes(1);
  });

  it('generates the same object for the same time window', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_797_000_000_000);
    const createOne = createZodFactory(nestedSchema);

    expect(createOne()).toEqual(createOne());
  });

  it('applies overrides over the generated values', () => {
    const created = createZodFactory(nestedSchema)({ name: 'override' });

    expect(created.name).toBe('override');
    expect(nestedSchema.safeParse(created).success).toBe(true);
  });
});

describe('createZodListFactory', () => {
  it('creates the requested count, seeding once per item', () => {
    const seed = vi.spyOn(SimpleFaker.prototype, 'seed');

    const list = createZodListFactory(nestedSchema)(5);

    expect(list).toHaveLength(5);
    expect(seed).toHaveBeenCalledTimes(5);
  });
});
