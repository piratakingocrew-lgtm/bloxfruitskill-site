const modal=$('dialog'),panel=$('#panel')
$('#close').onclick=()=>modal.close()
const titleOf=x=>x.alias||x.names.at(-1)||x.id
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
let entries=[]
const staticSite=window.BFS_STATIC_SITE===true
async function loadRegistry(){
 if(staticSite)return (await window.loadStaticData()).registry
 return (await (await fetch('/api/registry')).json())
}
function crewView(crew,slot){
 $('#heading').textContent=titleOf(crew)
 const slots=Object.entries(crew.slots).filter(([n])=>!slot||slot===n)
 panel.innerHTML=""
 const profiles=new Map()
 const renderRoster=(team,heading,region)=>{
  const slotCard=(member,label)=>{
   const profile=typeof member==='object'&&member!==null?member:null
   const id=profile?.id||member
   if(!id)return '<div class="seat free"><small>'+label+'</small><div>Vaga livre</div></div>'
   if(profile)profiles.set(String(id),profile)
   return '<a class="seat filled" data-player="'+id+'" href="https://discord.com/users/'+id+'" target="_blank" rel="noopener"><small>'+label+'</small><span class=portrait></span><b></b><div class=handle></div><div class=zone>'+esc(region||'Crew')+'</div></a>'
  }
  panel.innerHTML+='<h3>'+(region?esc(region)+' · ':'')+heading+'</h3>'
  panel.innerHTML+='<div class=leader>'+slotCard(team.owner,'Dono')+'</div>'
  for(const group of 'ZYX'){
   const list=team.teams?.[group]||(group==='Z'?team.members:[])
   panel.innerHTML+='<div class=groupName>Team '+group+' <small>'+list.filter(Boolean).length+' / 5</small></div><div class=roster>'+Array.from({length:5},(_,i)=>slotCard(list[i],group+(i+1))).join('')+'</div>'
  }
 }
 if(crew.team)renderRoster(crew.team,'Elenco da crew','')
 else for(const [,team] of slots){
  renderRoster(team,crew.active?'Elenco atual':'Último elenco registrado',team.region)
 }
 for(const card of panel.querySelectorAll('[data-player]'))showPlayer(card,profiles.get(card.dataset.player))
 if(!crew.active)versions(crew)
 modal.scrollTop=0
}
function versions(crew){
 const list=[...(crew.versions||[])].reverse().filter(v=>Object.keys(v.slots).length).slice(0,1)
 panel.insertAdjacentHTML('beforeend','<h3>Última versão salva</h3>')
 if(!list.length)panel.insertAdjacentHTML('beforeend','<p>Sem versão completa salva para este registro.</p>')
 for(const v of list){
  const info=Object.entries(v.slots).map(([n,s])=>'<p>'+esc(s.region)+' · #'+((Number(n)-2)%11+1)+'</p><code>'+esc(s.raw||'')+'</code>').join('')
  panel.insertAdjacentHTML('beforeend','<div class=version><small>'+new Date(v.at*1000).toLocaleString('pt-BR')+'</small>'+(info||'<p>Saiu do ranking</p>')+'</div>')
 }
}
let request=0
window.searchRecords=async(q,tab,append)=>{
 const id=++request,box=$('#matches')
 box.replaceChildren()
 $("table").hidden=false
 if(!q)return
 try{
  const data=await loadRegistry()
  if(id!==request)return
  const groups=new Map()
  const recent=x=>x.versions?.at(-1)?.at||0
  for(const x of data){
   if(x.kind!==(tab?'Jogador':'Crew'))continue
   const key=x.kind+":"+x.id.trim()
   const group=groups.get(key)||{best:x,terms:[]}
   group.terms.push(x.id,...x.names,titleOf(x),x.description||'')
   if((x.active&&!group.best.active)||(x.active===group.best.active&&recent(x)>recent(group.best)))group.best=x
   groups.set(key,group)
  }
  const found=[...groups.values()].filter(g=>g.terms.some(s=>fold(s).includes(fold(q)))).map(g=>g.best)
  if(!found.length)return
  found.sort((a,b)=>Number(b.active)-Number(a.active))
  append(found,data)
 }catch{box.textContent='Busca de registros indisponível.'}
}
document.addEventListener('click',async event=>{
 const btn=event.target.closest('[data-slot]')
 if(!btn)return
 $('#heading').textContent='Carregando…';panel.replaceChildren();modal.showModal()
 try{
  entries=await loadRegistry()
  const slot=btn.dataset.slot
  const crew=entries.find(x=>x.active&&x.kind==='Crew'&&x.slots[slot])
  if(crew)return crewView(crew,slot)
  $('#heading').textContent='Crew fora do ranking atual'
 }catch{$('#heading').textContent='Não foi possível consultar a crew'}
})

