import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {writeZip, publishDiagnostics, summarize, redactor, sanitizeEvent, sanitizeFilterNavigation} from './sanitize-diagnostics.mjs';
for (const [label, module] of [['candidate', './sanitize-diagnostics.mjs']]) for (const version of (label === 'main' ? [9] : [9,10])) {
  test(`${label} v${version} published ZIP excludes synthetic credential`, async () => {
    const {writeZip, readZip, publishDiagnostics} = await import(module);
    const dir = await mkdtemp(join(tmpdir(), 'redaction-repro-'));
    try {
      await mkdir(join(dir, 'failure'));
      await writeFile(join(dir, 'e2e-results.json'), JSON.stringify({suites:[{title:'SYNTHETIC-CREDENTIAL-4c79',specs:[{title:'test',file:'spec.ts',line:1,tests:[{projectName:'chromium',status:'unexpected',results:[]}]}]}]}));
      const marker = 'SYNTHETIC-CREDENTIAL-4c79';
      const url = `http://localhost/auth/confirm?code=${marker}`;
      const trace = [{type:'context-options',version,origin:'library',browserName:'chromium',options:{}}, {type:'before',callId:marker,apiName:marker,params:{url}}];
      const network = {type:'resource-snapshot',snapshot:{request:{url,method:'GET'},response:{status:302,redirectURL:url},timings:{}}};
      await writeZip(join(dir,'failure','trace.zip'),[{name:'0.trace',data:trace.map(JSON.stringify).join('\n')},{name:'0.network',data:JSON.stringify(network)}]);
      const output=join(dir,'safe-diagnostics','main');
      await publishDiagnostics(dir,output,{});
      const entries=await readZip(join(output,'trace-1.zip'),{metadataOnly:false});
      assert.equal(entries.some(e=>e.name.includes(marker) || e.data.includes(marker)),false,'synthetic credential survived publication');
      for (const name of await readdir(output)) {
        assert.equal(name.includes(marker), false);
        if (!name.endsWith('.zip')) assert.equal((await readFile(join(output,name))).includes(marker), false);
      }
      assert.deepEqual(entries.map(e=>e.name), ['0.trace','0.network']);
      const resource=JSON.parse(entries.find(e=>e.name==='0.network').data.toString()).snapshot;
      assert.equal(resource.response.status,302);
      assert.equal(resource.request.method,'GET');
    } finally {await rm(dir,{recursive:true,force:true});}
  });
}

const marker = 'SYNTHETIC-CREDENTIAL-4c79';
test('unrecognized sensitive data in report title and metadata must be omitted', () => {
  const report = { suites: [{ title: marker, specs: [{ title: 'spec', file: 'spec.ts', line: 1, tests: [{ projectName:'chromium', status:'expected', results:[] }] }] }] };
  assert.equal(JSON.stringify(summarize(report, redactor({}))).includes(marker), false);
});
test('unrecognized sensitive data in trace metadata must be omitted', () => {
  const result = sanitizeEvent({type:'before', callId:'call@1', apiName:marker, params:{}}, redactor({}));
  assert.equal(JSON.stringify(result).includes(marker), false);
});

test('ZIP entry names cannot carry unknown credentials', async () => {
 const dir=await mkdtemp(join(tmpdir(),'redact-names-'));
 try {
  await mkdir(join(dir,'failure')); await writeFile(join(dir,'e2e-results.json'),JSON.stringify({suites:[]}));
  const marker='SYNTHETIC-CREDENTIAL-4c79';
  await writeZip(join(dir,'failure','trace.zip'),[{name:`${marker}.trace`,data:JSON.stringify({type:'context-options',version:9,browserName:'chromium'})}]);
  const out=join(dir,'safe-diagnostics','main');
  await assert.rejects(publishDiagnostics(dir,out,{}), /no artifacts are safe/);
  await assert.rejects(readFile(join(out,'trace-1.zip')));
 } finally { await rm(dir,{recursive:true,force:true}); }
});

const syntheticCredential = '2ac8d485-f08a-4f10-a9c1-4d9694eb9b63';
test('UUID-shaped unknown credential in a filter URL is not published',()=>{
 const event={type:'before',callId:'call@1',params:{url:`http://localhost/items?category=${syntheticCredential}`}};
 assert.equal(JSON.stringify(sanitizeEvent(event,redactor({}))).includes(syntheticCredential),false);
});
test('UUID-shaped unknown credential in filter diagnostics is not published',()=>{
 assert.equal(JSON.stringify(sanitizeFilterNavigation([{phase:'request',category:syntheticCredential}])).includes(syntheticCredential),false);
});
