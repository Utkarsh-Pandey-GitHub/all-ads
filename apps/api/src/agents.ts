import { z } from 'zod';
import { configured,generate,decide } from './ai/openrouter';
import type { Business } from '../../../packages/types/src';
const output=z.object({description:z.string().min(1).max(6000),audience:z.string().min(1).max(3000),positioning:z.string().min(1).max(3000)});
export async function understand(name:string,description:string) {
 if(!configured()) return {description, audience:'Assumption: customers who experience the problem described above. Review before approval.',positioning:`Help customers achieve their goals with ${name}. Validate this positioning with customer interviews.`,mode:'demo' as const};
 const result=await generate('Analyze the provided business description. Return description, audience, positioning strings. Label inferred claims as assumptions. No website has been retrieved.',{name,description},output);
 return {...result.data,model:result.model,mode:'ai' as const};
}
export async function recommendStrategy(business:Business,analysis?:unknown){
 if(!configured())return {mode:'demo' as const,positioning:`Test benefit-led messaging for ${business.name}. Validate demand with a small learning budget.`,channels:[{platform:'google' as const,share:60,reason:'Demo hypothesis: capture search intent.'},{platform:'meta' as const,share:40,reason:'Demo hypothesis: test visual messaging.'}],assumptions:['Demo strategy template; no competitor research performed.','Allocation is a hypothesis, not a performance forecast.']};
 const decision=await decide({description:business.description,audience:business.audience,analysis},'Choose the most appropriate initial paid channel based on the supplied business evidence. Choose review if evidence is insufficient.',{google:'Existing search intent for an identifiable product or service.',meta:'Visual consumer offer or broad audience discovery.',linkedin:'Professional B2B offer with identifiable business buyers.',review:'Insufficient evidence to recommend paid advertising.'});
 const result=await generate('Write a short strategy from the supplied Jev decision. Return positioning string and assumptions string array. Do not change the selected channel. Cite competitor or market claims only when supported by the supplied research. Do not promise results.',{business:{name:business.name,description:business.description,audience:business.audience},analysis,decision},z.object({positioning:z.string().min(1).max(4000),assumptions:z.array(z.string().max(1000)).max(12)}));
 const review=decision.choice==='review'||decision.confidence<0.7;
 return {mode:'ai' as const,positioning:result.data.positioning,channels:review?[]:[{platform:decision.choice as 'google'|'meta'|'linkedin',share:100,reason:'Jev-selected initial channel hypothesis; allocation requires human review.'}],assumptions:[...result.data.assumptions,analysis?'Based on saved company inspection, market research, and 100 Jev answers. Live ad-account performance and commercial assumptions still require verification.':'No competitor research or live account verification has been performed.',...(review?['More evidence is required before selecting a paid channel.']:[])],decision,generationModel:result.model};
}
