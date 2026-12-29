// A new plan is computed every time, even when generations repeat.
// Existing send/receive code owns the packet format, storage and verification.
import {fastRequest} from './fast.mjs';
import {send,receive} from './grid.mjs';

export function upgrade(engine,b,old,a,method='grid') {
  const plan = method==='grid' ? fastRequest(engine,b,a) : undefined;
  const full = method==='full';
  const packet = send(engine,b,a,full?'full':'reuse',plan);
  const {pages,...metrics} = receive(b,old,a,packet,full);
  return {pages,metrics,packet};
}
