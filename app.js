const $=q=>document.querySelector(q),dialog=$('dialog'),world=$('#world'),map=$('#map')
const records=await (await fetch('records.json')).json()
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='smyrdek-v1'
let family=JSON.parse(localStorage.getItem(key))||{p:{name:'Przemek Smyrdek',parents:[],siblings:[],note:''}}
if(family.p.note==='Punkt wyjścia podany przez rodzinę.'){family.p.note='';localStorage.setItem(key,JSON.stringify(family))}
// Merge the family account once, preserving existing IDs and browser edits.
function addRelatives(){
 const first=name=>name.trim().split(/\s+/)[0].toLowerCase()
 function relative(id,name,candidates,parents){
  if(family[id])return id
  const match=candidates.find(i=>first(family[i].name)===first(name))
  if(match)return match
  family[id]={name,parents:[...parents],siblings:[],note:'Relacja Przemka'}
  return id
 }
 const root=family.p
 const siblings=Object.keys(family).filter(i=>root.siblings.includes(i)||family[i].parents.some(k=>root.parents.includes(k)))
 const ids=['p',...['Danuta','Andrzej','Adam','Piotr'].map(name=>relative(name.toLowerCase(),name,siblings,root.parents))]
 for(const id of ids){
  const person=family[id]
  person.siblings=[...new Set([...person.siblings,...ids.filter(i=>i!==id)])]
 }
 function children(parent,names){
  const existing=Object.keys(family).filter(i=>family[i].parents.includes(parent))
  for(const name of names)relative(name.toLowerCase(),name,existing,[parent])
 }
 children('p',['Kornelia'])
 children(ids[2],['Dominik'])
 children(ids[4],['Kasia','Szymon','Kacper','Julia'])
 localStorage.setItem(key,JSON.stringify(family))
 localStorage.setItem(key+'-siblings','1')
}
if(!localStorage.getItem(key+'-siblings'))addRelatives()
function addAncestors(){
 function parentOf(ids,id,name){
  const first=name.split(' ')[0].toLowerCase()
  const linked=ids.flatMap(i=>family[i].parents)
  const match=linked.find(k=>family[k].name.trim().toLowerCase().split(/\s+/)[0]===first)
  const key=match||id
  for(const i of ids){
   const parents=family[i].parents
   if(parents.includes(key)||parents.length>=2)continue
   family[key]??={name,parents:[],siblings:[],note:'Relacja Przemka'}
   parents.push(key)
  }
  return family[key]?key:null
 }
 const children=['p',...family.p.siblings.filter(i=>/^(Danuta|Andrzej|Adam|Piotr)( |$)/i.test(family[i].name))]
 const father=parentOf(children,'antoni','Antoni Smyrdek')
 parentOf(children,'stefania','Stefania')
 if(father){
  parentOf([father],'szczepan','Szczepan Smyrdek')
  parentOf([father],'maria','Maria Smyrdek')
 }
 localStorage.setItem(key,JSON.stringify(family))
 localStorage.setItem(key+'-ancestors','1')
}
if(!localStorage.getItem(key+'-ancestors'))addAncestors()
const rec=id=>records.find(r=>r.id===id)
const parish='https://parafiazywiecka.net/aktualnosci/881-wypominki-roczne-z-konkatedry'
const grave='https://parafiazywiecka.net/cmentarz-parafialny/e-cmentarz?grob=548'
const first=(ids,name)=>ids.find(id=>family[id]?.name.split(' ')[0]===name)
const antoni=first(family.p.parents,'Antoni')||'antoni'
const stefania=first(family.p.parents,'Stefania')||'stefania'
const szcz=first(family[antoni]?.parents||[],'Szczepan')||'szczepan'
const maria=first(family[antoni]?.parents||[],'Maria')||'maria'
if(family[szcz]&&family[maria]&&!localStorage.getItem(key+'-aunts')){
 for(const [id,name] of [['uncleJan','Jan'],['uncleStan','Stanisław'],['auntMaria','Maria']]){
  const other=Object.keys(family).find(k=>family[k].parents.includes(szcz)&&family[k].name.split(' ')[0]===name)
  if(!other)family[id]={name:name+' Smyrdek',parents:[szcz,maria],siblings:[],note:id==='auntMaria'?'Niepewne imię siostry Antoniego · relacja Przemka':'Brat Antoniego · wypominki żywieckie'}
 }
 localStorage.setItem(key,JSON.stringify(family))
 localStorage.setItem(key+'-aunts','1')
}
const aunt=family.auntMaria?'auntMaria':Object.keys(family).find(k=>family[k].parents.includes(szcz)&&family[k].name.startsWith('Maria'))
const husband=Object.keys(family).find(k=>family[k].name==='Antoni Lisiewicz')||'antoniLisiewicz'
if(aunt){
 const person=family[aunt]
 if(person.note==='Niepewne imię siostry Antoniego · relacja Przemka')person.note='Siostra Antoniego Smyrdka · imię na podstawie relacji Przemka i wypominków'
 family[husband]??={name:'Antoni Lisiewicz',parents:[],siblings:[],note:'Relacja Przemka i wypominki żywieckie'}
 person.spouse=husband
 family[husband].spouse=aunt
 localStorage.setItem(key,JSON.stringify(family))
}
const archive={}
function person(id,name,parents,acts,birth){
 const sources=acts.split(' ')
 archive[id]={name,parents,acts:sources,birth:birth||sources.filter(a=>a.startsWith('B')&&rec(a).name===name).map(a=>rec(a).date)[0]}
}
function kids(parents,acts){
 for(const id of acts.split(' '))person(id,rec(id).name,parents,id)
}
person('bart','Bartłomiej Smyrdek',[],'B1846-10 B1844-8 B1858-1')
person('reg','Regina Gołuch',[],'B1846-10 B1844-8 B1858-1')
const old=['bart','reg']
person('jak1835','Jakub Smyrdek',[],'S1835-2')
person('agn1835','Agnieszka',[],'S1835-2')
person('woj1835','Wojciech Gołuch',[],'S1835-2')
person('reg1835','Regina',[],'S1835-2')
for(const id of old){
 archive[id].acts.unshift('S1835-2')
 archive[id].birth='ok. 1815'
}

