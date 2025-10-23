const log = document.getElementById('log');
const box = document.getElementById('box');
const sendBtn = document.getElementById('send');
const dlg = document.getElementById('settings');
const gear = document.getElementById('gear');
const gwInput = document.getElementById('gw');
const modelInput = document.getElementById('model');
const saveDisk = document.getElementById('saveDisk');

function addMsg(role, text){
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  div.textContent = text;
  log.appendChild(div); log.scrollTop = log.scrollHeight;
}

async function getSettings(){
  return new Promise(res => chrome.runtime.sendMessage({type:'getSettings'}, res));
}
async function setSettings(payload){
  return new Promise(res => chrome.runtime.sendMessage({type:'setSettings', payload}, res));
}

async function send(){
  const text = box.value.trim(); if(!text) return;
  box.value=''; addMsg('user', text);
  const { gatewayURL, model } = await getSettings();
  try{
    const r = await fetch(gatewayURL, {
      method:'POST', headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify({ model, messages:[{role:'user', content:text}] })
    });
    const j = await r.json();
    const content = j?.choices?.[0]?.message?.content || String(j.error || 'No reply');
    addMsg('bot', content);
    saveLocal({q:text,a:content});
  }catch(e){ addMsg('bot', 'Error: '+e.message); }
}

function saveLocal(pair){
  const ts = new Date().toISOString();
  chrome.storage.local.get(['history'], ({history=[]}) => {
    history.push({ ts, ...pair });
    chrome.storage.local.set({history});
    if (saveDisk.checked) {
      const blob = new Blob([JSON.stringify({ts, ...pair}, null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob);
      // downloads permission is optional but we try gracefully
      if (chrome.downloads && chrome.downloads.download) {
        chrome.downloads.download({ url, filename: `ghostprompt/${ts}.json`, conflictAction:'uniquify' });
      }
      setTimeout(()=>URL.revokeObjectURL(url), 5000);
    }
  });
}

sendBtn.addEventListener('click', send);
box.addEventListener('keydown', e => { if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); send(); } });

gear.addEventListener('click', async ()=>{
  const s = await getSettings();
  gwInput.value = s.gatewayURL || ''; modelInput.value = s.model || ''; saveDisk.checked = !!s.saveToDisk;
  dlg.showModal();
});

document.getElementById('save').addEventListener('click', async ()=>{
  await setSettings({ gatewayURL: gwInput.value.trim(), model: modelInput.value.trim(), saveToDisk: saveDisk.checked });
  dlg.close();
});

document.getElementById('close').addEventListener('click', ()=> dlg.close());

// Boot: seed defaults if empty
getSettings().then(s=>{ if(!s.gatewayURL) setSettings({}); });