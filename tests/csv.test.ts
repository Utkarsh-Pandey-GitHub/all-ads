import {it,expect} from 'vitest';
import {parseCampaignCsv} from '../packages/analytics/src/csv';
it('handles quoted CSV and preserves unavailable outcomes',()=>{const rows=parseCampaignCsv('date,campaign_id,spend,impressions,clicks\r\n2026-11-01,"launch, one",2.5,100,4');expect(rows[0].campaignId).toBe('launch, one');expect(rows[0].leads).toBeNull();expect(rows[0].spend).toBe(2.5);});
it('rejects missing metrics, malformed quotes and negative spend',()=>{expect(()=>parseCampaignCsv('date,campaign_id,spend,impressions,clicks\n2026-11-01,a,,100,4')).toThrow('spend is required');expect(()=>parseCampaignCsv('date,campaign_id,spend,impressions,clicks\n2026-11-01,a,-4,100,4')).toThrow('nonnegative');expect(()=>parseCampaignCsv('date,"campaign_id')).toThrow('quote');});
