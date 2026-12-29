const allowed = sender => sender.id === chrome.runtime.id && sender.url?.startsWith(chrome.runtime.getURL(''));
let busy=false;
async function openEditor(capture=false){
 if(busy)throw new Error('Capture in progress');busy=true;
 try{
  if(!capture){await chrome.tabs.create({url:chrome.runtime.getURL('index.html')});return}
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  if(!tab?.id)throw new Error('No active tab');
  const data=await chrome.tabs.captureVisibleTab(tab.windowId,{format:'png'});
  if(data.length>8_000_000)throw new Error('Screenshot too large. Save the screenshot manually and import it.');
  const key='capture-'+crypto.randomUUID();
  await chrome.storage.session.set({[key]:data});
  try{await chrome.tabs.create({url:chrome.runtime.getURL('index.html#'+key)})}catch(e){await chrome.storage.session.remove(key);throw e}
  // Drop abandoned captures on subsequent startup/capture; session never persists across browser restarts.
 }finally{busy=false}
}
async function clean(){const all=await chrome.storage.session.get(null);await chrome.storage.session.remove(Object.keys(all).filter(k=>k.startsWith('capture-')))}
chrome.runtime.onStartup.addListener(()=>{clean().catch(()=>{})});
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(!allowed(s)||!['capture','editor'].includes(m?.action))return false;
 (async()=>{if(m.action==='capture')await clean();await openEditor(m.action==='capture');return {ok:true}})().then(reply,e=>reply({ok:false,error:String(e.message||e)}));return true
});
chrome.commands.onCommand.addListener(command=>{if(command==='capture-screen')clean().then(()=>openEditor(true)).catch(e=>{chrome.action.setBadgeText({text:'!'});chrome.action.setTitle({title:'PrivacyShield: '+e.message})})});