kids(old,'B1839-12 B1842-1 B1843-3 B1849-9 B1851-16 B1844-8 B1855-1 B1858-1 B1860-7 B1846-10')
person('wandzel','Regina Wandzel',[],'B1879-12 S1901-4')
const house=['B1846-10','wandzel']
person('grabon','Franciszek Graboń',[],'S1907-1','11.09.1882')
kids(house,'B1871-2 B1873-15 B1879-12')
archive['B1871-2'].acts.push('S1907-1')
archive['B1879-12'].acts.push('S1901-4')
person('stachura','Mikołaj Stachura',[],'S1901-4')
person('masny','Zofia Masny',[],'S1901-4')
person('aniela','Aniela Stachura',['stachura','masny'],'S1901-4','09.05.1878')
kids(house,'B1891-14')
person('a1888','Aniela Smyrdek',house,'S1912-9 S1918-1','22.03.1888')
person('fijak','Karol Fijak',[],'S1912-9','27.10.1885')
kids(['grabon','B1871-2'],'B1908-2 B1910-1 B1912-10 B1914-11')
const couple=['B1879-12','aniela']
kids(couple,'B1901-26 B1903-18 B1909-11 B1911-16 B1914-25 B1922-30')
kids(['a1888','fijak'],'B1913-21')
const cemetery='https://www.ecmentarze.pl/cmentarz/zarzecze/grave/all?page=14'
const network=[['piatek','B1873-6'],['plonka','B1896-5'],
 ['madej','B1844-8'],['gryga','B1855-1'],['mikociak','B1871-2','grabon'],
 ['wieczorek','a1888','fijak'],['piecha','mariaM'],['latanik','B1908-2'],['B1910-1','duda'],
 ['sypta','B1901-26'],['B1903-18','annaW','zondek'],['wolny','B1909-11'],['B1914-25','kubien'],
 ['stachura','masny','jakW'],['kublin','jozefU','juliaF']
]
const kinGroup=new Map()
for(const members of network)members.forEach(id=>kinGroup.set(id,members))
function spouses(id){
 const members=kinGroup.get(id)
 if(!members)return g[id]?.spouse?[g[id].spouse]:[]
 return members.filter((k,i)=>Math.abs(i-members.indexOf(id))===1)
}
const extraNotes={
 [szcz]:'Indeks urodzeń podaje 04.09.1912, ślub 24.09.1912. W obu dom 54 i ojciec Wawrzyniec. Matka występuje jako Aniela lub Anna Stachura. W Genetece Szczepan, w indeksie państwowym Stefan. Ślub z Marią Urbańską 24.01.1937.',
 [maria]:'Nazwisko rodowe potwierdzone przez Przemka. W indeksach urodzenia i ślubu ta sama data oraz dom 51. Matka w indeksie urodzenia to Maria Fijak, w ślubie Julia Fijak. Ślub Józefa z Julią w 1914 r. dotyczy domu 51.',
 'B1901-26':'W ślubie Maria, w urodzeniu Marianna. Zgodne data urodzenia, rodzice i dom 54.',
 'B1914-25':'W urodzeniu 19.07.1914, w ślubie 19.06.1914. Zgodne imiona rodziców i dom 54. Indeks państwowy podaje Janinę. Połączenie z Wiktorem jest hipotezą.',
 kubien:'Indeks ślubu podaje 1933 jako rok urodzenia przy wieku 26 lat w 1939 r. Data urodzenia wymaga sprawdzenia.',
 mariaM:'W urodzeniu 31.08.1895, w ślubie 13.08.1895. Zgodni rodzice i dom 9.',
 jakS:'Akt ślubu wskazuje 20 lat i dom nr 3. Możliwy akt urodzenia z 12.05.1800 w domu nr 3 wymaga potwierdzenia.',
 jozefU:'W obu ślubach ta sama data urodzenia. Nazwisko matki zapisano jako Rus lub Kuś.',
 'B1903-18':'W 1936 r. Anna występuje jako wdowa po Michale. W księdze zgonów są dwaj Michałowie Smyrdkowie, akt 9/1900 i 1/1930. Ten drugi może dotyczyć jej męża.',
 'B1846-10':'W księdze zgonów Zarzecza dwa wpisy o imieniu Michał, akt 9/1900 na s. 15 oraz 1/1930 na s. 74. Samo nazwisko nie rozstrzyga tożsamości.'
}
function addPerson(id,name,acts,birth,links=[]){person(id,name,links,acts,birth)}
addPerson('madej','Michał Madejczyk','S1865-1 B1841-8')
addPerson('gryga','Wojciech Gryga','S1878-5 B1854-5')
kids(['gryga','B1855-1'],'B1882-20')
addPerson('mikociak','Tomasz Mikociak','S1894-5','ok. 1867')
addPerson('mariaM','Maria Mikociak','B1895-21 S1925-7','08.1895',['mikociak','B1871-2'])
addPerson('piecha','Jan Piecha','S1925-7','15.12.1900')
addPerson('wieczorek','Franciszek Wieczorek','S1918-1','ok. 1888')
addPerson('latanik','Franciszek Łatanik','S1930-10','21.08.1901')
addPerson('duda','Aniela Duda','B1903-27 S1930-3')
addPerson('sypta','Michał Sypta','S1929-13','14.09.1904')
addPerson('annaW','Anna Wolna','S1929-16 S1936-6 B1911-4','27.01.1911')
addPerson('zondek','Feliks Zondek','S1936-6','10.04.1911')
addPerson('wolny','Michał Wolny','S1935-6','24.08.1903')
addPerson('kubien','Wiktor Kubień','S1939-3')
archive['B1914-25'].birth='1914'
addPerson('jakS','Jakub Stachura','S1820-2 S1851-5 B1800-8','ok. 1800')
addPerson('kunW','Kunegunda Wandzel','S1820-2 S1851-5','ok. 1800')
addPerson('wojW','Wojciech Wandzel','S1820-4 S1851-5','ok. 1793')
addPerson('agnK','Agnieszka Kliś','S1820-4 S1851-5','ok. 1800')
addPerson('wawS','Wawrzyniec Stachura','B1828-10 S1851-5 B1854-15',null,['jakS','kunW'])
addPerson('marW','Marianna Wandzel','S1851-5 B1854-15','ok. 1831',['wojW','agnK'])
addPerson('stachura','Mikołaj Stachura','B1854-15 S1876-5 B1878-9 S1901-4',null,['wawS','marW'])
addPerson('ignM','Ignacy Masny','S1867-3')
addPerson('annP','Anna Pezdek','S1867-3')
addPerson('masny','Zofia Masna','S1867-3 S1876-5 B1878-9 S1901-4','ok. 1849',['ignM','annP'])
addPerson('jakW','Jakub Wolny','S1867-3 S1876-5','ok. 1835')
addPerson('kublin','Marianna Kublin','S1911-3 S1914-5','10.01.1888')
addPerson('michU','Michał Urbański','S1911-3 S1914-5')
addPerson('marK','Marianna Kuś / Rus','S1911-3 S1914-5')
addPerson('michF','Michał Fijak','B1884-14 S1914-5')
addPerson('marP','Marianna Pasierbek','B1884-14 S1914-5')
addPerson('jozefU','Józef Urbański','S1911-3 S1914-5 S1937-2','19.11.1887',['michU','marK'])
addPerson('juliaF','Julia Fijak','B1884-14 S1914-5 S1937-2',null,['michF','marP'])
for(const [id,act] of Object.entries({'B1844-8':'S1865-1','B1855-1':'S1878-5','B1871-2':'S1894-5',a1888:'B1888-8',aniela:'B1878-9',fijak:'B1885-21','B1908-2':'S1930-10','B1910-1':'S1930-3','B1901-26':'S1929-13','B1903-18':'S1929-16','B1909-11':'S1935-6','B1914-25':'S1939-3'}))archive[id].acts.push(act)
if(family[maria]){
 const p=family[maria]
 if(['Maria Smyrdek','Maria'].includes(p.name))p.name='Maria Smyrdek z d. Urbańska'
 p.birth||='24.02.1919'
 p.acts=['B1919-8','S1937-2']
}
if(family[szcz]){
 family[szcz].birth||='09.1912'
 family[szcz].acts=['B1912-20','S1937-2']
}
if(aunt){
 const p=family[aunt]
 if(p.name==='Maria Smyrdek')p.name='Maria Lisiewicz z d. Smyrdek'
 p.birth||='22.01.1941';p.death||='09.03.1993'
 family[husband].birth||='08.02.1937';family[husband].death||='20.09.2022'
}
localStorage.setItem(key,JSON.stringify(family))

