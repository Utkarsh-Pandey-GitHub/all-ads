import * as icons from 'simple-icons';
import {writeFileSync} from 'node:fs';
const selection={google:'siGoogleads',meta:'siMeta',x:'siX',tiktok:'siTiktok',reddit:'siReddit',snapchat:'siSnapchat',pinterest:'siPinterest',apple:'siApple',spotify:'siSpotify',quora:'siQuora',perplexity:'siPerplexity'};
const paths=Object.fromEntries(Object.entries(selection).map(([id,name])=>[id,icons[name].path]));
writeFileSync('apps/client/theme/brand-paths.ts','// Brand paths from Simple Icons (CC0). Regenerate with scripts/generate-brand-icons.mjs.\nexport const brandPaths:Record<string,string>='+JSON.stringify(paths)+';\n');
