import {useEffect,useState,useRef} from 'react';
import {Link,useParams} from 'react-router-dom';
import {Instagram,Youtube,MessageCircle,Users,ArrowUpRight,Mail,CalendarDays,ChevronRight,ChevronLeft} from 'lucide-react';
import {Instagram as FaInstagram,Youtube as FaYoutube,Twitter as FaXTwitter,Facebook as FaFacebookF} from 'lucide-react';
import {SectionTitle,Empty,Notice,getRows} from '../components/Ui';
import {fallback,socialNames} from '../data';
import {supabase,configured} from '../supabase';
function DiscordIcon(){return <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.7 5.3a18 18 0 0 0-4.4-1.4l-.6 1.2a16 16 0 0 0-5.4 0l-.6-1.2a18 18 0 0 0-4.4 1.4C1.5 9.4.7 13.4 1.1 17.3a18 18 0 0 0 5.4 2.7l1.2-2a11 11 0 0 1-1.9-.9l.5-.4a13 13 0 0 0 11.4 0l.5.4a11 11 0 0 1-1.9.9l1.2 2a18 18 0 0 0 5.4-2.7c.5-4.5-.8-8.5-3.2-12zM8.7 14.8c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z"/></svg>}
function WhatsappIcon(){return <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 3.5A11.8 11.8 0 0 0 2 17.7L.5 23.5l6-1.6A11.8 11.8 0 0 0 20.5 3.5zM12 21a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.5.9.9-3.4-.2-.4A9.8 9.8 0 1 1 12 21zm5.4-7.3c-.3-.2-1.7-.8-2-.9-.3-.1-.5-.2-.7.2-.2.3-.7.9-.9 1.1-.2.2-.3.2-.7.1-.3-.2-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.5l-.9-2.1c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.9 1.1 2.9.7 3.4.7s1.7-.7 1.9-1.3c.2-.6.2-1.1.2-1.3-.1-.2-.3-.3-.7-.5z"/></svg>}
const icons=[FaInstagram,FaYoutube,DiscordIcon,WhatsappIcon,FaXTwitter,FaFacebookF,Users];
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const imgUrl=p=>!p?'':p.startsWith('http')?p:supabase?.storage.from('rgt-media').getPublicUrl(p).data.publicUrl;
function useRows(table,seed=[]){const [rows,setRows]=useState(seed);useEffect(()=>{if(configured)getRows(table).then(setRows).catch(console.error)},[table]);return rows}
export function Home(){
const tours=useRows('tournaments',[]),players=useRows('roster_players',[]),updates=useRows('homepage_updates',[]);
const pastTours=tours.filter(t=>t.published&&t.status==='completed');
const pastScroll=useRef(null);
const [pastIndex,setPastIndex]=useState(0);
const [s,setS]=useState(fallback.site_settings);
useEffect(()=>{if(configured)supabase.from('site_settings').select('*').eq('id',1).maybeSingle().then(({data})=>data&&setS(data))},[]);
const latestUpdates=updates.filter(x=>x.published).sort((a,b)=>new Date(b.publication_date)-new Date(a.publication_date)).slice(0,3);

return <>
<section className="hero hero-centered rgt-home-hero">
<div className="hero-watermark"><img src="/regnant-logo.jpg" alt=""/></div>
<div className="hero-copy rgt-home-copy">
<span className="eyebrow">RGT / REGNANT ESPORTS</span>
<h1>REGNANT<br/><em>ESPORTS</em></h1>
<p className="rgt-tagline">BUILT TO CONQUER. BORN TO RULE.</p>
<Link className="btn primary" to="/tournament">EXPLORE TOURNAMENTS <ArrowUpRight size={17}/></Link>
</div>
<span className="hero-index">RGT / 001</span>
</section>

<section className="home-highlights">
<div><span>01 / COMPETE</span><b>{tours.length||'—'}</b><small>Tournaments</small></div>
<div><span>02 / TEAM</span><b>{players.length||'—'}</b><small>Roster players</small></div>
<div><span>03 / LATEST</span><b>{updates.length||'—'}</b><small>Updates</small></div>
</section>

<section className="rgt-home-news">
<div className="rgt-news-heading">
<div><span className="eyebrow">RGT / LATEST INTEL</span><h2>THE LATEST <em>UPDATES</em></h2></div>
<Link to="/updates">ALL UPDATES <ArrowUpRight size={16}/></Link>
</div>
{latestUpdates.length ?
<div className="home-news-grid">
{latestUpdates.map(u=><article className="home-news-card" key={u.id}>
{u.image_path ? <img src={imgUrl(u.image_path)} alt={u.title}/> : <div className="home-news-placeholder">RGT / UPDATE</div>}
<div className="home-news-copy">
<span className="eyebrow">{u.publication_date||'RGT UPDATE'}</span>
<h3>{u.title}</h3>
<p>{u.description}</p>
</div>
</article>)}
</div>
: <div className="rgt-news-empty">NEW ANNOUNCEMENTS COMING SOON.</div>}
</section>

{pastTours.length>0&&<section className="rgt-past-section">
<div className="rgt-news-heading">
<div><h2>PAST <em>TOURNAMENTS</em></h2></div>
</div>
<div className="past-tournament-track" ref={pastScroll} onScroll={e=>setPastIndex(Math.round(e.currentTarget.scrollLeft/e.currentTarget.clientWidth))}>
{pastTours.map(t=><Link className="past-tournament-card" to={`/tournament/${t.id}`} key={t.id}>
<div className="past-tournament-poster">{(t.tournament_logo_path||t.poster_path)?<img src={imgUrl(t.tournament_logo_path||t.poster_path)} alt={t.title}/>:<div className="poster-empty">RGT<br/>TOURNAMENT</div>}</div>
<div className="past-tournament-copy"><span className="eyebrow">{t.game||'RGT EVENT'} · COMPLETED</span><h3>{t.title}</h3><span className="past-result-link">VIEW RESULTS <ArrowUpRight size={15}/></span></div>
</Link>)}
</div>
<div className="past-tournament-dots">{pastTours.map((t,i)=><button key={t.id} className={pastIndex===i?"active":""} aria-label={"Tournament "+(i+1)} onClick={()=>pastScroll.current?.scrollTo({left:pastScroll.current.clientWidth*i,behavior:"smooth"})}/>)}</div>
</section>}

<section className="home-about about-panel">
<span className="eyebrow">RGT / WHO WE ARE</span>
<img src="/regnant-logo.jpg" alt="REGNANT ESPORTS logo"/>
<h2>REGNANT ESPORTS <em>(RGT)</em></h2>
<h3>RULE THE GAME.</h3>
<p>{s.about_text}</p>
</section>
</>
}
export function Tournaments(){const rows=useRows('tournaments',[]).filter(x=>x.published&&x.status!=='completed');return <div className="content-wrap"><SectionTitle eyebrow="RGT / COMPETITION" title="TOURNAMENTS" desc="Every challenge is another chance to rule the game."/><Notice/>{rows.length?<div className="tournament-grid">{rows.map(t=><article className="tournament-card" key={t.id}><div className="poster">{t.poster_path?<img src={imgUrl(t.poster_path)} alt={`${t.title} poster`}/>:<div className="poster-empty">RGT<br/>TOURNAMENT</div>}</div><div className="card-copy"><span className="eyebrow">{t.game||'RGT EVENT'} · {t.event_date||'DATE TBA'}</span><h2>{t.title}</h2><p>{t.description}</p>{t.registration_url&&<a className="btn primary" href={t.registration_url} target="_blank" rel="noreferrer">Register Now <ArrowUpRight size={16}/></a>} <Link className="btn outline" to={`/tournament/${t.id}`}>View Result <ArrowUpRight size={16}/></Link></div></article>)}</div>:<Empty>No published tournaments yet. Check back soon.</Empty>}</div>}
export function TournamentResult(){
const {id}=useParams();
useEffect(()=>{window.scrollTo(0,0);},[id]);
const rows=useRows('tournaments',[]);
const results=useRows('tournament_results',[]).filter(r=>String(r.tournament_id)===String(id));
const t=rows.find(x=>String(x.id)===String(id));
return <div className="content-wrap tournament-result-page">
<Link className="back-link" to="/">← BACK TO HOME</Link>
{t?<>
<section className="result-hero">
{t.poster_path&&<img className="result-hero-image" src={imgUrl(t.poster_path)} alt={t.title}/>}
<div className="result-hero-shade"/>
<div className="result-hero-copy">
<span className="eyebrow">REGNANT ESPORTS / TOURNAMENT ARCHIVE</span>
<span className="result-completed">● COMPLETED EVENT</span>
<h1>{t.title}</h1>
<p>{t.game||'ESPORTS TOURNAMENT'} {t.event_date&&' · '+t.event_date}</p>
</div>
</section>
{t.description&&<p className="result-description">{t.description}</p>}
{(t.winner_name||t.winner_logo_path)&&<section className="result-champion">
<div className="champion-heading"><span className="eyebrow">RGT / HALL OF CHAMPIONS</span><h2>TOURNAMENT <em>CHAMPIONS</em></h2></div>
<div className="champion-body">
{t.winner_logo_path&&<img src={imgUrl(t.winner_logo_path)} alt={t.winner_name||'Winning team'}/>}
<div><span className="eyebrow">1ST PLACE / WINNER</span><h3>{t.winner_name||'Winning Team'}</h3><p>CONGRATULATIONS TO THE CHAMPIONS</p></div>
</div>
</section>}
<section className="result-overview">
<div className="result-section-heading"><span className="eyebrow">RGT / EVENT INFORMATION</span><h2>TOURNAMENT <em>OVERVIEW</em></h2></div>
<div className="result-stats">
<div><small>START DATE</small><b>{t.start_date||t.event_date||'TBA'}</b></div>
<div><small>END DATE</small><b>{t.end_date||'TBA'}</b></div>
<div><small>TOTAL TEAMS</small><b>{t.total_teams||'TBA'}</b></div>
<div><small>LOCATION</small><b>{t.location||'TBA'}</b></div>
<div><small>PRIZE POOL</small><b>{t.prize_pool||'TBA'}</b></div>
</div>
</section>
{t.grand_finals_image_path&&<section className="result-leaderboard">
<div className="result-section-heading"><span className="eyebrow">RGT / FINAL STANDINGS</span><h2>GRAND FINALS <em>LEADERBOARD</em></h2></div>
<a href={imgUrl(t.grand_finals_image_path)} target="_blank" rel="noreferrer"><img src={imgUrl(t.grand_finals_image_path)} alt="Grand Finals leaderboard"/></a>
</section>}
<section className="result-proof">
<div className="result-section-heading"><span className="eyebrow">RGT / OFFICIAL RECORD</span><h2>RESULTS <em>& PROOF</em></h2><p>Official match results and tournament evidence.</p></div>
{results.length?<div className="proof-grid">{results.map(r=><article key={r.id}><h3>{r.title||'Tournament proof'}</h3>{r.description&&<p>{r.description}</p>}<div className="proof-images">{(r.image_paths||[]).map((p,i)=><a key={i} href={imgUrl(p)} target="_blank" rel="noreferrer"><img src={imgUrl(p)} alt="Tournament result or proof"/></a>)}</div></article>)}</div>:<Empty>Results and proof for this tournament have not been published yet.</Empty>}
</section>
</>:<Empty>Tournament not found or not published.</Empty>}
</div>}
export function Roster(){const rows=useRows('roster_players',[]).filter(x=>x.published!==false).sort((a,b)=>(a.display_order||0)-(b.display_order||0));return <div className="content-wrap"><SectionTitle eyebrow="RGT / THE LINEUP" title="ROSTER" desc="The players behind the pursuit."/><div className="roster-grid">{rows.map(p=><article className="player-card" key={p.id}><div className="player-photo">{p.photo_path?<img src={imgUrl(p.photo_path)} alt={p.name}/>:<span>RGT</span>}</div><div className="player-info"><span>{p.role||'PLAYER'} · {p.team_name||'REGNANT'}</span><h2>{p.ign||p.name}</h2><p>{p.name}</p>{p.instagram_url&&<a href={p.instagram_url} target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={14}/></a>}</div></article>)}</div>{!rows.length&&<Empty>Roster announcements coming soon.</Empty>}</div>}
export function Social(){const rows=useRows('social_links',fallback.social_links);const entries=socialNames.map(n=>({platform:n,...(rows.find(x=>x.platform===n)||{})}));return <div className="content-wrap"><SectionTitle eyebrow="RGT / CONNECT" title="SOCIAL" desc="Follow the journey. Be part of the community."/><div className="social-grid">{entries.map((s,i)=>{const I=icons[i];return i===6?<Link key={s.platform} className="social-tile" to="/management"><span className="social-icon"><I/></span><span className="social-name">{s.platform}</span><ArrowUpRight className="social-arrow"/></Link>:<a key={s.platform} className="social-tile" href={s.url||'#'} target="_blank" rel="noreferrer"><span className="social-icon"><I/></span><span className="social-name">{s.platform}</span><ArrowUpRight className="social-arrow"/></a>})}</div></div>}
export function Management(){const rows=useRows('management_profiles',[]).filter(x=>x.published!==false).sort((a,b)=>(a.display_order||0)-(b.display_order||0));return <div className="content-wrap"><SectionTitle eyebrow="RGT / LEADERSHIP" title="MANAGEMENT" desc="The people moving REGNANT forward."/><div className="management-grid">{rows.map(p=><article className="manager-card" key={p.id}><div className="manager-photo">{p.photo_path?<img src={imgUrl(p.photo_path)} alt={p.name}/>:<span>RGT</span>}</div><span className="eyebrow">{p.designation}</span><h2>{p.name}</h2>{p.ign&&<p className="muted">IGN / {p.ign}</p>}<p>{p.description}</p><div className="profile-links">{p.instagram_url&&<a href={p.instagram_url} target="_blank" rel="noreferrer"><Instagram/> Instagram</a>}{p.email&&<a href={`mailto:${p.email}`}><Mail/> Email</a>}</div></article>)}</div>{!rows.length&&<Empty>Management profiles will be announced soon.</Empty>}</div>}
export function Updates(){const rows=useRows('updates',[]).filter(x=>x.published).sort((a,b)=>new Date(b.publication_date)-new Date(a.publication_date));return <div className="content-wrap"><SectionTitle eyebrow="RGT / INTEL" title="UPDATES" desc="Announcements, milestones and news from the organization."/><div className="updates-list">{rows.map(u=><article className="update-card" key={u.id}>{u.image_path&&<img src={imgUrl(u.image_path)} alt={u.title}/>}<div><span className="eyebrow">{u.publication_date||'RGT UPDATE'}</span><h2>{u.title}</h2><p>{u.description}</p></div></article>)}</div>{!rows.length&&<Empty>No updates published yet.</Empty>}</div>}
export function About(){const [s,setS]=useState(fallback.site_settings);useEffect(()=>{if(configured)supabase.from('site_settings').select('*').eq('id',1).maybeSingle().then(({data})=>data&&setS(data))},[]);return <div className="content-wrap narrow"><SectionTitle eyebrow="RGT / WHO WE ARE" title="ABOUT US"/><div className="about-panel"><img src="/regnant-logo.jpg" alt="REGNANT ESPORTS logo"/><h2>REGNANT ESPORTS <em>(RGT)</em></h2><h3>RULE THE GAME.</h3><p>{s.about_text}</p></div></div>}
export function Contact(){const [s,setS]=useState(fallback.site_settings);const [form,setForm]=useState({name:'',email:'',message:''}),[status,setStatus]=useState('');useEffect(()=>{if(configured)supabase.from('site_settings').select('*').eq('id',1).maybeSingle().then(({data})=>data&&setS(data))},[]);function submit(e){e.preventDefault();if(!form.name.trim()||!/^\\S+@\\S+\\.\\S+$/.test(form.email)||form.message.trim().length<8){setStatus('Please enter a valid name, email and message (at least 8 characters).');return}window.location.href=`mailto:${s.contact_email}?subject=${encodeURIComponent('RGT website enquiry from '+form.name)}&body=${encodeURIComponent(form.message+'\\n\\nFrom: '+form.name+' ('+form.email+')')}`;setStatus('Your email app is opening.');}return <div className="content-wrap narrow"><SectionTitle eyebrow="RGT / GET IN TOUCH" title="CONTACT US" desc={s.contact_text}/><a className="contact-email" href={`mailto:${s.contact_email}`}><Mail/>{s.contact_email}</a><form className="contact-form" onSubmit={submit}><label>Name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Message<textarea required minLength="8" rows="5" value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/></label><button className="btn primary">Send enquiry <ArrowUpRight size={16}/></button>{status&&<p>{status}</p>}</form></div>}
