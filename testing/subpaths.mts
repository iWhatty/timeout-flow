// Compile the documented imports through package.json, as an ESM consumer does.
import * as root from 'timeout-flow';
import * as min from 'timeout-flow/min';
import { after } from 'timeout-flow/after';
import { every } from 'timeout-flow/every';
import { debounce } from 'timeout-flow/debounce';
import { throttle } from 'timeout-flow/throttle';
import { sleep } from 'timeout-flow/sleep';
import { retry } from 'timeout-flow/retry';
import { waitFor } from 'timeout-flow/wait-for';
import { flow } from 'timeout-flow/flow';
import { parseDuration } from 'timeout-flow/parse-duration';
import { afterRaf, everyRaf, debounceRaf, throttleRaf, waitForRaf } from 'timeout-flow/raf';

const primitives: typeof root = {
  after, every, debounce, throttle, sleep, retry, waitFor, flow, parseDuration,
  afterRaf, everyRaf, debounceRaf, throttleRaf, waitForRaf,
};
const bundled: typeof root = min;
const result: Promise<number> = retry(attempt => attempt + 1);
after(() => {}, '1s').cancel();
// @ts-expect-error A duration cannot be a boolean.
parseDuration(false);
// @ts-expect-error The after entry must not expose unrelated root exports.
import { every as wrongEntry } from 'timeout-flow/after';
