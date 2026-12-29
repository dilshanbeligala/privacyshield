import test from 'node:test';import assert from 'node:assert/strict';import {detectText,luhn,validNic,regionsFromLines,rectFromPoints,clampRect,uncovered} from '../src/detect.mjs';
const types=s=>detectText(s).map(x=>x.type);
test('email detection',()=>assert.deepEqual(types('Email: alex@example.com'),['email']));
test('Sri Lankan phone formats',()=>{assert.deepEqual(types('Phone: +94 77 123 4567'),['phone']);assert.deepEqual(types('0771234567'),['phone'])});
test('valid modern and old NIC',()=>{assert.ok(validNic('199512345678'));assert.ok(validNic('951234567V'));assert.equal(validNic('199599945678'),false);assert.deepEqual(types('NIC: 199512345678'),['nic'])});
test('payment card validation',()=>{assert.ok(luhn('4111 1111 1111 1111'));assert.equal(luhn('4111 1111 1111 1112'),false);assert.deepEqual(types('Card: 4111 1111 1111 1111'),['card'])});
test('bank account requires contextual label',()=>{assert.deepEqual(types('Bank account: 1234567890'),['bank']);assert.deepEqual(types('Random number 1234567890'),[])});
test('contextual secret',()=>assert.deepEqual(types('API key: DEMO_NOT_A_REAL_KEY_123456'),['token']));
test('recognized provider token',()=>assert.deepEqual(types('ghp_'+'x'.repeat(36)),['token']));
test('passport context',()=>assert.deepEqual(types('Passport no: N1234567'),['passport']));
test('match offsets preserve only relevant words',()=>{const s='Email: alex@example.com';const m=detectText(s)[0];assert.equal(s.slice(m.start,m.end),'alex@example.com')});
test('cross-word card OCR region',()=>{const words=['Card:','4111','1111','1111','1111'].map((text,i)=>({text,bbox:{x0:i*100,y0:20,x1:i*100+70,y1:50}}));const r=regionsFromLines([{words}],600,100);assert.equal(r.length,1);assert.equal(r[0].type,'card');assert.equal(r[0].x,96);assert.equal(r[0].w,378)});
test('bounding boxes clipped to image',()=>{assert.deepEqual(rectFromPoints({x:-2,y:60},{x:90,y:-4},50,50),{x:0,y:0,w:50,h:50});assert.deepEqual(clampRect({x:0,y:0,w:4,h:4},10,10,5),{x:0,y:0,w:9,h:9})});
test('coverage flags disabled and pixelated regions',()=>assert.equal(uncovered([{enabled:true,mode:'solid'},{enabled:false,mode:'solid'},{enabled:true,mode:'blur'}]),2));
test('no raw text in OCR result',()=>{const r=regionsFromLines([{words:[{text:'alex@example.com',bbox:{x0:0,y0:0,x1:100,y1:20}}]}],200,100);assert.equal(r[0].type,'email');assert.equal(JSON.stringify(r).includes('alex@example.com'),false)});

test('OCR API label common I-to-pipe confusion',()=>assert.deepEqual(types('AP| key: DEMO_NOT_A_REAL_KEY_123456'),['token']));
