// testing/node-harness.mjs
import assert from 'node:assert/strict';
import * as root from 'timeout-flow';
import * as min from 'timeout-flow/min';
import * as built from '../dist/timeout-flow.min.js';

assert.equal(min, built, 'timeout-flow/min must load the freshly built bundle');
assert.deepEqual(Object.keys(min), Object.keys(root), 'The minified entry must expose the full API');
const { after, every, debounce, flow } = min;

const outputLines = [];

function log(message) {
  console.log(message);
  outputLines.push(message);
}

const expectedLines = [
  '[after] duration-first',
  '[after] fn-first',

  '[every] duration-first 0',
  '[every] duration-first 1',
  '[every] duration-first 2',

  '[every] fn-first 0',
  '[every] fn-first 1',
  '[every] fn-first 2',

  '[debounce] A3',

  '[flow] Step 1',
  '[flow] Tick 0',
  '[flow] Tick 1',
  '[flow] Tick 2',
  '[flow] every(0) advanced',
  '[flow] Done',
];

// ---------- Phase 1: after ----------
function runAfterPhase(next) {
  after('20ms', () => log('[after] duration-first'));
  after(() => {
    log('[after] fn-first');
    next();
  }, '25ms');
}

// ---------- Phase 2: every ----------
function runEveryPhase(next) {
  let everyA = 0;
  let everyB = 0;
  every('15ms', () => {
    log(`[every] duration-first ${everyA++}`);
    if (everyA !== 3) return;
    every(() => {
      log(`[every] fn-first ${everyB++}`);
      if (everyB === 3) next();
    }, '15ms', { max: 3 });
  }, { max: 3 });
}

// ---------- Phase 3: debounce ----------
function runDebouncePhase(next) {
  const d = debounce('30ms', value => {
    log(`[debounce] ${value}`);
    next();
  });
  d('A1');
  d('A2');
  d('A3');
}

// ---------- Phase 4: flow ----------
function flowStep1() {
  log('[flow] Step 1');
}
function flowTick(i) {
  log(`[flow] Tick ${i}`);
}
function flowEveryZeroAdvanced() {
  log('[flow] every(0) advanced');
}
function flowDone() {
  log('[flow] Done');
}

function runFlowPhase() {
  flow()
    .after('40ms', flowStep1)
    .every('20ms', flowTick, { max: 3 })
    .every('20ms', flowTick, 0) // should advance immediately (no hang)
    .after('40ms', flowEveryZeroAdvanced)
    .after('40ms', flowDone)
    .start();
}

// ---------- main ----------
function main() {
  runAfterPhase(function () {
    runEveryPhase(function () {
      runDebouncePhase(runFlowPhase);
    });
  });
}

// An incomplete flow can leave no timers alive and exit without calling flowDone.
// Compare the whole transcript once timers drain, including any extra ticks.
process.once('beforeExit', () => assert.deepEqual(outputLines, expectedLines));
main();
