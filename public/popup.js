const buttons=[...document.querySelectorAll('button')];
async function run(action){buttons.forEach(b=>b.disabled=true);const status=document.getElementById('status');status.textContent='';try{const r=await chrome.runtime.sendMessage({action});if(!r?.ok)throw Error(r?.error||'Could not open editor');window.close()}catch(e){status.textContent=e.message;buttons.forEach(b=>b.disabled=false)}}
document.querySelector('#capture').addEventListener('click',()=>run('capture'));document.querySelector('#editor').addEventListener('click',()=>run('editor'));
