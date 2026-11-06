import { describe,it,expect } from 'vitest';
import { summarize,delta } from '../packages/analytics/src';
describe('weighted metrics',()=>{it('uses totals instead of averaging ratios',()=>{const r=summarize([{spend:100,impressions:100,clicks:10,leads:1,conversions:1,revenue:50},{spend:20,impressions:900,clicks:90,leads:9,conversions:2,revenue:190}]);expect(r.ctr).toBe(10);expect(r.cpl).toBe(12);expect(r.roas).toBe(2);});it('preserves unavailable ratios',()=>{expect(summarize([]).cpl).toBeNull();expect(delta(10,0)).toBeNull();});});
