import {Routes,Route} from 'react-router-dom';
import Shell from './components/Shell';
import {Home,Tournaments,TournamentResult,Roster,Social,Management,Updates,About,Contact} from './pages/PublicPages';
import Admin from './pages/Admin';
export default function App(){return <Shell><Routes><Route path="/" element={<Home/>}/><Route path="/tournament" element={<Tournaments/>}/><Route path="/tournament/:id" element={<TournamentResult/>}/><Route path="/roster" element={<Roster/>}/><Route path="/social" element={<Social/>}/><Route path="/management" element={<Management/>}/><Route path="/updates" element={<Updates/>}/><Route path="/about" element={<About/>}/><Route path="/contact" element={<Contact/>}/><Route path="/admin/login" element={<Admin/>}/><Route path="/admin/*" element={<Admin/>}/></Routes></Shell>}
