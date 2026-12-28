function animatedIcon(url){
 return url.replace(/^(https:\/\/cdn\.discordapp\.com\/icons\/\d+\/a_[a-f0-9]+)\.(?:png|webp|gif|jpg)(?:\?.*)?$/i,'$1.gif?size=256')
}
function localIcon(url){
 return url.replace(/^https:\/\/cdn\.discordapp\.com\/icons\/(\d+\/(?:a_)?[a-f0-9]{32}\.(?:gif|webp|png))(?:\?.*)?$/i,'/api/icons/$1')
}
function localDiscordImage(url){
 return url.replace(/^https:\/\/cdn\.discordapp\.com\/(icons|avatars)\/(\d+)\/((?:a_)?[a-f0-9]{32}\.(?:gif|webp|png))(?:\?.*)?$/i,(_,kind,id,file)=>'/api/'+(kind==='icons'?'icons':'avatars')+'/'+id+'/'+file)
}
function media(){
 for(const [i,img] of [$('#banner'),$('.brand img')].entries()){
  let src=branding[i]
  src=localIcon(animatedIcon(src))
  if(img.dataset.url===src)continue
  img.dataset.url=src
  const fallback=()=>{if(i)img.src='skull-crossed-bones.svg';else img.hidden=true}
  fallback()
  if(!/^https?:\/\/[^\s]+$/i.test(src))continue
  const preload=new Image()
  preload.referrerPolicy='no-referrer'
  preload.onload=()=>{
   if(img.dataset.url!==src)return
   img.referrerPolicy='no-referrer';img.src=src;img.hidden=false
  }
  preload.src=src
 }
}
const $=s=>document.querySelector(s),icon=s=>'<i style="--icon:url('+s+'.svg)"></i>'
const regions=['S.A','Ásia','EU','N.A','Oceania','África','Global'],tabs=['Crews','Top Skill','Top Meta','Top PR']
let r=0,t=0,rows=[],state='Carregando ranking…',version=0
const staticSite=window.BFS_STATIC_SITE===true
const branding=[
 'https://media1.tenor.com/m/fVmuPyiA4LgAAAAd/blox-fruit.gif',
 'https://media1.tenor.com/m/Ubc5XrFUAMMAAAAd/roblox-of-diamond.gif'
]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function render(){
const previous=new Map(Array.from(document.querySelectorAll('a[data-profile] img.avatar'),img=>[img.parentElement.dataset.profile,img]))
const v=++version
for(let [selector,list,active] of [['nav',regions,r],['.tabs',tabs,t]]){
 let group=$(selector)
 group.hidden=selector==='nav'&&t===3
 group.innerHTML=list.map((n,i)=>'<button class="'+(i===active?'on':'')+'">'+(selector==='nav'?(i===6?icon('globe'):''):icon(['trophy','swords','flame','crown'][i]))+n+'</button>').join('')
 Array.from(group.children).forEach((b,i)=>b.onclick=()=>{if(selector==='nav')r=i;else t=i;$('input').value='';render()})
}
$('#title').textContent=t===3?'GLOBAL':regions[r].toUpperCase()
$('#type').textContent=t===3?'Top PR':t?'Jogador':'Crew'
$('input').placeholder=t?'Buscar jogador...':'Buscar crew...'
const category=['crew','skill','meta','pr'][t]
let data=rows[category]?.[category==='pr'?'Global':regions[r]]||[]
let empty=!data.length
$('#status').textContent=state+(empty&&state.startsWith('Ranking atualizado')?' • Sem registros nesta categoria':'')
let q=$('input').value.trim().toLowerCase()
function makeItem(entry,i,rank=i+1,slotKey=''){
 let s=entry.raw||''
 let fields=s.match(/^\s*\(([^)]*)\)(.*)$/s)
 let rest=fields?.[2].trim()||''
 let description=rest.match(/^(?:\{([^}]*)\}|\[([^}\]]*)\}|\[([^\]]*)\](?=\s*\[))/s)
 let desc=description?.slice(1).find(x=>x!==undefined)?.trim()||''
 rest=rest.slice(description?.[0].length||0)
 let alias=rest.match(/\[([^\]]*)\]/)?.[1].trim()||''
 let colors=(rest.match(/<([^>]*)>/)?.[1]||'').match(/\b(?:[a-f\d]{6}|[a-f\d]{3})\b/gi)?.map(x=>'#'+x)||[]
 let style=colors.length>1?'background:linear-gradient(90deg,'+colors.join(',')+');background-clip:text;color:transparent':colors.length?'color:'+colors[0]:''
 let raw=fields?fields[1].trim():t?s.split('|')[0].trim():s
 let id=raw.match(/roblox\.com\/users\/(\d+)/i)?.[1],key=id||raw.replace(/^@/,'')
 let discord=/^\d{15,20}$/.test(key)&&!id
 let link=discord||!!(t&&/^[\w]{1,20}$/.test(key))
 let source=''
 const inline=rest.match(/<[^>]*>\s*\(\s*([^)]*)\)\s*(.*)$/s)
 const value=inline?(inline[1].trim()||inline[2].trim()):source
 const invite=entry.invite_code||entry.invite||(!t&&discord?value.match(/^(?:(?:https?:\/\/)?(?:www\.)?(?:discord\.gg\/|discord\.com\/invite\/))?([\w-]{2,64})\/?(?:[?#].*)?$/i)?.[1]:null)
 let logo=entry.avatar||entry.avatar_url||(!t&&discord?[source].find(url=>url?.startsWith('https://cdn.discordapp.com/icons/'+key+'/')):'')
 let username=entry.username||''
 let profileName=entry.nick||entry.global_name||''
 const fallback=t&&discord&&!alias&&desc.length<=40?desc:''
 if(fallback)desc=''
 let name=esc(alias||fallback||(!fields&&t?s.split('|')[1]?.trim():'')||(discord?(t?(profileName||username||'Jogador sem nome'):'Crew sem nome'):key))
 let art=['dragon-head','wolf-head','raven','skull-crossed-bones'][Math.min(i,3)]
 let tag=i<3&&!q?'strong':'div'
 let profileDetails=t?[profileName&&profileName!==alias?profileName:'',username?'@'+username:''].filter(Boolean).map(esc).join(' · '):''
 let score=category==='pr'?'<div class=pr-score>'+Number(entry.points||0).toLocaleString('pt-BR')+' PR</div>':''
 let inner='<img src="'+art+'.svg"><div><'+tag+' class=rankname style="'+style+'">'+(name||'—')+'</'+tag+'><div class=user>'+profileDetails+'</div>'+score+'<div class=desc>'+esc(desc)+'</div></div>'
 let href=discord?'https://discord.com/'+(t?'users/':'channels/')+key:'https://www.roblox.com/'+(id?'users/'+id+'/profile':'search/users?keyword='+encodeURIComponent(key))
 if(invite&&!t)href='https://discord.gg/'+encodeURIComponent(invite)
 let content=link?'<a class="profile p'+i+'" target="_blank" rel=noopener href="'+href+'">'+inner+'</a>':inner
 if(s&&!t)content+='<button class=inspect data-slot="'+slotKey+'">Ver crew</button>'
 if(!s)content="<strong>—</strong>"
 return {content,key,link,s,i,rank,slotKey,fallback,logo,invite,alias,discord,username,profileName,endpoint:discord?(t?'discord-':'guild-'):'user-'}
}
let items=data.map((entry,i)=>makeItem(entry,i,entry.rank,entry.slot))
function row(o){
 let invite=o.invite?'<a class=invite-link target=_blank rel=noopener href="https://discord.gg/'+encodeURIComponent(o.invite)+'">Entrar</a>':''
 return '<tr><td>#'+o.rank+'</td><td><div class=entry>'+o.content+'</div></td><td>'+invite+'</td></tr>'
}
$('article').innerHTML=q?'':[1,0,2].map(i=>'<div class=card style="--c:'+['#ffbf45','#b7cbee','#ec8854'][i]+'"><b>#'+(items[i]?.rank||i+1)+'</b>'+(!i?icon('crown'):'')+(items[i]?.content||'<strong>—</strong>')+'</div>').join('')
let visible=q?items.filter(o=>(o.s+' '+o.username+' '+o.profileName).toLowerCase().includes(q)):items.slice(3)
$('tbody').innerHTML=visible.map(row).join('')||(q?'<tr><td colspan=3>Nenhum resultado</td></tr>':'')
function showLogo(a,url){
 const img=a.firstChild,src=staticSite?url:localDiscordImage(animatedIcon(url))
 if(img.getAttribute('src')===src)return
 img.alt='Foto de '+(a.querySelector('.rankname')?.textContent||'jogador')
 const original=img.src
 const choices=[...new Set(staticSite?[url]:[src,url,src.replace('.gif?size=256','.webp?size=256&animated=true')])]
 img.onerror=()=>{
  if(choices.length){img.src=choices.shift();return}
  img.onerror=null;img.src=original
  if(original.endsWith('.svg'))img.className=''
 }
 img.src=choices.shift();img.className='avatar'
}
function hydrate(items){
for(const o of items){
 const a=$('.p'+o.i)
 if(!a)continue
 a.dataset.profile=o.endpoint+o.key
 const old=previous.get(a.dataset.profile)
 if(old){a.firstChild.replaceWith(old);previous.delete(a.dataset.profile)}
 if(o.logo)showLogo(a,o.logo)
}
if(staticSite)return
let queue=items.filter(o=>o.link&&$('.p'+o.i))
async function worker(){
 while(v===version&&queue.length){
 let o=queue.shift(),a=$('.p'+o.i)
 try{
 let p
 if(o.invite){
  const res=await fetch('/api/invite-'+o.key+'-'+o.invite)
  if(res.ok){p=await res.json();if(p.name)a.href='https://discord.gg/'+o.invite}
 }
 if(!p)p=await (await fetch('/api/'+o.endpoint+o.key)).json()
 if(v!==version)return
 if(!p.name)continue
 if(!o.discord)a.href='https://www.roblox.com/users/'+p.id+'/profile'
 if(!o.alias)a.querySelector('div').firstChild.textContent=p.displayName
 if(t){
  const profileName=p.displayName&&p.displayName!==o.alias?p.displayName:''
  a.querySelector('.user').textContent=[profileName,p.name?'@'+p.name:''].filter(Boolean).join(' · ')
 }
 if(o.fallback&&p.displayName!==o.fallback)a.querySelector('.desc').textContent=o.fallback
 if(p.avatar)showLogo(a,p.avatar.replace('https://cdn.discordapp.com/avatars/','/api/avatars/'))
 }catch{a.title=o.discord?'Abrir no Discord':'Consultar no Roblox'}
 }}
for(let j=0;j<3;j++)worker()
}
hydrate(items)
if(t!==3)window.searchRecords?.(q,t,(found,all)=>{
 if(v!==version)return
 const seen=new Set(visible.map(o=>o.key))
 const extra=[]
 for(const x of found){
  if(seen.has(x.id))continue
  const slots=Object.entries(x.slots||{})
  const [n,slot]=slots.find(([,s])=>s.region===regions[r])||slots[0]||[]
  if(!t&&!slot?.raw&&!x.active&&found.some(y=>y.active&&fold(titleOf(y))===fold(titleOf(x))))continue
  const existing=items.find(o=>o.key===x.id)
  const rank=existing?.rank||slot?.rank||(n?(Number(n)-2)%11+1:null)
  const o=existing||makeItem({raw:slot?.raw||x.raw||'('+x.id+')',invite:x.invite},items.length+extra.length,rank||items.length+extra.length+1,n||'')
  const tr=document.createElement('tr')
  tr.innerHTML='<td></td><td><div class=entry>'+o.content+'</div></td><td></td>'
  tr.cells[0].textContent=x.active&&rank?'#'+rank:'—'
  if(!o.alias)tr.querySelector('.rankname').textContent=titleOf(x)
  if(!x.active||!existing)tr.querySelector('.desc').insertAdjacentHTML('beforeend','<div class=user>'+esc(x.regions.join(' / ')+(x.active?'':' · Fora do ranking'))+'</div>')
  const button=tr.querySelector('.inspect')
  if(button){
   button.removeAttribute('data-slot')
   button.onclick=()=>{entries=all;crewView(x);modal.showModal()}
  }
  if(!visible.length&&!extra.length)$('tbody').replaceChildren()
  $('tbody').append(tr)
  seen.add(x.id)
  extra.push(o)
 }
 hydrate(extra)
})
}
async function sync(){
 if($("#sync").disabled&&!staticSite)return
 $('#sync').disabled=true
 try{
  if(staticSite){
   const snapshot=await window.loadStaticData(true)
   rows=snapshot.leaderboard
   state='Snapshot publicado em '+new Date(snapshot.generated_at).toLocaleString('pt-BR')
  }else{
   const response=await fetch('/api/leaderboard')
   if(!response.ok)throw Error()
   rows=await response.json()
   state='Ranking atualizado às '+new Date().toLocaleTimeString('pt-BR')
  }
  media()
 }
 catch{state='Falha ao consultar o ranking'}
 $('#sync').disabled=staticSite;render()
}
window.loadStaticData=async force=>{
 if(!force&&window.BFS_STATIC_DATA)return window.BFS_STATIC_DATA
 const dataUrl=staticSite
  ?'https://raw.githubusercontent.com/piratakingocrew-lgtm/bloxfruitskill-site/main/data/site.json'
  :'data/site.json'
 const response=await fetch(dataUrl+'?version='+Date.now(),{cache:'no-store'})
 if(!response.ok)throw Error('Snapshot do site indisponível.')
 window.BFS_STATIC_DATA=await response.json()
 return window.BFS_STATIC_DATA
}
$('input').oninput=render;$('#sync').onclick=sync
if(staticSite)$('#sync').hidden=true
render();media();sync();setInterval(sync,30000)
if('BroadcastChannel' in window)new BroadcastChannel('bfs').onmessage=()=>{document.querySelector('dialog')?.close();sync()}
