import {useState,useEffect} from 'react';
import {supabase,configured} from '../supabase';
import {ImagePlus,Trash2,Save,Eye,EyeOff,LoaderCircle} from 'lucide-react';
export function Notice(){return !configured?<div className="notice"><b>Backend not configured.</b> Public pages are in preview mode. Add your new REGNANT Supabase URL and publishable/anon key to <code>.env</code>; content is not being saved yet.</div>:null}
export function SectionTitle({eyebrow,title,desc}){return <div className="section-title"><span>{eyebrow}</span><h1>{title}</h1>{desc&&<p>{desc}</p>}</div>}
export function Empty({children='Nothing published here yet.'}){return <div className="empty">{children}</div>}
export function ConfirmDelete({onDelete}){return <button className="icon-btn danger" title="Delete" onClick={()=>{if(window.confirm('Delete this item? This cannot be undone.'))onDelete()}}><Trash2 size={16}/></button>}
export async function uploadImage(file,folder){
 if(!configured) throw new Error('Supabase is not configured. Upload disabled.');
 if(!file) return null;
 if(!file.type.startsWith('image/')) throw new Error('Choose an image file.');
 if(file.size>12*1024*1024) throw new Error('Image must be 12 MB or smaller.');
 const ext=(file.name.split('.').pop()||'jpg').replace(/[^a-z0-9]/gi,'');
 const path=`${folder}/${crypto.randomUUID()}.${ext}`;
 const {error}=await supabase.storage.from('rgt-media').upload(path,file,{upsert:false,contentType:file.type});
 if(error)throw error;
 return path;
}
export function ImagePicker({value,onChange,multiple=false,label='Upload image'}){
 const [preview,setPreview]=useState(value||'');
 useEffect(()=>{setPreview(value||'')},[value]);
 const [busy,setBusy]=useState(false),[err,setErr]=useState('');
 async function choose(e){
  const fs=[...(e.target.files||[])]; if(!fs.length)return;
  setBusy(true);setErr('');
  try{
   const paths=[];for(const f of fs)paths.push(await uploadImage(f,'uploads'));
   onChange(multiple?[...(value||[]),...paths]:paths[0]);
   if(!multiple)setPreview(supabase.storage.from('rgt-media').getPublicUrl(paths[0]).data.publicUrl);
  }catch(x){setErr(x.message)}finally{setBusy(false);e.target.value=''}
 }
 const url=typeof value==='string'&&value? (value.startsWith('http')?value:supabase?.storage.from('rgt-media').getPublicUrl(value).data.publicUrl):preview;
 return <div className="upload"><label className="upload-btn"><ImagePlus size={17}/>{busy?'Uploading…':label}<input type="file" accept="image/*" multiple={multiple} onChange={choose}/></label>{url&&<img className="upload-preview" src={url} alt="Upload preview"/>}{multiple&&value?.length>0&&<small>{value.length} image(s) selected</small>}{value&&!multiple&&<button type="button" className="text-btn" onClick={()=>{onChange(null);setPreview('')}}>Remove image</button>}{err&&<small className="error">{err}</small>}</div>
}
export function AdminForm({table,initial={},fields,onSaved,onCancel,folder='uploads'}){
 const [data,setData]=useState(initial),[busy,setBusy]=useState(false),[error,setError]=useState(''),[tournaments,setTournaments]=useState([]);
 useEffect(()=>{if(table==='tournament_results'){supabase.from('tournaments').select('id,title').order('created_at',{ascending:false}).then(({data,error})=>{if(error)setError(error.message);else setTournaments(data||[])})}},[table]);
 const change=(k,v)=>setData(d=>({...d,[k]:v}));
 async function save(e){e.preventDefault();setBusy(true);setError('');
  try{
   if(!configured)throw new Error('Supabase is not configured.');
   const payload={...data,updated_at:new Date().toISOString()};
   let q=initial.id?supabase.from(table).update(payload).eq('id',initial.id):supabase.from(table).insert(payload);
   const {error}=await q;if(error)throw error;onSaved();
  }catch(x){setError(x.message)}finally{setBusy(false)}
 }
 return <form className="admin-form" onSubmit={save}>{fields.map(f=><label key={f.key}>{f.label}{f.type==='image'||f.type==='images'?<ImagePicker value={data[f.key]} multiple={f.type==='images'} onChange={v=>change(f.key,v)} label={f.label}/>:f.type==='textarea'?<textarea required={f.required} rows="4" value={data[f.key]||''} onChange={e=>change(f.key,e.target.value)}/>:f.type==='tournament'?<select required value={data[f.key]||''} onChange={e=>change(f.key,e.target.value)}><option value=''>Select tournament</option>{tournaments.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select>:f.type==='select'?<select value={data[f.key]||f.options[0]} onChange={e=>change(f.key,e.target.value)}>{f.options.map(o=><option key={o}>{o}</option>)}</select>:f.type==='checkbox'?<input type="checkbox" checked={!!data[f.key]} onChange={e=>change(f.key,e.target.checked)}/>:<input type={f.type||'text'} required={f.required} value={data[f.key]??''} onChange={e=>change(f.key,e.target.value)}/>}</label>)}{error&&<p className="error">{error}</p>}<div className="form-actions"><button className="btn primary" disabled={busy}>{busy?'Saving…':'Save changes'}</button><button type="button" className="btn ghost" onClick={onCancel}>Cancel</button></div></form>
}
export async function getRows(table,order='created_at'){if(!configured)return [];const {data,error}=await supabase.from(table).select('*').order(order,{ascending:false});if(error)throw error;return data||[]}
export async function removeRow(table,id){if(!configured)throw new Error('Supabase is not configured.');const {error}=await supabase.from(table).delete().eq('id',id);if(error)throw error}
export function PublishTag({published}){return <span className={`tag ${published?'live':'draft'}`}>{published?'Published':'Draft'}</span>}
