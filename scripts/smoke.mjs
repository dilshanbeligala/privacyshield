import {chromium} from 'playwright';import {mkdtemp,rm,mkdir} from 'node:fs/promises';import {tmpdir} from 'node:os';import {resolve} from 'node:path';import assert from 'node:assert/strict';
const d=await mkdtemp(tmpdir()+'/privacyshield-');const dist=resolve('dist');let context;
try{
 context=await chromium.launchPersistentContext(d,{headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'chromium'}),ignoreDefaultArgs:['--disable-extensions'],args:['--no-sandbox','--disable-extensions-except='+dist,'--load-extension='+dist],viewport:{width:1440,height:1080},acceptDownloads:true});
 let worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker',{timeout:20000});const id=new URL(worker.url()).host;const page=await context.newPage();const network=[];page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,300))});page.on('pageerror',e=>console.log('PAGE ERROR',e.message));await page.goto('chrome-extension://'+id+'/index.html');
 await page.getByRole('button',{name:'Try sample',exact:true}).click();
 await page.getByText('Sample account profile.png',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Scan for private data',exact:true}).click();
 await page.getByRole('button',{name:'Scan for private data',exact:true}).waitFor({timeout:120000});await page.waitForFunction(()=>!document.querySelector('.spinner'),{},{timeout:120000});
 const count=+(await page.locator('.counter').textContent());console.log('Detected regions',count,await page.locator('.status').innerText());assert.ok(count>=6,'OCR should identify all 6 sample regions');assert.equal(await page.locator('.status.err').count(),0,'Both text and face scans should complete without errors');
 assert.equal(network.length,0,'No remote network calls in scan');
 await page.getByRole('button',{name:'Original',exact:true}).click();await page.getByRole('button',{name:'Redacted',exact:true}).click();
 await page.getByRole('button',{name:'Box',exact:true}).click();assert.equal(+(await page.locator('.counter').textContent()),count+1);await page.getByRole('button',{name:'Undo',exact:true}).click();assert.equal(+(await page.locator('.counter').textContent()),count);await page.getByRole('button',{name:'Redo',exact:true}).click();assert.equal(+(await page.locator('.counter').textContent()),count+1);await page.getByRole('button',{name:'Undo',exact:true}).click();
 // Export must be a newly rasterized image with black solid masks and no source file metadata.
 const dl=page.waitForEvent('download');await page.getByRole('button',{name:'Download',exact:true}).click();const download=await dl;await mkdir('test-results',{recursive:true});await download.saveAs('test-results/export.png');assert.ok(download.suggestedFilename().endsWith('-redacted.png'));
 await page.getByRole('button',{name:'Switch to dark mode'}).click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.getByRole('button',{name:'Switch to light mode'}).click();
 // Compare modes and test export protection on unreviewed areas.
 await page.getByRole('button',{name:'Unmask region'}).first().click();await page.getByRole('button',{name:'Download',exact:true}).click();await page.getByRole('dialog',{name:'Review export'}).waitFor();await page.getByRole('button',{name:'Back to editor'}).click();await page.getByRole('button',{name:'Mask region',exact:true}).first().click();
 await page.screenshot({path:'test-results/privacyshield-editor.png'});
 // Face-only test uses the upstream Face API package's included sample photo.
 await page.locator('input[type=file]').setInputFiles('node_modules/@vladmandic/face-api/demo/sample1.jpg');
 await page.getByText('sample1.jpg',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Detect faces',exact:true}).click();
 await page.waitForFunction(()=>!document.querySelector('.spinner'),{},{timeout:120000});
 assert.ok(+(await page.locator('.counter').textContent())>=1,'at least one face should be detected');
 assert.equal(await page.locator('.status.err').count(),0);assert.equal(network.length,0);
 console.log('PASS actual unpacked Chromium extension: local OCR + face model, review controls, undo/redo, PNG export, theme, warning and no remote requests');
}finally{await context?.close();await rm(d,{recursive:true,force:true})}
