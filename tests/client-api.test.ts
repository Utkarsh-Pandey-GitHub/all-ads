import {afterEach,expect,it,vi} from 'vitest';
vi.mock('react-native',()=>({Platform:{OS:'android'}}));
vi.mock('expo-secure-store',()=>({getItemAsync:vi.fn(),setItemAsync:vi.fn(),deleteItemAsync:vi.fn()}));
import {api} from '../apps/client/services/api';

afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();});
it('sends native login requests without AbortSignal.timeout and clears the timer',async()=>{
 vi.useFakeTimers();vi.stubGlobal('AbortSignal',{});
 const fetcher=vi.fn().mockResolvedValue(new Response('{"token":"fixture"}'));vi.stubGlobal('fetch',fetcher);
 expect(await api('auth/login','POST',{email:'fixture@example.com',password:'fixture-password'})).toEqual({token:'fixture'});
 const [url,options]=fetcher.mock.calls[0];expect(url).toContain('/auth/login');expect(JSON.parse(options.body).email).toBe('fixture@example.com');expect(options.signal.aborted).toBe(false);expect(vi.getTimerCount()).toBe(0);
});
it.each([['auth/login',60000],['live-connections/fixture/report',120000]])('aborts %s after its deadline and clears the timer',async(path,deadline)=>{
 vi.useFakeTimers();let signal:AbortSignal|undefined;
 vi.stubGlobal('fetch',vi.fn((_url,options)=>new Promise((_resolve,reject)=>{signal=options.signal;signal!.addEventListener('abort',()=>reject(new Error('Aborted')));}))); 
 const pending=expect(api(path)).rejects.toThrow('Request timed out');
 await vi.advanceTimersByTimeAsync(deadline-1);expect(signal?.aborted).toBe(false);
 await vi.advanceTimersByTimeAsync(1);await pending;expect(signal?.aborted).toBe(true);expect(vi.getTimerCount()).toBe(0);
});
it('preserves API errors and clears its timer on failure',async()=>{
 vi.useFakeTimers();vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('{"error":"Invalid credentials"}',{status:401})));
 await expect(api('auth/login','POST',{})).rejects.toThrow('Invalid credentials');expect(vi.getTimerCount()).toBe(0);
});