kids(['madej','B1844-8'],'B1873-6 B1876-1')
kids(['gryga','B1855-1'],'B1896-5')
kids(['mikociak','B1871-2'],'B1897-7 B1899-19')
addPerson('piatek','Wojciech Piątek','S1899-4','ok. 1876')
addPerson('plonka','Wincenty Płonka','S1922-4','11.01.1900')
for(const [id,act] of Object.entries({grabon:'B1882-18',wolny:'B1903-17',zondek:'B1911-8','B1873-6':'S1899-4','B1896-5':'S1922-4'}))archive[id].acts.push(act)
// Only attach a birthplace from the person's own birth record.
for(const [id,p] of Object.entries({...family,...archive})){
 if(!p.birth||p.birth.startsWith('ok.')||p.birthplace)continue
 const birth=p.acts?.filter(k=>k.startsWith('B')).map(rec).find(r=>r.date===p.birth||r.date.endsWith('.'+p.birth))
 if(birth)p.birthplace=birth.place
}
function birthLabel(p){return [p.birth?'ur. '+p.birth:'',p.birthplace].filter(Boolean).join(' · ')}
const hypotheses={
 bart:{parents:['jak1835','agn1835'],act:'S1835-2',why:'Ślub z 1835 r. i późniejsze urodzenia łączy dom 45. Indeks ślubu nie podaje nazwiska rodowego Agnieszki. Akt urodzenia Bartłomieja z 1811 r. nie pasuje dokładnie do wieku 20 lat przy ślubie.'},
 reg:{parents:['woj1835','reg1835'],act:'S1835-2',why:'W akcie ślubu z domu 45 panna młoda jest zapisana jako Gołuszka. W aktach dzieci występuje Gołuch. Rodzice według indeksu ślubu, identyfikacja wymaga potwierdzenia.'},
 [szcz]:{parents:couple,act:'B1912-20',why:'Rozbieżne dni urodzenia i imię matki. Porównaj akt 20/1912 i ślub 2/1937.'},
 'B1846-10':{partner:'wandzel',act:'B1846-10',why:'W akcie urodzenia Wawrzyńca jest Michał. Michał ur. 06.08.1846 to możliwy ojciec. W 1870 r. Michał z domu 54 poślubił Katarzynę Michalską. Brakuje aktu małżeństwa z Reginą Wandzel.'}
}
archive['B1846-10'].acts.push('S1870-4')
extraNotes['B1846-10']+=' W domu 54 odnotowano także Michała urodzonego 29.08.1855, syna Jana i Zofii Bożek. W chwili narodzin Agnieszki w 1871 r. miałby 15 lat.'
archive['B1846-10'].acts.push('B1855-12')
extraNotes['B1842-1']=extraNotes['B1843-3']='Dwa akty o tym imieniu w domu 45. Nie ustalono, czy to dwaj bracia, czy błąd wpisu.'

