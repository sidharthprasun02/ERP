import {useContext,useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {ArrowUpRight,BookOpen,GraduationCap,Wallet,Library,Users,Bus,ClipboardCheck} from "lucide-react";
import {AuthContext} from "../Context/session";
import {api,message} from "../utils/auth";

const icons={academic:GraduationCap,exam:ClipboardCheck,fees:Wallet,library:Library,
  extracurricular:BookOpen,"hostel&transport":Bus,users:Users};

function useList(path){
  const [items,setItems]=useState(null);
  const [error,setError]=useState("");
  useEffect(()=>{
    let active=true;
    api.get(path).then(({data})=>{if(active)setItems(data);})
      .catch(e=>{if(active)setError(message(e));});
    return ()=>{active=false;};
  },[path]);
  return {items,setItems,error,setError};
}

export function Directory(){
  const {items,setItems,error,setError}=useList("/users");
  const [busy,setBusy]=useState(false);
  async function change(username,role){
    setBusy(true);
    setError("");
    try {
      const {data}=await api.patch("/users/"+encodeURIComponent(username),{role});
      setItems(rows=>rows.map(row=>row.username===username?data:row));
    } catch(e){setError(message(e));}
    finally{setBusy(false);}
  }
  return <><small>Administration</small><h1>People</h1>
    <section className="os-panel"><h2>Account roles</h2>
      <p>Verify a person’s identity before granting faculty access. Changes take effect immediately.</p>
      {error&&<p role="alert">{error}</p>}
      {!items&&!error&&"Loading accounts…"}
      {items?.map(({username,role})=><div className="os-person" key={username}>
        {username}{role==="admin"?<strong>Admin</strong>:<select value={role} disabled={busy}
          aria-label={"Role for "+username} onChange={e=>change(username,e.target.value)}>
          <option value="student">Student</option><option value="faculty">Faculty</option>
        </select>}
      </div>)}
    </section></>;
}

export default function Dashboard({pages}){
  const {auth}=useContext(AuthContext);
  const {items,setItems,error,setError}=useList("/notices");
  const [body,setBody]=useState("");
  const [busy,setBusy]=useState(false);
  const links=auth.role==="admin"?[["users","People"],...pages]:pages;
  async function publish(e){
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const {data}=await api.post("/notices",{body});
      setItems(rows=>[data,...rows].slice(0,30));
      setBody("");
    } catch(err){setError(message(err));}
    finally{setBusy(false);}
  }
  return <>
    <section className="os-banner">
      <small>{auth.role} {import.meta.env.VITE_DEMO==="true"?"· Local demo":"portal"}</small>
      <h1>Hello, {auth.username}.</h1>
      <p>{new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</p>
    </section>
    <div className="os-columns">
      <section><h2>Quick access</h2><div className="os-grid">
        {links.map(([path,label])=>{
          const Icon=icons[path];
          return <Link key={path} to={"/"+path}><Icon size={29} strokeWidth={1.7}/><ArrowUpRight size={18}/>{label}</Link>;
        })}
      </div></section>
      <section><h2>Noticeboard</h2><div className="os-panel">
        {auth.role!=="student"&&<form onSubmit={publish}>
          <textarea aria-label="Campus notice" placeholder="Write a notice for everyone…" rows={3} maxLength={500}
            value={body} onChange={e=>setBody(e.target.value)}/>
          <button className="os-primary" disabled={!items||busy||!body.trim()}>Publish notice</button>
        </form>}
        {error&&<p role="alert">{error}</p>}
        {!items&&!error&&"Loading notices…"}
        {items?.length===0&&"No notices yet."}
        {items?.map(item=><article key={item._id}><small>{item.author} · {new Date(item.createdAt).toLocaleDateString("en-GB")}</small>
          <p>{item.body}</p></article>)}
      </div></section>
    </div>
  </>;
}
