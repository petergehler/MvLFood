import test from 'node:test';
import assert from 'node:assert/strict';
import { unavailableMenuSources } from '../menu-availability.js';
const source = { name: 'Hungry Elk', kind: 'restaurant', openingHours: { days: [1,2,3,4,5], intervals: [{start:'11:30',end:'13:30'}] } };
const feed = { sources: { elk: source }, days: [{ date: '2026-12-07', items: [] }] };
const selected = new Set(['elk']);
test('missing or expired menu shows a notice on service days', () => {
  assert.equal(unavailableMenuSources(feed,'2026-12-07',selected).length,1);
  assert.equal(unavailableMenuSources({...feed,days:[]},'2026-12-07',selected).length,1);
});
test('existing dishes do not become unavailable when filters hide them', () => {
  const data = {...feed,days:[{date:'2026-12-07',items:[{source:'elk',diet:'meat'}]}]};
  assert.equal(unavailableMenuSources(data,'2026-12-07',selected).length,0);
});
test('no notice for closed days, deselected restaurants or undated trucks', () => {
  assert.equal(unavailableMenuSources(feed,'2026-12-06',selected).length,0);
  assert.equal(unavailableMenuSources(feed,'2026-12-07',new Set()).length,0);
  assert.equal(unavailableMenuSources({...feed,sources:{elk:{...source,kind:'truck'}}},'2026-12-07',selected).length,0);
});
test('supports opening-hours rules', () => {
  const data={...feed,sources:{elk:{...source,openingHours:{rules:[{days:[1],intervals:[{start:'12:00',end:'14:00'}]}]}}}};
  assert.equal(unavailableMenuSources(data,'2026-12-07',selected)[0].intervals[0].start,'12:00');
});
