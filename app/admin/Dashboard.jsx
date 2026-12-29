'use client'
import Shell from './Shell'
import Backup from '../Backup'
import {useState,useEffect,useRef} from 'react'
import {Search,MapPin,UserPlus,Phone,MessageCircle,Share2,X,SlidersHorizontal,Check,Handshake,Users,ChevronDown} from 'lucide-react'
import {PhotoInput,Face,Score,Feedback,Review} from '../profile'
import {towns,jobs,groups} from '../catalog'
const wa=(msg,n='0719780053')=>'https://wa.me/94'+n.slice(1)+'?text='+encodeURIComponent(msg)
const labels=['ලත්පඳුර','බදුරලිය','මතුගම','අගලවත්ත']
const heading=i=>jobs[i][0]+' • '+jobs[i][1]
export default function Home({manage=false}){
const [area,A]=useState(''),[query,Q]=useState(''),[group,G]=useState(0),[modal,M]=useState(''),[job,J]=useState(null),[workers,W]=useState([]),[admin,U]=useState(false),[err,E]=useState(''),[offline,O]=useState(false),[busy,B]=useState(false),[loading,L]=useState(true),[status,S]=useState('all')
const dialog=useRef()
const [reviews,REV]=useState([]),[pid,PID]=useState(''),[back,BACK]=useState('find')
const person=workers.find(w=>w.id===pid)

 function show(m){M(m);E('');window.scrollTo(0,0)}
 useEffect(()=>{refresh();show('admin')},[])
 async function refresh(){
 try{let r=await fetch(manage?"/api/workers?manage=1":"/api/workers",{cache:'no-store'});if(!r.ok)throw Error();let d=await r.json();REV(d.reviews);W(d.workers);U(manage&&d.admin);O(false)}catch{O(true)}finally{L(false)}
}
async function send(b){
 B(true);E('')
 try{let r=await fetch('/api/workers',{method:'POST',headers:{'Content-Type':'application/json','X-Worklink':'1'},body:JSON.stringify(b)})
 if(!r.ok)return E(await r.json());await refresh();if(!b.action){if(b.kind==='feedback')show('reviewed');else{reset('all');show('admin')}}
 }catch{E('Save failed. Check the fields and connection, then retry.')}finally{B(false)}
}
function submit(e){e.preventDefault();let f=new FormData(e.target),areas=f.getAll('areas'),jobs=f.getAll('jobs').map(Number)
 if(!areas.length||!jobs.length)return E('ප්‍රදේශයක් සහ වැඩ වර්ගයක් තෝරන්න.')
 if(f.get('photo')==='loading')return E('Please wait for your photo preview.')
 send({id:person?.id,publicPhone:f.has("publicPhone"),areas,jobs,photo:f.get('photo'),years:f.get('years'),rates:f.get('rates'),hours:f.get('hours'),name:f.get('name'),bio:f.get('bio'),phone:f.get('phone').replace(/\s/g,''),consent:f.has('consent')})}

 const [rs,RS]=useState('all')
 function reset(s){Q('');A('');J(null);S(s)}
 const shown=workers.filter(w=>(status==='all'||status===w.status)&&(!area||w.areas.includes(area))&&(job===null||w.jobs.includes(job))&&[w.name,w.phone,...w.jobs.map(heading),...w.areas].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const opts=['all','listed','pending','hidden']
 const home=modal==='admin',tab=home?'Workers':modal==='moderate'?'Feedback':modal==='edit'?(person?'Edit worker':'Add worker'):'Import HTML'
 if(!admin)return <p>{loading?'Loading directory…':'Could not load directory. Reload and sign in.'}</p>
 return <Shell worker tab={tab} busy={busy} error={offline?'Offline. Reload to check changes.':err} go={l=>{RS('all');show(l==='Workers'?'admin':l==='Feedback'?'moderate':'import')}} add={home?()=>{PID('');show('edit')}:null}
 stats={home?[['All workers',workers.length,()=>reset('all')],['Listed',workers.filter(w=>w.status==='listed').length,()=>reset('listed')],['New feedback',reviews.filter(r=>r.status==='pending').length,()=>{RS('pending');show('moderate')}],['Hidden',workers.filter(w=>w.status==='hidden').length,()=>reset('hidden')]]:[]}>
 {home&&<>
 <div className="dfilter"><input type="search" value={query} onChange={e=>Q(e.target.value)} placeholder="Search name, phone or service"/><select value={area} onChange={e=>A(e.target.value)}><option value="">All areas</option>{towns.map(t=><option key={t}>{t}</option>)}</select><select value={job??''} onChange={e=>J(e.target.value===''?null:Number(e.target.value))}><option value="">All services</option>{jobs.map((j,i)=><option key={i} value={i}>{j[1]}</option>)}</select><select value={status} onChange={e=>S(e.target.value)}>{opts.map(o=><option key={o} value={o}>{o==='all'?'All statuses':o}</option>)}</select></div>
 <div className="drow"><strong>{shown.length} workers</strong><button onClick={()=>reset('all')}>Reset filters</button></div>
 {!shown.length&&<p>No matching workers.</p>}
 {shown.map(w=><div className="ditem" key={w.id}><Face w={w}/><div><strong>{w.name}</strong><small>{w.jobs.map(i=>jobs[i][1]).join(', ')||'Choose a service'}</small><small>{w.areas.join(', ')}</small>{w.phone&&<a href={'tel:'+w.phone}>{w.phone} · {w.extra.publicPhone?'Public':'Private'}</a>}</div><div><em className={w.status==='listed'?'':'warn'}>{w.status}</em><Score reviews={reviews.filter(r=>r.worker===w.id&&r.status==='listed')}/></div>
 <div className="dactions"><button disabled={busy} onClick={()=>{PID(w.id);show('edit')}}>Edit</button>{['listed','hidden','delete'].filter(a=>a!==w.status).map(a=><button key={a} className={a==='delete'?'danger':''} disabled={busy} onClick={()=>{if(a!=='delete'||confirm('Delete '+w.name+' and all their reviews?'))send({action:a,id:w.id})}}>{a==='listed'?'Publish':a==='hidden'?'Hide':'Delete'}</button>)}</div></div>)}
 </>}
 {modal==='moderate'&&<div className="dfilter">{opts.map(o=><button key={o} onClick={()=>RS(o)} className={rs===o?'dark':''}>{o} · {reviews.filter(r=>o==='all'||r.status===o).length}</button>)}</div>}
 {modal==='moderate'&&admin&&<><button onClick={()=>show('admin')}>Manage workers</button>{!reviews.length&&<p>No reviews received yet.</p>}{reviews.filter(r=>rs==="all"||r.status===rs).map(r=><article key={r.id}><strong>{workers.find(w=>w.id===r.worker)?.name} · {r.status}</strong><Review r={r}/><div className="line">{['listed','hidden','delete'].filter(a=>a!==r.status).map(a=><button key={a} disabled={busy} onClick={()=>{if(a!=='delete'||confirm('Delete feedback?'))send({action:a,review:true,id:r.id})}}>{a==='listed'?'Approve':a==='hidden'?'Hide':'Delete'}</button>)}</div></article>)}<button onClick={refresh}>Refresh</button></>}
 {modal==='edit'&&admin&&<form onSubmit={submit}>
<label>නම · Name<input name="name" required maxLength={70} defaultValue={person?.name}/></label>
<fieldset><legend>ප්‍රදේශය · Area</legend>{towns.map(a=><label key={a}><input type="checkbox" name="areas" value={a} defaultChecked={person?person.areas.includes(a):area===a}/>{a}</label>)}</fieldset>
<fieldset><legend>වැඩ වර්ගය · Service</legend>{jobs.map((_,i)=><label key={i}><input name="jobs" type="checkbox" value={i} defaultChecked={person?person.jobs.includes(i):job===i}/>{heading(i)}</label>)}</fieldset>
<details open><summary>අමතර විස්තර · Optional details</summary><div className="extras">
<label>Phone (optional)<input name="phone" type="tel" pattern="0[0-9]{9}" defaultValue={person?.phone} placeholder="07XXXXXXXX"/></label>
<label><input name="publicPhone" type="checkbox" defaultChecked={person?!!person.extra.publicPhone:false}/> Show number publicly with worker permission · අංකය පෙන්වන්න</label>
{person?.extra.photo&&<Face w={person}/>}<PhotoInput/>
<label>Experience in years<input type="number" name="years" min="0" max="99" defaultValue={person?.extra.years}/></label><label>Rates<input name="rates" maxLength={100} defaultValue={person?.extra.rates}/></label><label>Availability<input name="hours" maxLength={100} defaultValue={person?.extra.hours}/></label><label>About<textarea maxLength={600} name="bio" defaultValue={person?.bio}/></label></div></details>
<small>Only list details and photos with permission. Visitors can contact workers directly when the number is public.</small>
<button className="dark" disabled={busy}>{busy?'Saving…':person?'Save changes':'Save & list worker'}</button><button type="button" onClick={()=>show('admin')}>Cancel</button></form>}

 {modal==='import'&&<Backup existing={workers} towns={towns} jobs={jobs} commit={async(rows,done)=>{
  try{for(let {name,phone,areas,jobs,photo,rates,publicPhone} of rows){
   const res=await fetch('/api/workers',{method:'POST',headers:{'Content-Type':'application/json','X-Worklink':'1'},body:JSON.stringify({name,phone,areas,jobs,photo,rates,publicPhone})})
   if(!res.ok)throw Error(name+' · '+await res.json())
   done(rows.find(r=>!r.done&&r.name===name&&r.phone===phone))
  }}finally{await refresh();S('listed')}
 }}/>}
 </Shell>
 }
 