let g,focus=null,scale=1,x=0,y=0,bounds,points

function parents(id){
 if(g[id].parents.length)return g[id].parents
 if(id===maria)return ['jozefU','juliaF']
 return hypotheses[id]?.parents||[]
}
function guess(id){return hypotheses[id]&&!g[id].parents.length}
function center(id,amount=.93){
 const n=points[id];if(!n)return
 scale=amount;x=map.clientWidth/2-n.x*scale;y=map.clientHeight/2-n.y*scale;position()
}
function nearby(){
 const ids=Object.keys(family).filter(id=>points[id])
 const xs=ids.map(id=>points[id].x),ys=ids.map(id=>points[id].y)
 const w=map.clientWidth,h=map.clientHeight
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
 scale=Math.max(w<760 ? Math.min(.80,(w-24)/448,(h-134)/710) : .60,Math.min(1.08,(w-54)/(r-l+200),(h-148)/(b-t+100)))
 const pair=points[antoni]&&points[stefania]?(points[antoni].x+points[stefania].x)/2:points.p.x
 x=w/2-(scale*(r-l+200)>w?pair:(l+r)/2)*scale
 y=h/2+6-(h<520?points.p.y:(t+b)/2)*scale
 position()
}
function fit(){
 scale=Math.min(1.05,(map.clientWidth-34)/bounds.w,(map.clientHeight-158)/bounds.h)
 x=map.clientWidth/2-bounds.cx*scale;y=map.clientHeight/2+13-bounds.cy*scale;position()
}
let frame=0
function position(){
 if(frame)return
 if(!world.style.transform){paintPosition();return}
 frame=requestAnimationFrame(paintPosition)
}
function paintPosition(){
  frame=0
  const dx=x+scale*bounds.left,dy=y+scale*bounds.top
  world.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')'
  const percent=Math.round(scale*100)+'%'
  if($('#fit').textContent!==percent)$('#fit').textContent=percent
}
function zoom(f,cx=map.clientWidth/2,cy=map.clientHeight/2){let z=Math.min(2.3,Math.max(.07,scale*f));x=cx+(x-cx)*z/scale;y=cy+(y-cy)*z/scale;scale=z;position()}
$('#fit').onclick=()=>fit(true);$('#minus').onclick=()=>zoom(.82);$('#plus').onclick=()=>zoom(1.22)
map.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.9:1.1,e.clientX,e.clientY-map.getBoundingClientRect().top)}
let drag,moved=false,pinch
const pointers=new Map()
function local(e){
 const r=map.getBoundingClientRect()
 return {x:e.clientX-r.left,y:e.clientY-r.top}
}
function gesture(){
 const [a,b]=pointers.values()
 return {cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
}
function resetGesture(){
 if(pointers.size===2){
  const m=gesture()
  pinch={...m,scale,wx:(m.cx-x)/scale,wy:(m.cy-y)/scale}
  moved=true;drag=null
 }else if(pointers.size===1){
  const a=pointers.values().next().value
  drag={x:a.x-x,y:a.y-y};pinch=null
 }else{drag=null;pinch=null}
}
map.onpointerdown=e=>{
 if(e.button!==0||pointers.size>=2)return
 if(!pointers.size)moved=false
 pointers.set(e.pointerId,local(e))
 e.target.setPointerCapture(e.pointerId)
 resetGesture()
}
map.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 const a=local(e)
 pointers.set(e.pointerId,a)
 if(pinch){
  const m=gesture()
  scale=Math.min(2.8,Math.max(.07,pinch.scale*m.d/pinch.d))
  x=m.cx-pinch.wx*scale;y=m.cy-pinch.wy*scale
  position()
 }else if(drag){
  const nx=a.x-drag.x,ny=a.y-drag.y
  if(moved||Math.hypot(nx-x,ny-y)>5){
   moved=true;x=nx;y=ny;position()
  }
 }
}
map.onpointerup=map.onpointercancel=map.onlostpointercapture=e=>{
 if(pointers.delete(e.pointerId))resetGesture()
}
map.addEventListener('click',e=>{if(moved&&e.detail){e.preventDefault();e.stopPropagation()}},true)
window.addEventListener('resize',()=>{if(g&&map.clientWidth)nearby()})
function kin(id){
 const p=family[id],ids=Object.keys(family)
 return {parents:p.parents,siblings:ids.filter(i=>i!==id&&(p.siblings?.includes(i)||family[i].parents.some(k=>p.parents.includes(k)))),children:ids.filter(i=>family[i].parents.includes(id))}
}
const labels={parent:'Dodaj rodzica',sibling:'Dodaj rodzeństwo',child:'Dodaj dziecko'}

