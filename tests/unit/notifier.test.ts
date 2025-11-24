import { registerSocket, unregisterSocket, getSocket } from '../../src/notifier';

test('register and get socket', () => {
  const fake = { send: () => {} } as any;
  registerSocket('o1', fake);
  const s = getSocket('o1');
  expect(s).toBeDefined();
  unregisterSocket('o1');
  const s2 = getSocket('o1');
  expect(s2).toBeUndefined();
});
