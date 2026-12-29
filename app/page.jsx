'use client'
import Backup from './Backup'
import {useState,useEffect,useRef} from 'react'
import {ArrowUpRight,ArrowRight,Search,MapPin,UserPlus,Phone,MessageCircle,Share2,X,SlidersHorizontal,Check,Handshake,Users,ChevronDown} from 'lucide-react'
import {PhotoInput,Face,Score,Feedback,Review} from './profile'
import {towns,jobs,groups} from './catalog'
const wa=(msg,n='0719780053')=>'https://wa.me/94'+n.slice(1)+'?text='+encodeURIComponent(msg)
const labels=['ලත්පඳුර','බදුරලිය','මතුගම','අගලවත්ත']
const heading=i=>jobs[i][0]+' • '+jobs[i][1]
export default function Home({manage=false}){
const [area,A]=useState(''),[query,Q]=useState(''),[group,G]=useState(0),[modal,M]=useState(''),[job,J]=useState(null),[workers,W]=useState([]),[admin,U]=useState(false),[err,E]=useState(''),[offline,O]=useState(false),[busy,B]=useState(false),[loading,L]=useState(true),[status,S]=useState('listed')
const dialog=useRef()
const [reviews,REV]=useState([]),[pid,PID]=useState(''),[back,BACK]=useState('find')
const person=workers.find(w=>w.id===pid)
const published=id=>reviews.filter(r=>r.worker===id&&r.status==='listed')
function show(m){dialog.current.scrollTop=0;M(m);E('');if(!m)dialog.current.close();else{if(!dialog.current.open)dialog.current.showModal();dialog.current.scrollTop=0}}
function choose(i){J(i);show('find')}
async function refresh(){
 try{let r=await fetch(manage?"/api/workers?manage=1":"/api/workers",{cache:'no-store'});if(!r.ok)throw Error();let d=await r.json();REV(d.reviews);W(d.workers);U(manage&&d.admin);O(false)}catch{O(true)}finally{L(false)}
}
useEffect(()=>{if(manage){refresh().then(()=>show("admin"));return}refresh();let p=new URLSearchParams(location.search),a=p.get('area'),j=p.get('job');if(towns.includes(a))A(a);if(p.has("profile")){PID(p.get("profile"));show("profile")}else if(j&&jobs[+j])choose(+j);else if(p.get('join'))show('join')},[])
async function send(b){
 B(true);E('')
 try{let r=await fetch('/api/workers',{method:'POST',headers:{'Content-Type':'application/json','X-Worklink':'1'},body:JSON.stringify(b)})
 if(!r.ok)return E(await r.json());await refresh();if(!b.action){if(b.kind==='feedback')show('reviewed');else{if(!b.id)S('listed');show('admin')}}
 }catch{E('Save failed. Check the fields and connection, then retry.')}finally{B(false)}
}
function submit(e){e.preventDefault();let f=new FormData(e.target),areas=f.getAll('areas'),jobs=f.getAll('jobs').map(Number)
 if(!areas.length||!jobs.length)return E('ප්‍රදේශයක් සහ වැඩ වර්ගයක් තෝරන්න.')
 if(f.get('photo')==='loading')return E('Please wait for your photo preview.')
 send({id:person?.id,publicPhone:f.has("publicPhone"),areas,jobs,photo:f.get('photo'),years:f.get('years'),rates:f.get('rates'),hours:f.get('hours'),name:f.get('name'),bio:f.get('bio'),phone:f.get('phone').replace(/\s/g,''),consent:f.has('consent')})}
let listed=workers.filter(w=>w.jobs.length&&w.status==='listed'&&(!area||w.areas.includes(area)))
let matches=listed.filter(w=>job===null||w.jobs.includes(job))
let results=jobs.map((_,i)=>i).filter(i=>(!group||jobs[i][2]===group)&&query.trim().toLowerCase().split(/\s+/).every(q=>jobs[i].join(' ').toLowerCase().includes(q)))
const locationSelect=<label className="location"><MapPin/><select aria-label="Service area" value={area} onChange={e=>A(e.target.value)}><option value="">All 4 areas</option>{towns.map((t,i)=><option key={t} value={t}>{t} · {labels[i]}</option>)}</select><ChevronDown size={16}/></label>
const joinLink=wa('NLH Connect එකට සේවා සපයන්නෙකු ලෙස එක්වීමට කැමතියි.\nනම: \nප්‍රදේශය: \nවැඩ වර්ගය: ')
function contact(w){
 const text='NLH Connect • '+w.name+' • '+(job===null?w.jobs.map(i=>jobs[i][1]).join(', '):heading(job))+' • '+(area||w.areas.join(', '))
 return w.phone&&w.extra.publicPhone?<div className="line"><a className="dark" href={'tel:'+w.phone}><Phone/>{w.phone}</a>{w.phone.startsWith('07')&&<a href={wa('Hi, I found your profile on '+text,w.phone)}><MessageCircle/>WhatsApp</a>}</div>:<a className="dark" href={wa(text+' • Please arrange this service.')}><MessageCircle/>Ask NLH</a>
}
function worker(w,manage=false){return <article key={w.id}><button className="profileBtn" onClick={()=>{PID(w.id);BACK(manage?'admin':'find');show('profile')}}><Face w={w}/><span><strong>{w.name}</strong><Score reviews={published(w.id)}/>View profile</span></button><p>{w.areas.join(' • ')}</p><p>{w.jobs.map(i=>jobs[i][0]).join(', ')||'Select a new service'}</p>{manage?<div className="line"><button onClick={()=>{PID(w.id);show('edit')}}>Edit details</button>{w.phone&&<a href={'tel:'+w.phone}>{w.phone}</a>}</div>:contact(w)}{manage&&<div className="line">{['listed','hidden','delete'].filter(a=>a!==w.status).map(a=><button key={a} disabled={busy} onClick={()=>{if(a!=='delete'||confirm('Delete this listing?'))send({action:a,id:w.id})}}>{a==='listed'?'Approve':a==='hidden'?'Hide':'Delete'}</button>)}</div>}</article>}
return <>
<header><nav><a className="brand" href="/"><img src="/connect.webp" alt="NLH Connect"/></a><a className="navfind" href="#services">සේවා</a><button onClick={()=>{J(null);show('find')}}><Users/>සේවා සපයන්නන්</button><button className="dark" onClick={()=>show('join')}>එක්වන්න <ArrowUpRight/></button></nav></header>
<main>
<section className="welcome">
<div className="pitch">
<div className="region"><MapPin/> KALUTARA DISTRICT</div>
<h1>වැඩක් කරගන්නද?<br/><em>වැඩක් හොයාගන්නද?</em></h1>
<p>අවශ්‍යතාවයට විසඳුමක්. දක්ෂතාවයට අවස්ථාවක්.</p>
<div className="routes"><a href="#services"><Search/>සේවාවක් සොයන්න</a><button onClick={()=>show('join')}><UserPlus/>සේවා සපයන්නෙකු ලෙස එක්වන්න</button></div>
</div>
<div className="scene"><img src="/local.webp" alt="නිවසක වඩු වැඩ ගැන සාකච්ඡා කරන දෙදෙනෙක්"/></div>
</section>
<section id="services">
<div className="pick"><strong><MapPin/> ප්‍රදේශය</strong><div>{['',...towns].map((t,i)=><button key={t} aria-pressed={area===t} onClick={()=>A(t===area?'':t)}>{area===t&&<Check/>}{i?labels[i-1]:'සියල්ල'}</button>)}</div></div>
<div className="heading"><h2>සේවා සොයන්න <small>{results.length} / 24</small></h2><label className="search"><Search/><input type="search" aria-label="Search services" placeholder="වඩු, JCB, plumbing…" value={query} onChange={e=>Q(e.target.value)}/></label></div>
</section>
<div className="filters">{groups.map((g,i)=><button key={g} aria-pressed={group===i} onClick={()=>G(i)}>{["සියල්ල","ඉදිකිරීම්","නිවස","ඉඩම් හා යන්ත්‍ර","අලුත්වැඩියා","වෙනත්"][i]}</button>)}</div>
<div className="grid">{results.map(i=><button className="tile" key={i} onClick={()=>choose(i)}><img loading={i<6?'eager':'lazy'} src={'/job'+i+'.webp'} alt=""/><div><strong>{jobs[i][0]}</strong><span>{jobs[i][1]}{admin&&' · '+listed.filter(w=>w.jobs.includes(i)).length+' listed'}</span><ArrowUpRight/></div></button>)}</div>
{!results.length&&<article>No matching services. <button onClick={()=>{Q('');G(0)}}>Show all</button><button onClick={()=>choose(26)}>Ask for another service</button></article>}
<section className="partner"><Handshake size={40}/><div><strong>ඔබත් ප්‍රදේශයේ ව්‍යාපාරිකයෙක්ද?</strong><p>ඔබ දන්නා දක්ෂ සේවා සපයන්නන් අපට හඳුන්වා දෙන්න.</p></div><button className="dark" onClick={()=>show('partner')}>අප හා එක්වන්න</button></section>
<footer><span>Powered by <a href="https://goaldigitalsweb.vercel.app/">Goal Digitals</a></span><button onClick={()=>show('partner')}><Share2/>Share</button>{admin&&<button onClick={()=>{J(null);show('admin')}}>Manage workers</button>}</footer></main>
<dialog ref={dialog} onCancel={()=>M('')}><div className="title"><strong>{({profile:'Worker profile',reviewed:'Feedback received',moderate:'Review feedback',edit:person?'Edit worker':'Add worker',find:job===null?'Local workers':heading(job),admin:'Manage workers',thanks:'Request received',join:'NLH Connect සමඟ එක්වන්න',partner:'Share NLH Connect'})[modal]}</strong><button aria-label="Close" disabled={busy} onClick={()=>show('')}><X/></button></div>
{modal==='find'&&<>{locationSelect}{loading?<p>Loading…</p>:offline?<button onClick={refresh}>Connection failed · Retry</button>:matches.length?matches.map(w=>worker(w)):<p>මෙම තේරීමට තවම ලියාපදිංචි සේවා සපයන්නන් නැහැ. අවශ්‍ය වැඩේ WhatsApp හරහා අපට කියන්න.</p>}
<a className="dark" href={wa('NLH Connect request: '+(job===null?'Local help':heading(job))+' • '+(area||'Kalutara district'))}><MessageCircle/>Ask NLH on WhatsApp</a></>}
{modal==='profile'&&(loading?<p>Loading…</p>:!person?<p>Profile unavailable.</p>:<>
<button onClick={()=>show(back)}>Back to directory</button>
<section className="identity"><Face w={person}/><h2>{person.name}</h2><Score reviews={published(person.id)}/><p>{person.areas.join(' • ')}</p></section>
{contact(person)}
<div><strong>සේවා · Services</strong>{person.jobs.map(i=><p key={i}>{heading(i)}</p>)}</div>
{person.bio&&<p className="introText">{person.bio}</p>}
{person.extra.years&&<div>Experience · {person.extra.years} years</div>}
{person.extra.rates&&<div>Rates · {person.extra.rates}</div>}
{person.extra.hours&&<div>Availability · {person.extra.hours}</div>}
{person.status==='listed'&&<a href={'https://wa.me/?text='+encodeURIComponent(person.name+' • NLH Connect '+'https://nlh-worklink.fabulousduck4.chatgpt.site/?profile='+person.id)}><Share2/>Share profile</a>}
{admin&&<button onClick={()=>show('edit')}>Edit details</button>}

{published(person.id).length>0&&<h3>Customer feedback ({published(person.id).length})</h3>}
{published(person.id).map(r=><Review key={r.id} r={r}/>)}
{person.status==='listed'&&<details><summary>Leave feedback · අදහසක් ලියන්න</summary><Feedback w={person} busy={busy} send={send}/></details>}</>)}
{modal==='moderate'&&admin&&<><button onClick={()=>show('admin')}>Manage workers</button>{!reviews.length&&<p>No reviews received yet.</p>}{reviews.map(r=><article key={r.id}><strong>{workers.find(w=>w.id===r.worker)?.name} · {r.status}</strong><Review r={r}/><div className="line">{['listed','hidden','delete'].filter(a=>a!==r.status).map(a=><button key={a} disabled={busy} onClick={()=>{if(a!=='delete'||confirm('Delete feedback?'))send({action:a,review:true,id:r.id})}}>{a==='listed'?'Approve':a==='hidden'?'Hide':'Delete'}</button>)}</div></article>)}<button onClick={refresh}>Refresh</button></>}
{modal==='reviewed'&&<p>ස්තූතියි! ඔබේ අදහස අනුමත කළ පසු ප්‍රතිචාර අතර පෙන්වනු ලැබේ.</p>}
 {modal==='edit'&&admin&&<form onSubmit={submit}>
<label>නම · Name<input name="name" required maxLength={70} defaultValue={person?.name}/></label>
<fieldset><legend>ප්‍රදේශය · Area</legend>{towns.map(a=><label key={a}><input type="checkbox" name="areas" value={a} defaultChecked={person?person.areas.includes(a):area===a}/>{a}</label>)}</fieldset>
<fieldset><legend>වැඩ වර්ගය · Service</legend>{jobs.map((_,i)=><label key={i}><input name="jobs" type="checkbox" value={i} defaultChecked={person?person.jobs.includes(i):job===i}/>{heading(i)}</label>)}</fieldset>
<details><summary>අමතර විස්තර · Optional details</summary><div className="extras">
<label>Phone (optional)<input name="phone" type="tel" pattern="0[0-9]{9}" defaultValue={person?.phone} placeholder="07XXXXXXXX"/></label>
<label><input name="publicPhone" type="checkbox" defaultChecked={person?!!person.extra.publicPhone:false}/> Show number publicly with worker permission · අංකය පෙන්වන්න</label>
{person?.extra.photo&&<Face w={person}/>}<PhotoInput/>
<label>Experience in years<input type="number" name="years" min="0" max="99" defaultValue={person?.extra.years}/></label><label>Rates<input name="rates" maxLength={100} defaultValue={person?.extra.rates}/></label><label>Availability<input name="hours" maxLength={100} defaultValue={person?.extra.hours}/></label><label>About<textarea maxLength={600} name="bio" defaultValue={person?.bio}/></label></div></details>
<small>Only list details and photos with permission. Visitors can contact workers directly when the number is public.</small>
<button className="dark" disabled={busy}>{busy?'Saving…':person?'Save changes':'Save & list worker'}</button><button type="button" onClick={()=>show('admin')}>Cancel</button></form>}
{modal==='admin'&&admin&&<><Backup existing={workers} towns={towns} jobs={jobs} commit={async(rows,done)=>{
  try{for(let {name,phone,areas,jobs,photo,rates,publicPhone} of rows){
   const res=await fetch('/api/workers',{method:'POST',headers:{'Content-Type':'application/json','X-Worklink':'1'},body:JSON.stringify({name,phone,areas,jobs,photo,rates,publicPhone})})
   if(!res.ok)throw Error(name+' · '+await res.json())
   done(rows.find(r=>!r.done&&r.name===name&&r.phone===phone))
  }}finally{await refresh();S('listed')}
 }}/><button onClick={()=>{PID('');show('edit')}}>+ Add worker</button><button className="dark" onClick={()=>show('moderate')}>Feedback · {reviews.filter(r=>r.status==='pending').length} pending</button><div className="filters">{['pending','listed','hidden'].map(s=><button key={s} aria-pressed={s===status} onClick={()=>S(s)}>{s} ({workers.filter(w=>w.status===s).length})</button>)}</div>{workers.filter(w=>w.status===status).map(w=>worker(w,true))}<button onClick={refresh}>Refresh</button></>}
{modal==='join'&&<div className="onboard"><strong>ඔබේ සේවාව තවත් ගම්වලට හඳුන්වා දෙන්න.</strong><p>ඔබේ නම, කරන වැඩ වර්ග සහ යන්න පුළුවන් ප්‍රදේශ අපට WhatsApp කරන්න. කැමති නම් ඔබේ ඡායාරූපයකුත් එවන්න.</p><p>ඔබේ දුරකථන අංකය පළ කරන්න කැමතිද කියලත් සඳහන් කරන්න. අපි විස්තර බලලා ඔබේ සේවාව ලැයිස්තුවට එක් කරන්නම්.</p><a className="dark" href={joinLink}><MessageCircle/>WhatsApp · 071 978 0053</a></div>}
{modal==='partner'&&<><p>To list a worker, contact NLH directly.</p><a href={joinLink}>Join as a worker via WhatsApp</a><a className="dark" href={wa('I would like to partner with NLH Connect. Shop name and area: ')}>Contact NLH Connect</a><a href={'https://wa.me/?text='+encodeURIComponent('NLH Connect • '+'https://nlh-worklink.fabulousduck4.chatgpt.site/')}>Share directory via WhatsApp</a></>}
{err&&<p className="error" role="alert">{err}</p>}</dialog></>}
