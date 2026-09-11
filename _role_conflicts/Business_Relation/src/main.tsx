import React, {useState} from "react";
import {createRoot} from "react-dom/client";
import "./styles.css";

const role = "Business Relations";
const purpose = "Existing partner relationship management and partner growth.";
const nav = ["Relationship Overview", "Partner Management", "Merchant Management", "Partner Performance", "Communication / Follow-ups", "Agreements", "Offers & Discounts", "Feedback", "Complaints", "Partner Reports"];
const cards = [["Active Partners", "86"], ["New Partners", "12"], ["Pending Agreements", "7"], ["Partner Issues", "4"]];

function App(){
 const [page,setPage]=useState("Dashboard");
 const [search,setSearch]=useState("");
 return <div className="app">
  <aside className="sidebar">
   <div className="brand"><div className="brandMark">GM</div><div><b>GOA MOMENTS</b><span>ERP</span></div></div>
   <div className="sectionTitle">{role.toUpperCase()}</div>
   <div className="nav">
    <button className={page==="Dashboard"?"active":""} onClick={()=>setPage("Dashboard")}><span className="navIcon">⌂</span>Dashboard</button>
    {nav.map((n,i)=><button key={n} className={page===n?"active":""} onClick={()=>setPage(n)}><span className="navIcon">{["◇","▣","↻","▤","✓","%","⇢","▥","⚙","●","◈"][i%11]}</span>{n}</button>)}
   </div>
  </aside>
  <section className="content">
   <header className="topbar"><div className="crumb"><span>{role.toUpperCase()}</span><b>{page}</b></div><div className="avatar">GM</div></header>
   <main>
    {page==="Dashboard" ? <Dashboard/> : <Module/>}
   </main>
  </section>
 </div>
 function Dashboard(){
  return <div>
   <div className="pageHead"><div><h1>{role} Dashboard</h1><p>{purpose}</p></div><button className="primary" onClick={()=>setPage(nav[0])}>Open Overview →</button></div>
   <div className="cards">{cards.map((c,i)=><div className="card" key={c[0]}><div className="cardIcon">{["◇","＋","↻","✓"][i]}</div><div><span>{c[0]}</span><strong>{c[1]}</strong><small>Current status</small></div></div>)}</div>
   <div className="grid">
    {nav.slice(0,3).map((n,i)=><div className="panel" key={n}><h3>{n}</h3><p>Manage and monitor {n.toLowerCase()}.</p>
      <div className="listRow"><span className="dot"/> <b>{role} {n} overview</b></div>
      <div className="listRow"><span className="dot"/> <b>Pending items and activities</b></div>
      <div className="listRow"><span className="dot"/> <b>Recent updates and reports</b></div>
    </div>)}
   </div>
   <div className="panel"><h3>Quick Access</h3><p>Open the role-specific modules from the menu.</p><div className="quick">{nav.slice(0,6).map(n=><button key={n} onClick={()=>setPage(n)}>{n} →</button>)}</div></div>
  </div>
 }
 function Module(){
  const results=nav.filter(n=>n.toLowerCase().includes(search.toLowerCase()));
  return <div>
   <div className="pageHead"><div><h1>{page}</h1><p>{purpose}</p></div><button className="primary" onClick={()=>alert("Add New - "+page)}>＋ Add New</button></div>
   <div className="toolbar"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={"Search "+page.toLowerCase()+"..."}/><button className="smallBtn">Filter</button><button className="smallBtn">Export</button></div>
   <div className="panel tableWrap"><table><thead><tr><th>Module</th><th>Activity</th><th>Status</th><th>Owner</th><th>Updated</th></tr></thead><tbody>
    {results.length?results.map((n,i)=><tr key={n}><td><b>{n}</b></td><td>{n} management and activities</td><td><span className="badge">{i%2?"Pending":"Active"}</span></td><td>Goa Moments Team</td><td>Today</td></tr>):<tr><td colSpan="5">No records found.</td></tr>}
   </tbody></table></div>
  </div>
 }
}
createRoot(document.getElementById("root")!).render(<App/>);
