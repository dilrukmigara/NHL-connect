'use client'
import {useState} from 'react'
export function PhotoInput(){
 const [src,set]=useState(''),[error,E]=useState(''),[loading,L]=useState(false)
 async function change(e){
 const file=e.target.files[0];set('');E('');if(!file)return
 const url=URL.createObjectURL(file);L(true)
 try{
 const img=new Image();img.src=url;await img.decode()
 const c=document.createElement('canvas'),s=Math.min(1,960/Math.max(img.naturalWidth,img.naturalHeight))
 c.width=img.naturalWidth*s;c.height=img.naturalHeight*s
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
 const value=c.toDataURL('image/jpeg',.85)
 if(!value.startsWith('data:image/jpeg;')||value.length>1600000)throw Error()
 set(value)
 }catch{E('Please try a different photo or JPEG.');e.target.value=''}finally{URL.revokeObjectURL(url);L(false)}
 }
 return <div className="photobox"><label>ඔබේ ඡායාරූපය · Profile photo<input type="file" accept="image/*" disabled={loading} onChange={change}/></label><input type="hidden" name="photo" value={loading?"loading":src}/>{loading&&'Preparing photo…'}{error&&<p role="alert">{error}</p>}{src&&<img className="portrait" alt="Preview" src={src}/>}</div>
}
export function Face({w}){
 return w.extra.photo?<img className="portrait" src={'/api/workers?photo='+w.id+'&v='+w.extra.photo} alt={w.name}/>:<span className="portrait">{w.name.slice(0,1)}</span>
}
export function Score({reviews}){if(!reviews.length)return null;
 return <span className="score">{reviews.length?'★ '+(reviews.reduce((n,r)=>n+r.rating,0)/reviews.length).toFixed(1)+' / 5 · '+reviews.length+' reviews':'No reviews yet'}</span>
}
export function Review({r}){return <div className="review"><b>{r.author}</b> · {new Date(r.created).toLocaleDateString('en-GB')}<div className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div><p>{r.body}</p></div>}
export function Feedback({w,send,busy}){
 const [stars,set]=useState(0)
 return <form className="feedback" onSubmit={e=>{e.preventDefault();const f=new FormData(e.target);send({kind:'feedback',worker:w.id,rating:stars,author:f.get('author'),body:f.get('body'),consent:f.has('consent')})}}>
 <strong>ඔබේ අදහස ලියන්න · Leave feedback</strong>
 <div className="starrow">{[1,2,3,4,5].map(i=><button key={i} type="button" aria-label={i+' stars'} aria-pressed={i===stars} onClick={()=>set(i)}>{i<=stars?'★':'☆'}</button>)}</div>
 <label>Display name<input required maxLength={60} name="author"/></label>
 <label>ලබාගත් සේවාව ගැන ඔබේ අදහස<textarea required name="body" maxLength={900} rows={4}/></label>
 <label><input type="checkbox" required name="consent"/> මම මෙම සේවාව ලබාගත් අතර මගේ නම සහ අදහස පළ කිරීමට එකඟ වෙමි.</label>
 <button className="dark" disabled={!stars||busy}>Submit for approval</button></form>
}
