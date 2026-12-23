/** Long screen recordings: when a stuck screen picture counts as stuck (npm test). */
import './_env'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { StallWatch } from '../src/lib/screenrelay'

test('a live picture is never repaired; 6 s with no picture is', () => {
  const w = new StallWatch()
  assert.equal(w.check(-1, 0), false, 'capture still starting')
  for (let t = 0; t < 30000; t += 1000) assert.equal(w.check(40, t), false)
  assert.equal(w.check(3000, 31000), false)
  assert.equal(w.check(6000, 34000), true)
})

test('no second repair while one runs, and the wait doubles after each (up to a minute)', () => {
  const w = new StallWatch()
  assert.equal(w.check(7000, 0), true)
  w.start()
  assert.equal(w.check(9000, 1000), false)
  w.done()
  assert.equal(w.limit, 12000)
  assert.equal(w.check(9000, 2000), false)
  assert.equal(w.check(12000, 5000), true)
  w.start(); w.done(); w.start(); w.done(); w.start(); w.done(); w.start(); w.done()
  assert.equal(w.limit, 60000)
})

test('the wait goes back to 6 s once pictures flow for a minute', () => {
  const w = new StallWatch()
  w.start(); w.done()
  assert.equal(w.limit, 12000)
  w.check(30, 0)
  w.check(30, 30000)
  assert.equal(w.limit, 12000)
  w.check(30, 61000)
  assert.equal(w.limit, 6000)
})
