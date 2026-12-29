import {describe,it,expect,vi} from 'vitest';
import {ARTI_WAIT,waitText,watchWait} from '@/atlas/arti-wait';
describe('waiting for Arti',()=>{
 it('says Arti is thinking at once, then that the question is safe after 8 seconds without words',()=>{
  vi.useFakeTimers();
  const m={content:''},slow=vi.fn();watchWait(m,slow);
  expect(waitText(m)).toBe('Arti is thinking…');
  vi.advanceTimersByTime(7999);expect(slow).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);expect(slow).toHaveBeenCalledTimes(1);
  expect(waitText(m)).toBe('Still working. Your question is safe.');
  vi.useRealTimers();
 });
 it('stays quiet once the answer has started or the wait was stopped',()=>{
  vi.useFakeTimers();
  const a={content:''},sa=vi.fn();watchWait(a,sa);a.content='Here';
  const b={content:''},sb=vi.fn();watchWait(b,sb)();
  vi.advanceTimersByTime(ARTI_WAIT.slowAfterMs*2);
  expect(sa).not.toHaveBeenCalled();expect(sb).not.toHaveBeenCalled();
  vi.useRealTimers();
 });
});
