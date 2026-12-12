const fields = ["fullName","jobTitle","email","phone","location","website","summary","experience","education","skills","projects","languages","certifications","additional"];
const names = ["Modern Professional","Classic Serif","Corporate Blue","Elegant Warm","Executive Sidebar","Minimal ATS","Fresh Green","Creative Violet","Bold Accent","Traditional","Leadership","Clean Slate"];
const templateGrid = document.getElementById("templateGrid");
let selectedTemplate = Number(localStorage.getItem("srb-template") || 1);
let deferredInstall = null;
const $ = id => document.getElementById(id);
const value = id => ($(id).value || "").trim();
const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function makeTemplates(){
  templateGrid.innerHTML = names.map((name,i)=>`<button class="template-choice ${selectedTemplate===i+1?"active":""}" data-template="${i+1}" type="button"><div class="template-thumb"><div class="thumb-side"></div><div class="thumb-main"><div class="thumb-line dark"></div><div class="thumb-line"></div><div class="thumb-line short"></div><div class="thumb-line"></div></div></div><strong>${name}</strong><small>Template ${String(i+1).padStart(2,"0")}</small></button>`).join("");
  templateGrid.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{selectedTemplate=Number(btn.dataset.template);localStorage.setItem("srb-template",selectedTemplate);makeTemplates();render();}));
}
function section(title, html){return html?`<section><h3>${title}</h3>${html}</section>`:"";}
function paragraphs(text){return text.split(/\n{2,}/).map(x=>x.trim()).filter(Boolean).map(x=>`<p>${escapeHTML(x).replace(/\n/g,"<br>")}</p>`).join("");}
function entries(text){return text.split(/\n{2,}/).map(x=>x.trim()).filter(Boolean).map(block=>{const lines=block.split("\n");const head=lines.shift();const body=lines.map(line=>line.replace(/^[•*-]\s*/,"")).filter(Boolean);return `<div class="entry"><b>${escapeHTML(head)}</b>${body.length?`<p>${body.map(x=>"• "+escapeHTML(x)).join("<br>")}</p>`:""}</div>`;}).join("");}
function render(){
 const n=value("fullName")||"Your Name", title=value("jobTitle")||"Professional Title";
 const contacts=[value("email"),value("phone"),value("location"),value("website")].filter(Boolean).map(escapeHTML).join(" &nbsp; | &nbsp; ")||"Email · Phone · Location";
 const skills=value("skills").split(",").map(x=>x.trim()).filter(Boolean);
 const html=`<header><h1>${escapeHTML(n)}</h1><div class="r-title">${escapeHTML(title)}</div><div class="contact">${contacts}</div></header>
 ${section("Professional Summary",value("summary")?paragraphs(value("summary")):'<p class="empty">Add a short professional summary in the form.</p>')}
 ${section("Work Experience",value("experience")?entries(value("experience")):'<p class="empty">Add your work experience or internships.</p>')}
 ${section("Education",value("education")?entries(value("education")):'<p class="empty">Add your educational qualifications.</p>')}
 ${section("Key Skills",skills.length?`<div class="skills">${skills.map(s=>`<span class="skill">${escapeHTML(s)}</span>`).join("")}</div>`:"")}
 ${section("Projects",value("projects")?entries(value("projects")):"")}
 ${section("Certifications",value("certifications")?paragraphs(value("certifications")):"")}
 ${section("Languages",value("languages")?paragraphs(value("languages")):"")}
 ${section("Additional Information",value("additional")?paragraphs(value("additional")):"")}`;
 const preview=$("resumePreview");preview.innerHTML=html;preview.className="resume t"+selectedTemplate;
}
function save(){const data={};fields.forEach(id=>data[id]=$(id).value);localStorage.setItem("srb-data",JSON.stringify(data));$("saveState").textContent="Saved locally";}
function load(){try{const data=JSON.parse(localStorage.getItem("srb-data")||"{}");fields.forEach(id=>{if(typeof data[id]==="string")$(id).value=data[id];});}catch(e){console.warn("Saved draft could not be loaded",e);}}
let saveTimer;fields.forEach(id=>$(id).addEventListener("input",()=>{render();$("saveState").textContent="Saving…";clearTimeout(saveTimer);saveTimer=setTimeout(save,250);}));
function exportPDF(){render();window.print();}
$("downloadBtn").addEventListener("click",exportPDF);$("downloadTop").addEventListener("click",exportPDF);
$("previewBtn").addEventListener("click",()=>{render();$("resumePreview").scrollIntoView({behavior:"smooth",block:"start"});toast("Preview updated");});
$("resetBtn").addEventListener("click",()=>{if(!confirm("Clear all resume details saved on this device?"))return;fields.forEach(id=>$(id).value="");localStorage.removeItem("srb-data");render();$("saveState").textContent="New draft";toast("Resume details cleared");});
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false;});
$("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true;});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(err=>console.warn("PWA offline setup:",err)));
$("year").textContent=new Date().getFullYear();makeTemplates();load();render();