async function showPlayer(card,cachedProfile){
 const id=card.dataset.player
 const entry=entries.find(e=>e.kind==='Jogador'&&e.id===id)
 const portrait=card.querySelector('.portrait')
 if(entry?.description){
  const desc=document.createElement('div')
  desc.className='playerDesc';desc.textContent=entry.description
  card.querySelector('.zone').before(desc)
 }
 const label=card.querySelector('b')
 const colors=(entry?.colors||[]).map(c=>'#'+c)
 if(colors.length===1)label.style.color=colors[0]
 if(colors.length>1){
  label.style.backgroundImage='linear-gradient(90deg,'+colors.join(',')+')'
  label.style.backgroundClip='text'
  label.style.webkitBackgroundClip='text'
  label.style.color='transparent'
 }
 function paint(p={}){
  const user=p.name||entry?.username
  const fallback=entry?.description?.length<=40?entry.description:''
  const name=entry?.alias||p.displayName||user||fallback||entry?.names.at(-1)
  const desc=card.querySelector('.playerDesc')
  if(desc)desc.hidden=name===entry.description
  card.title='Discord · '+id
  card.querySelector('b').textContent=name||'Jogador sem nome'
  card.querySelector('.handle').textContent=user?'@'+user:'Abrir no Discord ↗'
  if(entry?.active&&entry.regions.length)card.querySelector('.zone').textContent=entry.regions.join(' / ')
  portrait.textContent=name?name.slice(0,2).toUpperCase():''
  if(!name)portrait.innerHTML='<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-label="Sem foto"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0Z"/></svg>'
  portrait.title='Foto não cadastrada'
  const urls=[]
  for(const url of [p.avatar,entry?.avatar]){
   if(url?.startsWith('/api/avatars/')){urls.push(url);continue}
   if(!url?.startsWith('https://'))continue
   const m=url.match(/^https:\/\/(?:cdn\.discordapp\.com|media\.discordapp\.net)\/avatars\/(\d+)\/(a_)?([a-f0-9]{32})\./i)
   if(!staticSite&&m&&m[1]===id)urls.push('/api/avatars/'+id+'/'+(m[2]||'')+m[3]+(m[2]?'.gif':'.png'))
   urls.push(url)
  }
  if(!urls.length)return
  const img=new Image()
  img.alt='Foto de '+(name||id);img.referrerPolicy='no-referrer'
  img.onload=()=>{portrait.title=img.alt;portrait.replaceChildren(img)}
  img.onerror=()=>{
   if(urls.length)img.src=urls.shift()
   else portrait.title='Não foi possível carregar a foto'
  }
  img.src=urls.shift()
 }
 paint(cachedProfile||{})
 if(staticSite)return
 if(!/^\d{15,20}$/.test(id))return
 try{
  const response=await fetch('/api/discord-'+id)
  if(response.ok){const profile=await response.json();if(profile.name||profile.avatar)paint(profile)}
 }catch{}
}
