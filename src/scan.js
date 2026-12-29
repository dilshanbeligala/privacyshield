import {createWorker} from 'tesseract.js';
import {regionsFromLines,clampRect} from './detect.mjs';
const path=p=>new URL(p,document.baseURI).href;
function scaled(image,max){const s=Math.min(1,max/Math.max(image.width,image.height));const c=document.createElement('canvas');c.width=Math.round(image.width*s);c.height=Math.round(image.height*s);c.getContext('2d').drawImage(image,0,0,c.width,c.height);return {canvas:c,scale:s}}
export async function scanText(image,onProgress){
 const {canvas,scale}=scaled(image,2600);
 const worker=await createWorker('eng',1,{workerPath:path('ocr/worker.min.js'),corePath:path('ocr/core/tesseract-core-lstm.wasm.js'),langPath:path('ocr/lang'),workerBlobURL:false,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')onProgress?.(m.progress)}});
 try{const {data}=await worker.recognize(canvas,{}, {blocks:true,text:true});const lines=(data.blocks||[]).flatMap(b=>b.paragraphs||[]).flatMap(p=>p.lines||[]);return regionsFromLines(lines,image.width,image.height,scale)}finally{await worker.terminate()}
}
let faceModel;
export async function scanFaces(image){
 if(!faceModel){faceModel=(async()=>{const api=await import(/* @vite-ignore */ path('face/face-api.esm.js'));await api.tf.setBackend('cpu');await api.tf.ready();const manifestResponse=await fetch(path('face/model/tiny_face_detector_model-weights_manifest.json'));if(!manifestResponse.ok)throw Error('Face model manifest unavailable');const manifest=await manifestResponse.json();const weights={};for(const group of manifest){const buffers=await Promise.all(group.paths.map(async file=>{if(!/^[a-zA-Z0-9_.-]+$/.test(file))throw Error('Unexpected model path');const response=await fetch(path('face/model/'+file));if(!response.ok)throw Error('Face model weights unavailable');return new Uint8Array(await response.arrayBuffer())}));const all=new Uint8Array(buffers.reduce((n,b)=>n+b.length,0));let offset=0;for(const b of buffers){all.set(b,offset);offset+=b.length}Object.assign(weights,api.tf.io.decodeWeights(all.buffer,group.weights))}api.nets.tinyFaceDetector.loadFromWeightMap(weights);return api})();faceModel.catch(()=>faceModel=null)}
 const api=await faceModel;const {canvas,scale}=scaled(image,1000);const results=await api.detectAllFaces(canvas,new api.TinyFaceDetectorOptions({inputSize:416,scoreThreshold:.35}));return results.map((a,i)=>{const b=a.box;return {...clampRect({x:b.x/scale,y:b.y/scale,w:b.width/scale,h:b.height/scale},image.width,image.height,8),type:'face',mode:'solid',enabled:true,id:'face-'+i}})
}
export function canvasOutput(image,regions){
 const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d',{alpha:false});ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(image,0,0);
 for(const r of regions){if(!r.enabled||r.w<=0||r.h<=0)continue;const x=Math.floor(r.x),y=Math.floor(r.y),w=Math.ceil(r.x+r.w)-x,h=Math.ceil(r.y+r.h)-y;
 if(r.mode==='blur'){const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const t=tmp.getContext('2d');t.fillStyle='#191b27';t.fillRect(0,0,w,h);t.filter='blur('+Math.max(12,Math.round(Math.min(w,h)/6))+'px)';t.drawImage(c,x,y,w,h,0,0,w,h);ctx.drawImage(tmp,x,y)}
 else if(r.mode==='pixelate'){const tmp=document.createElement('canvas');tmp.width=Math.max(1,Math.ceil(w/18));tmp.height=Math.max(1,Math.ceil(h/18));tmp.getContext('2d').drawImage(c,x,y,w,h,0,0,tmp.width,tmp.height);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(tmp,x,y,w,h);ctx.restore()}
 else{ctx.fillStyle='#191b27';ctx.fillRect(x,y,w,h)}
 }
 return c
}
export function canvasBlob(canvas,mime='image/png'){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Could not encode image')),mime,.92))}
export function makeDemo(){const c=document.createElement('canvas');c.width=1260;c.height=840;const d=c.getContext('2d');d.fillStyle='#F4F6F8';d.fillRect(0,0,1260,840);d.fillStyle='#fff';d.fillRect(62,55,1136,730);d.fillStyle='#253249';d.fillRect(62,55,1136,102);d.fillStyle='#fff';d.font='bold 35px Arial';d.fillText('Account profile',99,117);d.fillStyle='#65758A';d.font='20px Arial';d.fillText('SAMPLE DOCUMENT  /  FICTIONAL DATA',100,207);d.fillStyle='#29374b';d.font='bold 27px Arial';d.fillText('Personal information',100,270);d.font='26px Arial';const rows=['Name: Alex Example','Email: alex@example.com','Phone: +94 77 123 4567','NIC: 199512345678','Bank account: 1234567890','Card: 4111 1111 1111 1111','API key: DEMO_NOT_A_REAL_KEY_123456'];for(let i=0;i<rows.length;i++){const y=330+i*62;d.fillStyle=i%2?'#E9EEF2':'#F3F5F7';d.fillRect(96,y-35,1068,52);d.fillStyle='#263447';d.fillText(rows[i],115,y)}return c}
