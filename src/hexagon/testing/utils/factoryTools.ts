import type { z } from 'zod';
import { generateMock } from '@anatine/zod-mock';
import { base, en, Faker } from '@faker-js/faker';
import { deriveReadableSeedFromTime } from '@learncraft-spanish/shared';

/**
 * The factories' own Faker, so seeding it never touches the shared `faker`
 * instance other code may use.
 */
const factoryFaker = new Faker({ locale: [en, base] });

/**
 * Seed once per object, then let zod-mock draw from the seeded Faker.
 *
 * Passing `seed` to `generateMock` instead re-seeds Faker on every nested
 * field, because zod-mock hands the same options down each recursive call.
 * Re-seeding a Mersenne Twister dominated the run time: an example from
 * shared 0.29 (vocabulary with spellings, vocabulary links) took 15–120 ms,
 * so a 150-example quiz fixture could take seconds and time tests out.
 */
function generateSeededMock<T>(schema: z.ZodType<T, any, any>): T {
  factoryFaker.seed(deriveReadableSeedFromTime(Date.now()));
  return generateMock(schema, { faker: factoryFaker }) as T;
}

export function createZodFactory<T>(schema: z.ZodType<T, any, any>) {
  return (overrides: Partial<T> = {}): T => ({
    ...generateSeededMock(schema),
    ...overrides,
  });
}

export function createZodListFactory<T>(
  schema: z.ZodType<T, any, any>,
  defaultLength = 3,
) {
  const createOne = createZodFactory(schema);
  return (count = defaultLength, overrides?: Partial<T>): T[] =>
    Array.from({ length: count }, () => createOne(overrides));
}
