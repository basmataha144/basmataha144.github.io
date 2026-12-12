"use strict";
/* ===== helpers ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast("Browser storage is unavailable.","bad")}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const go=v=>{location.hash="#"+v};
/* ===== data ===== */
const FAC={"Engineering":["Computer Engineering","Electrical Engineering","Civil Engineering"],"Computer Science":["Software Engineering","Information Systems","Artificial Intelligence"],"Business Administration":["Management","Accounting","Marketing"]};
const ADMIN={email:"admin@chi.edu.eg",pass:"admin123"},MAXH=18;
const SEED=[["SE101","Introduction to Software Engineering",3,"Computer Science","Sun 10:00",40],["CS102","Programming Fundamentals",3,"Computer Science","Sun 12:00",40],["CS201","Data Structures",3,"Computer Science","Mon 10:00",35],["CS230","Database Systems",3,"Computer Science","Mon 12:00",35],["CS250","Requirements Engineering",3,"Computer Science","Tue 10:00",30],["CS310","Software Testing",2,"Computer Science","Tue 13:00",30],["CS320","Software Architecture",3,"Computer Science","Wed 10:00",30],["MA101","Calculus I",3,"Engineering","Sun 08:00",60],["EE110","Electric Circuits",4,"Engineering","Mon 08:00",40],["CE120","Engineering Drawing",2,"Engineering","Wed 12:00",40],["BA101","Principles of Management",3,"Business Administration","Thu 10:00",50],["BA120","Financial Accounting",3,"Business Administration","Thu 12:00",50],["EN101","Technical English",2,"Engineering","Tue 08:00",60]];
if(!LS.get("courses"))LS.set("courses",SEED.map(a=>({code:a[0],name:a[1],hours:a[2],faculty:a[3],time:a[4],cap:a[5]})));
const students=()=>LS.get("students",[]),saveSt=v=>LS.set("students",v),courses=()=>LS.get("courses",[]),session=()=>LS.get("session",null);
const me=()=>{const s=session();return s&&s.role==="student"?students().find(x=>x.nid===s.id)||null:null};
function updMe(fn){const all=students(),i=all.findIndex(x=>x.nid===session().id);fn(all[i]);saveSt(all);return all[i]}
const hoursOf=(codes,cs)=>cs.filter(c=>codes.includes(c.code)).reduce((a,c)=>a+c.hours,0);
function toast(m,t){const d=document.createElement("div");d.className="toast "+(t||"");d.textContent=m;d.setAttribute("role","status");document.body.append(d);setTimeout(()=>d.remove(),2600)}
function err(el,m){const f=el.closest(".f");f.classList.toggle("bad",!!m);$(".err",f).textContent=m||"";return !m}
function clearForm(form){form.reset();$$(".f",form).forEach(f=>{f.classList.remove("bad");$(".err",f).textContent=""})}
/* ===== validation ===== */
const V={
 name:v=>/^[A-Za-z\u0600-\u06FF]+(?:[ '\-][A-Za-z\u0600-\u06FF]+)+$/.test(v.trim())?"":"Enter your full name (at least two names, letters only).",
 nid:v=>/^[23]\d{13}$/.test(v)?"":"National ID must be 14 digits and start with 2 or 3.",
 email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())?"":"Enter a valid email address.",
 phone:v=>/^01[0125]\d{8}$/.test(v)?"":"Enter a valid Egyptian mobile number, e.g. 01012345678.",
 sel:v=>v?"":"Please choose an option.",
 grade:v=>v!==""&&+v>=50&&+v<=100?"":"Enter a grade between 50 and 100 (%).",
 pass:v=>/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(v)?"":"Use at least 8 characters with letters and numbers.",
 file:f=>!f?"This document is required.":!/\.(pdf|jpe?g|png)$/i.test(f.name)?"Only PDF, JPG or PNG files are allowed.":f.size>2097152?"File must be 2 MB or smaller.":""
};
function wire(rules,form,onOk){
 const chk=id=>{const el=$("#"+id);return err(el,rules[id](el))};
 Object.keys(rules).forEach(id=>{const el=$("#"+id);el.addEventListener(el.tagName==="SELECT"||el.type==="file"?"change":"blur",()=>chk(id))});
 form.addEventListener("submit",e=>{e.preventDefault();const ok=Object.keys(rules).map(chk).every(Boolean);if(!ok){const b=$(".f.bad input,.f.bad select",form);if(b)b.focus();return}onOk()});
}
const facOptions='<option value="">Select faculty</option>'+Object.keys(FAC).map(k=>`<option>${k}</option>`).join("");
/* ===== views (each IIFE wires its handlers once and exposes an enter() hook) ===== */
const ENTER={};
/* --- register --- */
(function(){
 const fac=$("#faculty"),prog=$("#program"),val=id=>$("#"+id).value;
 fac.innerHTML=facOptions;
 const fill=()=>{prog.innerHTML='<option value="">Select program</option>'+(FAC[fac.value]||[]).map(k=>`<option>${k}</option>`).join("")};
 fac.onchange=fill;fill();
 const rules={name:e=>V.name(e.value),nid:e=>V.nid(e.value),email:e=>V.email(e.value),phone:e=>V.phone(e.value),faculty:e=>V.sel(e.value),program:e=>V.sel(e.value),grade:e=>V.grade(e.value),pass:e=>V.pass(e.value),pass2:e=>e.value&&e.value===val("pass")?"":"Passwords do not match.",idcopy:e=>V.file(e.files[0]),cert:e=>V.file(e.files[0])};
 wire(rules,$("#reg"),()=>{
  const all=students(),nid=val("nid"),em=val("email").trim().toLowerCase();
  if(all.some(s=>s.nid===nid))return err($("#nid"),"This National ID is already registered.");
  if(all.some(s=>s.email===em))return err($("#email"),"This email is already registered.");
  all.push({sid:"CHI"+(2026001+all.length),name:val("name").trim(),nid,email:em,phone:val("phone"),faculty:val("faculty"),program:val("program"),grade:+val("grade"),pass:val("pass"),docs:[$("#idcopy").files[0].name,$("#cert").files[0].name],courses:[],status:"Pending",date:new Date().toISOString().slice(0,10)});
  saveSt(all);LS.set("session",{role:"student",id:nid});toast("Registration complete. Welcome!");go("dashboard");
 });
 ENTER.register=()=>{clearForm($("#reg"));fill()};
})();
/* --- login --- */
(function(){
 const rules={id:e=>e.value.trim()?"":"Enter your National ID or email.",pw:e=>e.value?"":"Enter your password."};
 wire(rules,$("#log"),()=>{
  const id=$("#id").value.trim().toLowerCase(),pw=$("#pw").value,box=$("#msg");
  if($("#role").value==="admin"){
   if(id===ADMIN.email&&pw===ADMIN.pass){LS.set("session",{role:"admin"});return go("admin")}
  }else{
   const u=students().find(s=>(s.nid===id||s.email===id)&&s.pass===pw);
   if(u){LS.set("session",{role:"student",id:u.nid});return go("dashboard")}
  }
  box.hidden=false;box.textContent="Incorrect login details. Check your ID/email and password.";
 });
 ENTER.login=(admin)=>{clearForm($("#log"));$("#msg").hidden=true;$("#role").value=admin?"admin":"student"};
})();
/* --- dashboard --- */
ENTER.dashboard=()=>{
 const u=me(),cs=courses(),mine=cs.filter(c=>u.courses.includes(c.code));
 $("#app-dash").innerHTML=`<h1>Welcome, ${esc(u.name.split(" ")[0])}</h1>
 <div class="stats"><div class="stat"><b>${mine.length}</b>Registered courses</div><div class="stat"><b>${hoursOf(u.courses,cs)}</b>Credit hours</div><div class="stat"><b>${esc(u.status)}</b>Application status</div></div>
 <div class="grid2"><section class="card"><h2>My profile</h2><dl><dt>Student ID</dt><dd>${esc(u.sid)}</dd><dt>Full Name</dt><dd>${esc(u.name)}</dd><dt>National ID</dt><dd>${esc(u.nid)}</dd><dt>Email</dt><dd>${esc(u.email)}</dd><dt>Phone</dt><dd>${esc(u.phone)}</dd><dt>Faculty</dt><dd>${esc(u.faculty)}</dd><dt>Program</dt><dd>${esc(u.program)}</dd><dt>High School Grade</dt><dd>${u.grade}%</dd></dl></section>
 <section class="card o"><h2>Announcements</h2><ul class="news"><li><time>20 Dec 2026</time>Course registration for the next semester is open.</li><li><time>05 Jan 2027</time>Last day to add or drop courses.</li><li><time>10 Jan 2027</time>Upload any missing documents to the registrar's office.</li></ul></section></div>
 <section class="card"><h2>My schedule</h2>${mine.length?`<div class="tw"><table><tr><th>Code</th><th>Course</th><th>Hours</th><th>Time</th></tr>${mine.map(c=>`<tr><td>${c.code}</td><td>${esc(c.name)}</td><td>${c.hours}</td><td>${esc(c.time)}</td></tr>`).join("")}</table></div>`:`<p>You have not registered for any course yet.</p><a class="btn" href="#courses">Register for courses</a>`}</section>`;
};
/* --- course registration --- */
(function(){
 let u,sel=new Set();
 const taken=(c,all)=>all.filter(s=>s.courses.includes(c.code)).length;
 const draw=()=>{
  const cs=courses(),all=students(),q=$("#q").value.toLowerCase(),h=hoursOf([...sel],cs);
  $("#list").innerHTML=cs.filter(c=>(c.code+c.name+c.faculty).toLowerCase().includes(q)).map(c=>{
   const t=taken(c,all),full=t>=c.cap&&!u.courses.includes(c.code);
   return `<tr class="${full?"dim":""}"><td><input type="checkbox" data-c="${c.code}" ${sel.has(c.code)?"checked":""} ${full?"disabled":""} aria-label="Select ${c.code}"></td><td>${c.code}</td><td>${esc(c.name)}</td><td>${c.hours}</td><td>${esc(c.faculty)}</td><td>${esc(c.time)}</td><td>${full?"Full":t+"/"+c.cap}</td></tr>`}).join("")||`<tr><td colspan="7">No courses match your search.</td></tr>`;
  $("#hrs").textContent=h;$("#cnt").textContent=sel.size;$("#sum").classList.toggle("over",h>MAXH);
  $("#mine").innerHTML=cs.filter(c=>u.courses.includes(c.code)).map(c=>`<tr><td>${c.code}</td><td>${esc(c.name)}</td><td>${c.hours}</td><td>${esc(c.time)}</td><td><button class="btn x s" data-d="${c.code}">Drop</button></td></tr>`).join("")||`<tr><td colspan="5">No saved courses yet.</td></tr>`;
 };
 $("#q").oninput=draw;
 $("#list").onchange=e=>{const c=e.target.dataset.c;if(!c)return;
  if(e.target.checked){const co=courses().find(x=>x.code===c);if(hoursOf([...sel],courses())+co.hours>MAXH){e.target.checked=false;return toast(`Maximum is ${MAXH} credit hours per semester.`,"bad")}sel.add(c)}else sel.delete(c);draw()};
 $("#save").onclick=()=>{u=updMe(s=>{s.courses=[...sel]});toast("Registration saved.");draw()};
 $("#mine").onclick=e=>{const c=e.target.dataset.d;if(!c)return;sel.delete(c);u=updMe(s=>{s.courses=s.courses.filter(x=>x!==c)});toast("Course dropped.");draw()};
 ENTER.courses=()=>{u=me();sel=new Set(u.courses);$("#q").value="";draw()};
})();
/* --- admin --- */
(function(){
 const drawS=()=>{
  const all=students(),cs=courses(),q=$("#sq").value.toLowerCase();
  $("#st").innerHTML=`<div class="stat"><b>${all.length}</b>Registered students</div><div class="stat"><b>${all.filter(s=>s.status==="Approved").length}</b>Approved</div><div class="stat"><b>${all.reduce((a,s)=>a+s.courses.length,0)}</b>Course enrollments</div><div class="stat"><b>${cs.length}</b>Courses offered</div>`;
  $("#sl").innerHTML=all.filter(s=>Object.values(s).join(" ").toLowerCase().includes(q)).map(s=>`<tr><td>${esc(s.sid)}</td><td>${esc(s.name)}</td><td>${esc(s.nid)}</td><td>${esc(s.email)}</td><td>${esc(s.phone)}</td><td>${esc(s.faculty)}</td><td>${esc(s.program)}</td><td>${s.grade}%</td><td>${s.docs.map(esc).join("<br>")}</td><td>${s.courses.length} (${hoursOf(s.courses,cs)}h)</td><td><span class="badge ${s.status==="Approved"?"ok":""}">${s.status}</span></td><td><button class="btn s" data-a="ok" data-n="${s.nid}">${s.status==="Approved"?"Revoke":"Approve"}</button> <button class="btn x s" data-a="del" data-n="${s.nid}">Delete</button></td></tr>`).join("")||`<tr><td colspan="12">No students found.</td></tr>`;
  $("#cl").innerHTML=cs.map(c=>{const t=all.filter(s=>s.courses.includes(c.code)).length;return `<tr><td>${c.code}</td><td><input type="text" value="${esc(c.name)}" data-f="name" data-c="${c.code}" aria-label="Name"></td><td><input type="number" min="1" max="6" value="${c.hours}" data-f="hours" data-c="${c.code}" aria-label="Hours"></td><td><input type="number" min="${Math.max(t,1)}" max="500" value="${c.cap}" data-f="cap" data-c="${c.code}" aria-label="Capacity"></td><td>${t}</td><td><button class="btn x s" data-x="${c.code}">Delete</button></td></tr>`}).join("");
 };
 $("#sq").oninput=drawS;
 $("#sl").onclick=e=>{const a=e.target.dataset.a,n=e.target.dataset.n;if(!a)return;let all=students();
  if(a==="ok")all.forEach(s=>{if(s.nid===n)s.status=s.status==="Approved"?"Pending":"Approved"});
  else{if(!confirm("Delete this student record?"))return;all=all.filter(s=>s.nid!==n)}
  saveSt(all);drawS()};
 $("#cl").onchange=e=>{const t=e.target,c=t.dataset.c;if(!c)return;const cs=courses(),co=cs.find(x=>x.code===c),f=t.dataset.f;
  if(f==="name"){if(t.value.trim().length<3){t.value=co.name;return toast("Course name is too short.","bad")}co.name=t.value.trim()}
  else{const v=+t.value;if(!(v>=+t.min&&v<=+t.max)){t.value=co[f];return toast(`Value must be between ${t.min} and ${t.max}.`,"bad")}co[f]=v}
  LS.set("courses",cs);toast("Course updated.");drawS()};
 $("#cl").onclick=e=>{const c=e.target.dataset.x;if(!c||!confirm("Delete this course? It will be removed from all students."))return;
  LS.set("courses",courses().filter(x=>x.code!==c));saveSt(students().map(s=>({...s,courses:s.courses.filter(x=>x!==c)})));drawS()};
 $("#cfac").innerHTML=facOptions;
 const rules={ccode:e=>/^[A-Z]{2}\d{3}$/.test(e.value.trim().toUpperCase())?(courses().some(c=>c.code===e.value.trim().toUpperCase())?"This code already exists.":""):"Use 2 letters and 3 digits, e.g. CS401.",cname:e=>e.value.trim().length>=3?"":"Enter the course name.",chours:e=>+e.value>=1&&+e.value<=6?"":"Hours must be 1 to 6.",ccap:e=>+e.value>=1&&+e.value<=500?"":"Capacity must be 1 to 500.",cfac:e=>V.sel(e.value)};
 wire(rules,$("#cf"),()=>{const cs=courses();cs.push({code:$("#ccode").value.trim().toUpperCase(),name:$("#cname").value.trim(),hours:+$("#chours").value,faculty:$("#cfac").value,time:"To be set",cap:+$("#ccap").value});LS.set("courses",cs);clearForm($("#cf"));toast("Course added.");drawS()});
 ENTER.admin=()=>{$("#sq").value="";drawS()};
})();
/* ===== layout + router ===== */
const TITLES={home:"Home",register:"New Student Registration",login:"Login",dashboard:"Dashboard",courses:"Course Registration",admin:"Admin Panel"};
function layout(p){
 const s=session(),L=(h,t,k)=>`<a href="#${h}" class="${p===k?"on":""}">${t}</a>`;
 let n=L("home","Home","home");
 if(!s)n+=L("login","Student Login","login")+L("register","New Registration","register")+L("admin","Admin","admin");
 else if(s.role==="student")n+=L("dashboard","Dashboard","dashboard")+L("courses","Course Registration","courses");
 else n+=L("admin","Admin Panel","admin");
 if(s)n+=`<a href="#home" id="out">Logout</a>`;
 $("#hdr").innerHTML=`<header class="top"><div class="bar"><a class="brand" href="#home"><img src="images/logo.png" alt="CHI logo"><span>Cairo Higher Institute<small>Student Registration Portal</small></span></a><button id="mb" aria-label="Menu">☰</button><nav>${n}</nav></div></header>`;
 $("#ftr").innerHTML=`<footer class="foot"><div class="wrap"><div><img src="images/logo.png" alt="CHI logo"><span>Cairo Higher Institute for Engineering,<br>Computer Science &amp; Management</span></div><span>© 2026 CHI. Demo portal: data is stored in your browser (LocalStorage).</span></div></footer>`;
 $("#mb").onclick=()=>$(".top nav").classList.toggle("open");
 const o=$("#out");if(o)o.onclick=()=>{localStorage.removeItem("session")};
}
function route(){
 let v=location.hash.slice(1);if(!TITLES[v])v="home";
 const s=session();
 if((v==="dashboard"||v==="courses")&&!me()){if(location.hash!=="#login")return go("login");v="login"}
 if(v==="admin"&&!(s&&s.role==="admin")){ENTER.__admin=true;if(location.hash!=="#login")return go("login");v="login"}
 $$(".view").forEach(x=>x.classList.toggle("on",x.id==="v-"+v));
 document.title=TITLES[v]+" | CHI Student Portal";
 layout(v);window.scrollTo(0,0);
 if(v==="login"){ENTER.login(ENTER.__admin);ENTER.__admin=false}
 else if(ENTER[v])ENTER[v]();
}
window.addEventListener("hashchange",route);
route();