const uncertain=id=>id==='B1846-10'||id==='kubien'||guess(id)||(id==='auntMaria'&&g[id].note.includes('Niepewne'))
function draw(){
 g={...archive,...family}
 const ids=Object.keys(g),levels={p:0}
 for(let i=0;i<ids.length;i++){
  let changed=false
  for(const id of ids){
   for(const rel of [...parents(id),...(g[id].siblings||[]),...spouses(id)]){
    const step=parents(id).includes(rel)?1:0
    if(id in levels&&!(rel in levels)){levels[rel]=levels[id]-step;changed=true}
    if(rel in levels&&!(id in levels)){levels[id]=levels[rel]+step;changed=true}
   }
  }
  if(!changed)break
 }
 points={}
 const rows={}
 for(const id of ids)(rows[levels[id]??-6]??=[]).push(id)
 const children=new Map(),partners=new Map()
 function pair(a,b){
  if(a&&b&&!partners.has(a)&&!partners.has(b)){
   partners.set(a,b);partners.set(b,a)
  }
 }
 for(const id of ids){
  const pp=parents(id)
  pair(id,g[id].spouse)
  if(!pp.length)continue
  if(pp.length===2)pair(...pp)
  const key=pp.join('|')
  if(!children.has(key))children.set(key,[])
  children.get(key).push(id)
 }
 // Position a couple as one unit. Reserve room for each group of children.
 const order=['jak1835','agn1835','woj1835','reg1835','bart','reg','B1839-12','B1842-1','B1843-3','B1844-8','B1855-1','B1846-10','wandzel','B1849-9','B1851-16','B1858-1','B1860-7','stachura','masny',
 'B1873-6','B1876-1','B1882-20','B1896-5','grabon','B1871-2','B1873-15','B1891-14','a1888','fijak','B1879-12','aniela',
 'mariaM','B1897-7','B1899-19','B1908-2','B1910-1','B1912-10','B1914-11','B1913-21','B1901-26','B1903-18','B1909-11','B1911-16',
 szcz,maria,'B1914-25','B1922-30','uncleJan',antoni,stefania,'uncleStan',aunt,husband,
 'danuta','andrzej','p','adam','piotr']
 const priority=id=>order.includes(id)?order.indexOf(id):100+ids.indexOf(id)
 const units=[]
 const seen=new Set()
 const ordered=ids.slice().sort((a,b)=>priority(a)-priority(b))
 for(const id of ordered){
  if(seen.has(id))continue
  const partner=partners.get(id)
  const members=kinGroup.get(id)||(partner?[id,partner]:[id])
  members.forEach(k=>seen.add(k))
  const kids=ids.filter(k=>parents(k).some(p=>members.includes(p)))
  units.push({members,kids,level:levels[id]??-6,half:96+(members.length-1)*128})
 }
 function lane(unit){
  const pp=unit.members.flatMap(parents)
  return pp.length?Math.min(...pp.map(priority)):priority(unit.members[0])
 }
 for(const level of Object.keys(rows).map(Number).sort((a,b)=>b-a)){
  const group=units.filter(u=>u.level===level)
  if(level>0)group.sort((a,b)=>lane(a)-lane(b))
  // Subtrees with descendants anchor the row. Expand outward for leaf nodes.
  let edge=0
  for(const [i,u] of group.entries()){
   const prev=group[i-1]
   const gap=prev&&lane(prev)===lane(u)?26:74
   u.offset=edge+gap+u.half
   edge=u.offset+u.half
   const xx=u.kids.map(k=>points[k]?.x).filter(Number.isFinite)
   if(xx.length)u.target=(Math.min(...xx)+Math.max(...xx))/2
  }
  const anchors=group.filter(u=>u.target!=null)
  if(!anchors.length){group[0].target=0;anchors.push(group[0])}
  let shift=anchors[0].target-anchors[0].offset
  for(const u of group){
   if(u.target!=null)shift=Math.max(shift,u.target-u.offset)
   u.x=u.offset+shift
   u.members.forEach((id,i)=>points[id]={x:u.x+(i-(u.members.length-1)/2)*256,y:level*207})
  }
 }
 // Bring each leaf family under its own parent without overlapping neighbours.
 for(const level of Object.keys(rows).map(Number).sort((a,b)=>a-b)){
  const group=units.filter(u=>u.level===level).sort((a,b)=>a.x-b.x)
  const blocks=[]
  for(const u of group){
   const key=u.members.flatMap(parents).join('|')
   if(!key||u.kids.length||u.members.length>1){blocks.push({list:[u]});continue}
   if(blocks.at(-1)?.key===key)blocks.at(-1).list.push(u)
   else blocks.push({key,list:[u]})
  }
  for(const [i,{key,list}] of blocks.entries()){
   if(!key)continue
   const pp=key.split('|'),first=list[0],last=list.at(-1)
   const prev=blocks[i-1]?.list.at(-1),next=blocks[i+1]?.list[0]
   const aim=pp.reduce((s,k)=>s+points[k].x,0)/pp.length
   const min=prev?prev.x+prev.half+136-first.x:-Infinity
   const max=next?next.x-next.half-136-last.x:Infinity
   const delta=Math.min(max,Math.max(min,aim-(first.x+last.x)/2))
   if(min>max)continue
   for(const u of list){u.x+=delta;points[u.members[0]].x=u.x}
  }
 }
 const xs=Object.values(points).map(v=>v.x),ys=Object.values(points).map(v=>v.y)
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
 bounds={left:l-120,top:t-70,w:r-l+240,h:b-t+140,cx:(l+r)/2,cy:(t+b)/2}
 let paths=''
 function stroke(d,cls,from,to){
  paths+='<path class="'+cls+'" data-from="'+esc(from)+'" data-to="'+esc(to)+'" d="'+d+'"/>'
 }
 for(const u of units){
  if(u.members.length<2)continue
  const y=points[u.members[0]].y
  for(let i=1;i<u.members.length;i++){
   const a=u.members[i-1],b=u.members[i],mx=(points[a].x+points[b].x)/2
   stroke('M'+(mx-36)+' '+y+'h72',(b==='kubien'||a==='B1846-10'&&b==='wandzel')?'union unknown':'union',a,b)
   paths+='<circle class="join" cx="'+mx+'" cy="'+y+'" r="10"/>'
  }
 }
 for(const [key,kids] of children){
  const pp=key.split('|')
  const sx=pp.reduce((s,k)=>s+points[k].x,0)/pp.length,sy=points[pp[0]].y
  const fork=sy+78
  stroke('M'+sx+' '+(sy+(pp.length===1?40:8))+'V'+fork,'stem',key,kids.join('|'))
  for(const id of kids){
   const {x:tx,y:ty}=points[id]
   const end=ty-43
   const curve='M'+sx+' '+fork+' C'+sx+' '+(fork+37)+' '+tx+' '+(end-52)+' '+tx+' '+end
   stroke(curve,uncertain(id)?'branch unknown':'branch',key,id)
   paths+='<circle class="tip '+(uncertain(id)?'unknown':'')+'" cx="'+tx+'" cy="'+end+'" r="6"/>'
  }
  paths+='<circle class="join fork" cx="'+sx+'" cy="'+fork+'" r="7"/>'
 }
 // Keep every path inside its SVG viewport while WebKit moves the layer.
 world.style.width=bounds.w+'px'
 world.style.height=bounds.h+'px'
 const view=[bounds.left,bounds.top,bounds.w,bounds.h].join(' ')
 world.innerHTML='<svg class="edges" viewBox="'+view+'" width="'+bounds.w+'" height="'+bounds.h+'" fill="none">'+paths+'</svg>'
 function trace(id){
  const active=new Set(),down=new Set(),up=new Set()
  function walk(k,dir){
   if(dir.has(k))return
   dir.add(k);active.add(k)
   for(const next of dir===up?parents(k):ids.filter(n=>parents(n).includes(k)))walk(next,dir)
  }
  if(id){walk(id,down);walk(id,up);if(partners.has(id))active.add(partners.get(id));spouses(id).forEach(k=>active.add(k))}
  world.classList.toggle('tracing',!!id)
  for(const el of world.querySelectorAll('.card'))el.classList.toggle('lit',active.has(el.dataset.id))
  for(const path of world.querySelectorAll('path')){
   const on=path.dataset.from.split('|').some(k=>active.has(k))&&path.dataset.to.split('|').some(k=>active.has(k))
   path.classList.toggle('lit',on)
  }
 }
 const options=$('#people');options.innerHTML='<option value="">Znajdź osobę…</option>'
 for(const id of ids.sort((a,b)=>g[a].name.localeCompare(g[b].name,'pl'))){
  const n=points[id],p=g[id],btn=document.createElement('button')
  const detail=[birthLabel(p),p.death&&'zm. '+p.death].filter(Boolean).join(' · ')
  options.add(new Option(p.name+(detail?' · '+detail:''),id))
  btn.dataset.id=id
  btn.className='card '+(id===focus?'focus ':'')+(uncertain(id)?'uncertain ':'')+(archive[id]?'historical':'')
  btn.style.left=n.x-bounds.left-96+'px';btn.style.top=n.y-bounds.top-43+'px'
  const subtitle=[birthLabel(p),p.death&&'zm. '+p.death].filter(Boolean)
  if(guess(id)||id==='B1846-10')subtitle.push('Niepewne powiązanie')
  btn.innerHTML='<strong>'+esc(p.name)+(uncertain(id)?' ?':'')+'</strong>'+subtitle.map(d=>'<small>'+esc(d)+'</small>').join('')
  btn.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag)trace(id)}
  btn.onpointerleave=e=>{if(e.pointerType==='mouse'&&world.classList.contains('tracing'))trace()}
  btn.onfocus=()=>{if(btn.matches(':focus-visible'))trace(id)}
  btn.onblur=()=>{if(world.classList.contains('tracing'))trace()}
  btn.onclick=e=>{if(!moved||!e.detail)profile(id)}
  world.append(btn)
 }
 $('#status').textContent=ids.length+' osób · '+Object.keys(rows).length+' pokoleń'
 nearby()
}
function clearSelection(){focus=null;world.classList.remove('tracing');world.querySelectorAll('.focus').forEach(el=>el.classList.remove('focus'))}
function go(id){focus=id;world.querySelectorAll('button').forEach(el=>el.classList.toggle('focus',el.dataset.id===id));center(id)}
$('#people').onchange=e=>{if(e.target.value)go(e.target.value);e.target.value=''}
$('#home').onclick=()=>{clearSelection();nearby()}
$('#tree').onclick=()=>{clearSelection();fit()}
function show(html){dialog.innerHTML='<button aria-label="Zamknij" class="close">×</button>'+html;dialog.onclose=()=>{if(!dialog.open)dialog.replaceChildren()};dialog.querySelector('.close').onclick=()=>dialog.close();dialog.showModal()}
function profile(id){
 const p=g[id]
 let note=''
 const children=Object.keys(g).filter(k=>parents(k).includes(id))
 for(const [label,links] of [[guess(id)?'Możliwi rodzice':'Rodzice',parents(id)],['Małżeństwa',spouses(id)],['Dzieci',children]]){
  if(links.length)note+='<small>'+label+'</small><div class="relatives">'+links.map(k=>'<button data-jump="'+esc(k)+'">'+esc(g[k].name)+(uncertain(k)?' ?':'')+'</button>').join('')+'</div>'
 }
 if(p.spouse)note+='<p><strong>'+(id===aunt?'Mąż':'Żona')+' · '+esc(g[p.spouse].name)+'</strong><br><a target="_blank" rel="noreferrer" href="'+parish+'">Wypominki żywieckie 2024/25 ↗</a><br>Parafia wymienia Antoniego Lisiewicza z żoną Marią. Pokrewieństwo Marii z Antonim Smyrdkiem podał Przemek.</p>'
 if((guess(id)&&id!==szcz)||id==='B1846-10')note+='<p class="warning">'+hypotheses[id].why+'</p>'
 if([szcz,maria,antoni,'uncleJan','uncleStan'].includes(id))note+='<p><a target="_blank" rel="noreferrer" href="'+parish+'">Wypominki żywieckie 2024/25 ↗</a><br>Szczepan i Maria zostali wymienieni z synami Janem, Antonim i Stanisławem.</p>'
 if(['uncleStan',maria].includes(id))note+='<p><a target="_blank" rel="noreferrer" href="'+grave+'">Grób 14/03/09 · do sprawdzenia ↗</a><br>Maria Smyrdek (12.09.1937 – 16.09.2002) i Stanisław Smyrdek (11.07.1937 – 23.12.2004). Brak informacji o pokrewieństwie.</p>'
 if([antoni,stefania].includes(id))note+='<p><a href="https://www.lodygowice.pl/news/zlote-gody-w-gminie-lodygowice" target="_blank" rel="noreferrer">Złote gody · Łodygowice 2018 ↗</a><br>W wykazie jest para Stefania i Antoni Smyrdek. Zbieżność imion wymaga sprawdzenia.</p>'
 if(id===stefania)note+='<p><a href="https://www.ecmentarze.pl/en/cemetery/zarzecze/grave/anniversaries" target="_blank" rel="noreferrer">Zarzecze · Stefania Smyrdek ↗</a><br>Data zgonu 21.01.2014 nie pasuje do jubileuszu w 2018 r. Możliwa inna osoba.</p>'
 if(extraNotes[id])note+='<p>'+esc(extraNotes[id])+'</p>'
 if(id===aunt||id===husband)note+='<p><a href="'+cemetery+'" target="_blank" rel="noreferrer">Cmentarz w Zarzeczu · wspólny wpis Lisiewiczów ↗</a></p>'
 if(['B1846-10','B1903-18'].includes(id))note+='<a href="https://www.szukajwarchiwach.gov.pl/ru/jednostka/-/jednostka/44227538" target="_blank" rel="noreferrer">Księga zgonów · Zarzecze ↗</a>'
 if(p.birth?.startsWith('ok.'))note+='<p>Rok przybliżony na podstawie wieku w indeksie ślubu.</p>'
 const acts=p.acts||[]
 show('<small>'+(archive[id]?'Archiwum rodzinne':'Rodzina Smyrdek')+'</small><h2>'+esc(p.name)+'</h2><p>'+esc([birthLabel(p),p.death&&'zm. '+p.death,p.note].filter(Boolean).join(' · '))+'</p>'+note+acts.map(k=>entry(rec(k))).join('')+'<button class="primary" id="center">Wyśrodkuj</button>')
 for(const button of dialog.querySelectorAll('[data-jump]'))button.onclick=()=>{dialog.close();go(button.dataset.jump)}
 $('#center').onclick=()=>{dialog.close();go(id)}
 if(family[id]){
  for(const role of ['edit','child','sibling','parent']){
   if(role==='parent'&&parents(id).length>=2)continue
   const btn=document.createElement('button')
   btn.id=role;btn.textContent=labels[role]||'Edytuj'
   btn.onclick=()=>{focus=id;edit(role==='edit'?id:null,role)}
   dialog.append(btn)
  }
 }
}
function edit(id,role){
 const p=family[id]||{}
 show('<small>'+esc(family[focus].name)+'</small><h2>'+(labels[role]||'Edytuj osobę')+'</h2><form><label>Imię i nazwisko<input name="person" required maxlength="70" pattern=".*\\S.*" autofocus value="'+esc(p.name)+'"></label><label>Data lub rok urodzenia<input name="birth" maxlength="24" value="'+esc(p.birth)+'"></label><label>Miejsce urodzenia<input name="birthplace" maxlength="48" value="'+esc(p.birthplace)+'"></label><label>Data lub rok śmierci<input name="death" maxlength="24" value="'+esc(p.death)+'"></label><label>Źródło lub notatka<input name="note" value="'+esc(p.note)+'"></label><p>Zmiany zostaną zapisane w tej przeglądarce.</p><button class="primary">Zapisz</button></form>')
 $('form').onsubmit=e=>{
 e.preventDefault();const f=new FormData(e.target),n=id||crypto.randomUUID(),root=family[focus],k=kin(focus)
 const person=family[n]={parents:[],siblings:[],...p,name:f.get('person').trim(),birth:f.get('birth'),birthplace:f.get('birthplace').trim(),death:f.get('death'),note:f.get('note')}
 if(role==='child')person.parents.push(focus)
 if(role==='parent')for(let a of [focus,...k.siblings]){if(family[a].parents.length<2)family[a].parents.push(n)}
 if(role==='sibling'){person.parents=[...root.parents];person.siblings=[focus,...k.siblings];person.siblings.forEach(a=>family[a].siblings.push(n))}
 localStorage.setItem(key,JSON.stringify(family));dialog.close();draw()}
}
const types={B:'Urodzenie',S:'Ślub',D:'Zgon'}
function entry(r){
 const type=r.id[0],year=r.id.slice(1,5),rid=r.rid||{B:9298,S:10298,D:9509}[type]
 const url='https://geneteka.genealodzy.pl/index.php?op=gt&lang=pol&w=12sl&rid='+rid+'&bdm='+type+'&search_lastname='+encodeURIComponent(r.term||'Smyrdek')+'&from_date='+year+'&to_date='+year
 return '<div class="row"><aside>'+esc(r.date)+'<small>'+esc(r.event||types[type])+'</small></aside><section><strong>'+esc(r.name)+'</strong><div class="note">'+(r.event?'':'Akt '+esc(r.id.split('-')[1])+' · ')+esc(r.place)+(r.note?' · '+esc(r.note):'')+'</div></section><div><a target="_blank" rel="noreferrer" href="'+url+'">Geneteka ↗</a>'+(r.book?'<br><a target="_blank" rel="noreferrer" href="'+esc(r.book)+'">Archiwum ↗</a>':'')+(r.scan?'<br><a target="_blank" rel="noreferrer" href="'+esc(r.scan)+'">Skan ↗</a>':'')+'</div></div>'}
function filter(){
 const normalize=v=>v.toLowerCase().replace(/szmyrdek|smerdek|szmyrka/g,'smyrdek')
 const q=normalize($('input[type=search]').value.trim())
 $('#list').innerHTML=records.filter(r=>r.id.startsWith($('#kind').value)&&normalize([r.name,r.note,r.date,r.place].join(' ')).includes(q)).map(entry).join('')||'<p>Brak pasujących metryk.</p>'}
$('.filters').oninput=filter
$('#oldest').onclick=()=>{$('#kind').value='';$('input[type=search]').value='1678';filter()}
$('#allRecords').onclick=()=>{$('#kind').value='';$('input[type=search]').value='';filter()}
$('#archive b').textContent=records.length
$('#archive').onclick=()=>{$('article').hidden=false;filter();$('article input').focus()}
$('#closeRecords').onclick=()=>$('article').hidden=true
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('article').hidden=true})
$('#save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({family,archive,hypotheses,records,network,extraNotes,links:Object.fromEntries(Object.keys(g).map(k=>[k,parents(k)]))},null,2)],{type:'application/json'}));a.download='smyrdek.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
draw()
