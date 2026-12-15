import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.js';

test('the Logos page is unpublished while packaged assets remain unchanged', async ({
  request,
}) => {
  for (const name of ['cods-logo.svg', 'NOTICE.md']) {
    expect(
      readFileSync(`packages/colorado-design-system/dist/logos/${name}`),
    ).toEqual(
      readFileSync(`packages/colorado-design-system/src/assets/logos/${name}`),
    );
  }
  const response = await request.get('/logos/');
  expect(response.status()).toBe(404);
});
