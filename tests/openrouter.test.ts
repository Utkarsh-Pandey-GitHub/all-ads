import { afterEach,it,expect,vi } from 'vitest';
import { decide,generate } from '../apps/api/src/ai/openrouter';
import { z } from 'zod';
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});
it('routes typed choices to Jev Decisions API',async()=>{vi.stubEnv('OPENROUTER_API_KEY','test-only');const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({answers:{recommendation:{choice:'review',confidence:0.9,probabilities:{review:0.9,google:0.1}}}})));vi.stubGlobal('fetch',fetcher);const result=await decide({description:'unknown'},'Select',{review:'Missing evidence',google:'Clear search intent'});expect(result.choice).toBe('review');expect(fetcher.mock.calls[0][0]).toBe('https://openrouter.ai/api/alpha/decisions');expect(JSON.parse(fetcher.mock.calls[0][1].body).model).toBe('typesafe/jev-1.14');});
it('uses Luna Pro for writing and validates responses',async()=>{vi.stubEnv('OPENROUTER_API_KEY','test-only');const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({choices:[{message:{content:'{"summary":"Evidence only"}'}}]})));vi.stubGlobal('fetch',fetcher);await generate('Return summary',{},z.object({summary:z.string()}));expect(JSON.parse(fetcher.mock.calls[0][1].body).model).toBe('openai/gpt-6-luna-pro');fetcher.mockImplementation(()=>Promise.resolve(new Response(JSON.stringify({choices:[{message:{content:'{}'}}]}))));await expect(generate('Return summary',{},z.object({summary:z.string()}))).rejects.toThrow('validation');});
it('does not substitute a model or leak provider error content',async()=>{vi.stubEnv('OPENROUTER_API_KEY','test-only');const fetcher=vi.fn().mockResolvedValue(new Response('secret upstream content',{status:401}));vi.stubGlobal('fetch',fetcher);await expect(decide({},'Select',{review:'Review'})).rejects.toThrow('HTTP 401');expect(fetcher).toHaveBeenCalledTimes(1);});

it('sends the validation schema and corrects overlong label output once',async()=>{
 vi.stubEnv('OPENROUTER_API_KEY','test-only');
 const schema=z.object({industry:z.string().max(300),channel:z.string().max(100)});
 const fetcher=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({id:'bad-labels',choices:[{finish_reason:'stop',message:{content:JSON.stringify({industry:'i'.repeat(301),channel:'c'.repeat(101)})}}]}))).mockResolvedValueOnce(new Response(JSON.stringify({id:'corrected',choices:[{finish_reason:'stop',message:{content:'{"industry":"Software","channel":"Google Search"}'}}]})));
 vi.stubGlobal('fetch',fetcher);
 const result=await generate('Write report',{},schema);
 expect(result.data).toEqual({industry:'Software',channel:'Google Search'});expect(fetcher).toHaveBeenCalledTimes(2);
 const request=JSON.parse(fetcher.mock.calls[0][1].body);expect(request.response_format.type).toBe('json_schema');expect(request.response_format.json_schema.strict).toBe(true);expect(request.response_format.json_schema.schema.properties.channel.maxLength).toBe(100);
 expect(JSON.parse(fetcher.mock.calls[1][1].body).messages[0].content).toContain('channel: String must contain at most 100');
});
it('keeps safe field diagnostics after one failed correction without exposing content',async()=>{
 vi.stubEnv('OPENROUTER_API_KEY','test-only');
 const fetcher=vi.fn().mockImplementation(()=>Promise.resolve(new Response(JSON.stringify({id:'report-invalid',choices:[{finish_reason:'stop',message:{content:'{"label":"PRIVATE-CONTENT"}'}}]}))));vi.stubGlobal('fetch',fetcher);
 const error=await generate('Label',{},z.object({label:z.string().max(3)})).catch(e=>e);
 expect(fetcher).toHaveBeenCalledTimes(2);expect(error.diagnostics).toMatchObject({code:'schema_validation',requestId:'report-invalid',issues:[{path:'label',code:'too_big'}]});expect(JSON.stringify(error)).not.toContain('PRIVATE-CONTENT');
});
it('detects output truncation even when the partial response parses and retries with more space',async()=>{
 vi.stubEnv('OPENROUTER_API_KEY','test-only');
 const fetcher=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({choices:[{finish_reason:'length',message:{content:'{"summary":"partial"}'}}]}))).mockResolvedValueOnce(new Response(JSON.stringify({choices:[{finish_reason:'stop',message:{content:'{"summary":"complete"}'}}]})));vi.stubGlobal('fetch',fetcher);
 expect((await generate('Summary',{},z.object({summary:z.string()}),5500)).data.summary).toBe('complete');expect(JSON.parse(fetcher.mock.calls[1][1].body).max_tokens).toBe(11000);
});
it('does not retry a generation authentication error',async()=>{
 vi.stubEnv('OPENROUTER_API_KEY','test-only');const fetcher=vi.fn().mockResolvedValue(new Response('upstream-secret',{status:401}));vi.stubGlobal('fetch',fetcher);await expect(generate('Summary',{},z.object({summary:z.string()}))).rejects.toThrow('HTTP 401');expect(fetcher).toHaveBeenCalledTimes(1);
});
it('distinguishes a timed out response body from malformed JSON',async()=>{
 vi.stubEnv('OPENROUTER_API_KEY','test-only');
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>{throw new DOMException('body aborted','AbortError');}}));
 await expect(generate('Summary',{},z.object({summary:z.string()}))).rejects.toThrow('timed out while reading');
});
