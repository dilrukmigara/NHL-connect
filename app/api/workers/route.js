import {neon} from '@neondatabase/serverless'
import {env} from 'cloudflare:workers'
import {owner} from '../../guard'
import {towns,jobs} from '../../catalog'
export const dynamic='force-dynamic'
const json=(obj,status=200)=>Response.json(obj,{status,headers:{'cache-control':'private,no-store'}})
export async function GET(req){
 const db=neon(env.DATABASE_URL)
 const admin=(new URL(req.url).searchParams.has('manage')||new URL(req.url).searchParams.has('photo'))&&await owner(req),id=req&&new URL(req.url).searchParams.get('photo')
 if(id){
 const [row]=await db`SELECT status,extra FROM nlh_connect.workers WHERE id=${id}`
 if(!row||(!admin&&row.status!=='listed')||!JSON.parse(row.extra||'{}').photo)return json(null,404)
 const f=await env.BUCKET.get('avatar/'+id)
 return f?new Response(f.body,{headers:{'Content-Type':'image/jpeg','Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'}}):json(null,404)
 }
 const [results,reviews]=await db.transaction([
 db`SELECT * FROM nlh_connect.workers WHERE ${admin}::boolean OR status='listed' ORDER BY created DESC`,
 db`SELECT r.* FROM nlh_connect.reviews r JOIN nlh_connect.workers w ON w.id=r.worker WHERE ${admin}::boolean OR (r.status='listed' AND w.status='listed') ORDER BY r.created DESC`
 ])
 return json({admin,reviews:reviews.map(r=>({...r,created:Number(r.created)})),workers:results.map(w=>({...w,created:Number(w.created),phone:admin||JSON.parse(w.extra||'{}').publicPhone===true?w.phone:undefined,extra:JSON.parse(w.extra||'{}'),areas:JSON.parse(w.areas),jobs:JSON.parse(w.jobs).filter(i=>jobs[i])})).filter(w=>admin||w.jobs.length)})
}
const valid=(s,max)=>typeof s==='string'&&s.length<=max
async function upload(id,data){
 if(!valid(data,1600000)||!data.startsWith('data:image/jpeg;base64,/9j/'))return false
 let bytes
 try{bytes=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))}catch{return false}
 if(bytes.length<100||bytes.at(-2)!==255||bytes.at(-1)!==217)return false
 await env.BUCKET.put('avatar/'+id,bytes);return true
}
export async function POST(req){
 if(req.headers.get('x-worklink')!=='1'||req.headers.get('sec-fetch-site')==='cross-site')return json('Access denied',403)
 let b=await req.json(),db=neon(env.DATABASE_URL),now=Date.now()
 if(b.kind==='feedback'){
 const {worker,author,rating,body}=b
 if(!b.consent||!valid(worker,50)||!valid(author,60)||!author.trim()||!valid(body,900)||!body.trim()||!Number.isInteger(rating)||rating<1||rating>5)return json('Check review details.',400)
 const r=await db`INSERT INTO nlh_connect.reviews (id,worker,author,rating,body,status,created)
 SELECT ${crypto.randomUUID()},${worker},${author.trim()},${rating}::int,${body.trim()},'pending',${now}::bigint
 WHERE EXISTS (SELECT 1 FROM nlh_connect.workers WHERE id=${worker} AND status='listed')
 AND NOT EXISTS (SELECT 1 FROM nlh_connect.reviews WHERE worker=${worker} AND author=${author.trim()} AND created>${now-60000}) RETURNING id`
 return r.length?json(true):json('Already sent or profile unavailable.',409)
 }
 if(!await owner(req))return json('Access denied',403)
 if(b.action){
 if(!['listed','hidden','delete'].includes(b.action))return json('Invalid action',400)
 const table=b.review?'nlh_connect.reviews':'nlh_connect.workers'
 if(b.action==='delete'){
 await db.query('DELETE FROM '+table+' WHERE id=$1',[b.id])
 if(!b.review)await env.BUCKET.delete('avatar/'+b.id)
 }else await db.query('UPDATE '+table+' SET status=$1 WHERE id=$2',[b.action,b.id])
 return json(true)
 }
 const {areas,phone='',name,bio='',years='',rates='',hours=''}=b
 if(!valid(name,70)||!name.trim()||!valid(bio,600)||!valid(years,2)||!valid(rates,100)||!valid(hours,100)||typeof phone!=='string'||(phone&&!/^0\d{9}$/.test(phone))||!Array.isArray(areas)||!areas.length||areas.length>4||!areas.every(a=>towns.includes(a))||!Array.isArray(b.jobs)||!b.jobs.length||b.jobs.length>24||!b.jobs.every(i=>Number.isInteger(i)&&i>=0&&i<jobs.length&&jobs[i]))return json('Check your details and select an area and a service.',400)
 const id=b.id||crypto.randomUUID()
 const prev=b.id?(await db`SELECT extra FROM nlh_connect.workers WHERE id=${id}`)[0]:null
 if(b.id&&!prev)return json('Profile not found',404)
 const extra={...JSON.parse(prev?.extra||'{}'),years,rates,hours,publicPhone:!!phone&&b.publicPhone===true}
 if(b.photo){
  if(!await upload(id,b.photo))return json('Invalid photo',400)
  extra.photo=now
 }
 const fields=[name.trim(),phone,JSON.stringify(areas),JSON.stringify(b.jobs),bio,JSON.stringify(extra)]
 if(prev)await db.query('UPDATE nlh_connect.workers SET name=$1,phone=$2,areas=$3,jobs=$4,bio=$5,extra=$6 WHERE id=$7',[...fields,id])
 else await db.query("INSERT INTO nlh_connect.workers (name,phone,areas,jobs,bio,extra,id,status,created) VALUES ($1,$2,$3,$4,$5,$6,$7,'listed',$8)",[...fields,id,now])
 return json(true)
}
