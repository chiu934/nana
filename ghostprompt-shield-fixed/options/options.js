const gw = document.getElementById('gw');
const model = document.getElementById('model');
const saveDisk = document.getElementById('saveDisk');

chrome.runtime.sendMessage({type:'getSettings'}, (s)=>{
  gw.value = s.gatewayURL || '';
  model.value = s.model || '';
  saveDisk.checked = !!s.saveToDisk;
});

document.getElementById('save').addEventListener('click', ()=>{
  chrome.runtime.sendMessage({ type:'setSettings', payload:{ gatewayURL: gw.value, model: model.value, saveToDisk: saveDisk.checked } }, ()=>{
    alert('Saved');
  });
});