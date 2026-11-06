import {afterEach,expect,it,vi} from 'vitest';
vi.mock('react-native',()=>({Platform:{OS:'web'}}));
vi.mock('expo-secure-store',()=>({}));
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();vi.resetModules();});
it('does not send a hosted web login to the visitor localhost when no public API exists',async()=>{
 vi.stubEnv('EXPO_PUBLIC_API_URL','');vi.stubGlobal('location',{hostname:'adops.vercel.app'});
 const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
 const {api,base}=await import('../apps/client/services/api');
 expect(base).toBe('/api/v1');await expect(api('auth/login','POST',{})).rejects.toThrow('hosted API connection');expect(fetcher).not.toHaveBeenCalled();
});
it('uses the configured public API for hosted web requests',async()=>{
 vi.stubEnv('EXPO_PUBLIC_API_URL','https://api.example.com/api/v1');vi.stubGlobal('location',{hostname:'adops.vercel.app'});
 const fetcher=vi.fn().mockResolvedValue(new Response('{"token":"fixture"}'));vi.stubGlobal('fetch',fetcher);
 const {api}=await import('../apps/client/services/api');await api('auth/login','POST',{});
 expect(fetcher.mock.calls[0][0]).toBe('https://api.example.com/api/v1/auth/login');
});
