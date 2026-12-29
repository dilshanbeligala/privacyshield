import {mkdir,copyFile,readdir} from 'node:fs/promises';
const mkdirp=p=>mkdir(p,{recursive:true});
await mkdirp('public/ocr/core');await mkdirp('public/ocr/lang');await mkdirp('public/face/model');
for(const f of ['worker.min.js','worker.min.js.LICENSE.txt'])await copyFile('node_modules/tesseract.js/dist/'+f,'public/ocr/'+f);
for(const f of await readdir('node_modules/tesseract.js-core'))if(f.startsWith('tesseract-core-lstm.')||f==='LICENSE')await copyFile('node_modules/tesseract.js-core/'+f,'public/ocr/core/'+f);
await copyFile('node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','public/ocr/lang/eng.traineddata.gz');
await copyFile('node_modules/@vladmandic/face-api/dist/face-api.esm.js','public/face/face-api.esm.js');
for(const f of await readdir('node_modules/@vladmandic/face-api/model'))if(f.startsWith('tiny_face_detector_model'))await copyFile('node_modules/@vladmandic/face-api/model/'+f,'public/face/model/'+f);
for(const [from,to] of [['tesseract.js/LICENSE.md','ocr/TESSERACT-LICENSE.md'],['@vladmandic/face-api/LICENSE','face/LICENSE']])await copyFile('node_modules/'+from,'public/'+to).catch(()=>{});
