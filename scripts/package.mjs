import {execFileSync} from 'node:child_process';import {mkdirSync,rmSync} from 'node:fs';import {resolve} from 'node:path';
mkdirSync('release',{recursive:true});const out=resolve('release/PrivacyShield-1.0.0.zip');rmSync(out,{force:true});execFileSync('zip',['-q','-r',out,'.'],{cwd:resolve('dist')});
console.log(out)
