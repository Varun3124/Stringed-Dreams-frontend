import { readAdminCache, saveAdminCache, clearAdminCache } from './adminCache';

afterEach(() => localStorage.clear());

test('returns what was saved until it is cleared', () => {
  expect(readAdminCache()).toBeNull();
  saveAdminCache([{ _id: '1', notes: 'x' }], []);
  expect(readAdminCache()).toEqual({ products: [{ _id: '1', notes: 'x' }], categories: [] });
  clearAdminCache();
  expect(readAdminCache()).toBeNull();
});

test('ignores damaged data', () => {
  localStorage.setItem('sd:admin:v1', '{oops');
  expect(readAdminCache()).toBeNull();
  localStorage.setItem('sd:admin:v1', '{"products":1}');
  expect(readAdminCache()).toBeNull();
});
