import {useState,useLayoutEffect} from 'react';
import {NavLink,Link,useLocation} from 'react-router-dom';
import {Menu,X,House,Trophy,Users,Share2,Bell,Shield,Info,Mail} from 'lucide-react';
const bottom=[['Home','/',House],['Tournament','/tournament',Trophy],['Social','/social',Share2],['Updates','/updates',Bell]];
const menu=[['Home','/',House],['Tournament','/tournament',Trophy],['Roster','/roster',Users],['Management','/management',Users],['Admin Login','/admin/login',Shield],['About Us','/about',Info],['Contact Us','/contact',Mail]];
export default function Shell({children}) {
 const [open,setOpen]=useState(false);
 const location=useLocation();
 useLayoutEffect(()=>{window.scrollTo({top:0,left:0,behavior:'instant'});document.documentElement.scrollTop=0;document.body.scrollTop=0;},[location.pathname]);
 return <><header className="topbar"><Link to="/" className="brand"><img src="/regnant-logo.jpg"/><span>REGNANT <b>ESPORTS</b><small>RULE THE GAME.</small></span></Link><button className="hamb" aria-label="Open menu" onClick={()=>setOpen(true)}><Menu/></button></header>
 {open&&<div className="menuveil" onClick={()=>setOpen(false)}><aside className="editorial-menu" onClick={e=>e.stopPropagation()}><div className="menu-head"><span>RGT / NAVIGATION</span><button onClick={()=>setOpen(false)} aria-label="Close menu"><X/></button></div><div className="menu-brand">RULE<br/><em>THE GAME.</em></div><nav>{menu.map(([n,p,I],i)=><NavLink key={p} to={p} onClick={()=>setOpen(false)} style={{'--i':i}}><small>0{i+1}</small><I/><span>{n}</span><b>↗</b></NavLink>)}</nav><div className="menu-foot">REGNANT ESPORTS · EST. RGT</div></aside></div>}
 <main className="page-content">{children}</main>
 <nav className="bottom-nav">{bottom.map(([n,p,I])=><NavLink key={p} to={p} end={p==='/'}><I/><span>{n}</span></NavLink>)}</nav>
 <footer className="footer"><span>© {new Date().getFullYear()} REGNANT ESPORTS</span><span>RGT · RULE THE GAME.</span><div><Link to="/about">About</Link><Link to="/contact">Contact</Link></div></footer>
 </>
}
