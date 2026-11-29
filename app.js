const $=id=>document.getElementById(id);
let peer,conns=[],seen=new Set(),history=JSON.parse(localStorage.getItem('peerstudy-history')||'[]');
const clean=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
function save(){localStorage.setItem('peerstudy-history',JSON.stringify(history.slice(-200)))}
function render(){
  $('messages').innerHTML='';
  [...history].sort((a,b)=>a.ts-b.ts||a.id.localeCompare(b.id)).forEach(m=>{
    seen.add(m.id);let d=document.createElement('div');d.className='message';
    d.innerHTML=`<b>${clean(m.name)}</b><div>${clean(m.text)}</div><div class='meta'>${new Date(m.ts).toLocaleTimeString()}</div>`;
    $('messages').appendChild(d)
  });
  $('messages').scrollTop=$('messages').scrollHeight
}
function updatePeers(){
  conns=conns.filter(c=>c && c.open);
  $('peers').textContent='Peers: '+conns.length;
  if(conns.length){$('status').textContent='Peer connected';}
}
function broadcast(data,except){conns.filter(c=>c.open&&c!==except).forEach(c=>c.send(data))}
function receive(data,src){
  if(!data||typeof data!=='object'||JSON.stringify(data).length>12000)return;
  if(data.type==='hello')src.send({type:'history',items:history.slice(-100),notes:localStorage.getItem('peerstudy-notes')||''});
  else if(data.type==='history'){
    (data.items||[]).forEach(add);
    if(data.notes&&!$('notes').value){$('notes').value=data.notes;localStorage.setItem('peerstudy-notes',data.notes)}
  }else if(data.type==='msg'){
    if(add(data.msg))broadcast(data,src)
  }else if(data.type==='notes'){
    let n=String(data.value||'').slice(0,8000);$('notes').value=n;localStorage.setItem('peerstudy-notes',n);broadcast(data,src)
  }
}
function add(m){if(!m||seen.has(m.id)||typeof m.text!=='string'||m.text.length>1000)return false;seen.add(m.id);history.push(m);save();render();return true}
function wire(c){
  if(!c||conns.some(x=>x===c||x.peer===c.peer&&x.open))return;
  conns.push(c);
  c.on('open',()=>{c.send({type:'hello'});updatePeers()});
  c.on('data',d=>receive(d,c));
  c.on('close',updatePeers);
  c.on('error',updatePeers)
}
function showReady(){
  $('status').textContent='Room connected';
  $('status').style.background='#dcfce7';$('status').style.color='#166534';
  $('app').classList.remove('hidden');render();$('notes').value=localStorage.getItem('peerstudy-notes')||''
}
function setupPeerEvents(p,room,isHost){
  p.on('connection',wire);
  p.on('open',()=>{
    showReady();
    if(!isHost){
      const host='peerstudy-'+room+'-host';
      const c=p.connect(host,{reliable:true});
      wire(c)
    }
  });
  p.on('error',e=>{
    if(!isHost && e.type==='peer-unavailable') becomeHost(room);
    else console.error('PeerJS error:',e)
  })
}
function becomeHost(room){
  try{if(peer)peer.destroy()}catch(e){}
  conns=[];updatePeers();
  peer=new Peer('peerstudy-'+room+'-host');
  setupPeerEvents(peer,room,true)
}
$('start').onclick=()=>{
  let room=$('room').value.trim().replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
  if(room.length<6)return alert('Use a private room code of at least 6 characters.');
  if(peer){try{peer.destroy()}catch(e){}}
  conns=[];updatePeers();
  let myId='peerstudy-'+room+'-'+Math.random().toString(36).slice(2,8);
  peer=new Peer(myId);
  setupPeerEvents(peer,room,false)
};
$('send').onclick=()=>{
  let t=$('msg').value.trim();if(!t)return;
  let m={id:crypto.randomUUID(),name:$('name').value.trim()||'Anonymous',text:t,ts:Date.now()};
  add(m);broadcast({type:'msg',msg:m});$('msg').value=''
};
$('msg').addEventListener('keydown',e=>{if(e.key==='Enter')$('send').click()});
$('syncNotes').onclick=()=>{let v=$('notes').value.slice(0,8000);localStorage.setItem('peerstudy-notes',v);broadcast({type:'notes',value:v})};
