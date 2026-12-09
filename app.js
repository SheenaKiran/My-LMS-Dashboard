/* Dashboard logic. Do not edit the course list here: use data/courses.js */
const $ = s => document.querySelector(s);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };

let profile  = load("lms.profile", {name:"", email:"", goal:""});
let progress = load("lms.progress", {});
let currentView = "courses";

const initials = n => (n||"").trim().split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase() || "?";
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function renderProfile(){
  $("#sideLearner").hidden = !profile.name;
  $("#sideName").textContent = profile.name;
  $("#pName").textContent = profile.name || "Your profile";
  $("#pEmail").textContent = profile.email || "Add your details below";
  $("#sideAvatar").textContent = $("#bigAvatar").textContent = initials(profile.name);
  $("#hello").textContent = profile.name ? "Welcome, " + profile.name.split(" ")[0] : "Welcome to the Learning Hub";
}

function renderStats(){
  $("#sCount").textContent = COURSES.length;
  $("#sLabCount").textContent = COURSES.filter(c => c.type === "lab").length;
  $("#sTheoryCount").textContent = COURSES.filter(c => c.type === "theory").length;
  $("#theoryCount").textContent = COURSES.filter(c => c.type === "theory").length;
  $("#labCount").textContent = COURSES.filter(c => c.type === "lab").length;
}

const GROUPS = [
  {type:"lab",    title:"Lab courses",    note:"Practical, hands-on work"},
  {type:"theory", title:"Theory courses", note:"Concepts and lectures"}
];

function cardHTML(c){
  const p = progress[c.id] || 0;
  const label = p >= 100 ? "Review course" : p > 0 ? "Continue" : "Start course";
  const meta = (c.type === "lab" ? "Lab" : "Theory") + (c.lessons ? " \u00b7 " + c.lessons + " lessons" : "");
  return `<article class="card">
    <div class="cover" style="background:${c.color}">${esc(c.code)}</div>
    <div class="card-b">
      <h3>${esc(c.title)}</h3>
      <span class="tag">${esc(meta)}</span>
      <p>${esc(c.desc)}</p>
      <div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>
      <div class="row"><span>${p}% complete</span>
        <label style="font-weight:500;display:flex;align-items:center;gap:8px">Update
          <input type="range" min="0" max="100" step="5" value="${p}" data-id="${c.id}" aria-label="Progress for ${esc(c.title)}" style="width:110px"></label>
      </div>
      <div class="actions"><a class="btn" href="${esc(c.url)}">${label}</a></div>
    </div></article>`;
}

function renderGrid(){
  const q = $("#search").value.toLowerCase();
  const list = COURSES.filter(c =>
    (currentView === "courses" || c.type === currentView) &&
    (c.code + " " + c.title + " " + c.desc).toLowerCase().includes(q)
  );
  $("#none").hidden = list.length > 0;
  $("#none").textContent = q ? "No course matches your search." : "There are no courses in this section yet.";
  if(currentView !== "courses"){
    $("#grid").innerHTML = `<div class="grid">${list.map(cardHTML).join("")}</div>`;
    return;
  }
  $("#grid").innerHTML = GROUPS.map(g => {
    const items = list.filter(c => c.type === g.type);
    if(!items.length) return "";
    return `<section class="group" aria-labelledby="g-${g.type}">
      <div class="group-h"><h2 id="g-${g.type}">${g.title}</h2><span class="tag">${g.note} \u00b7 ${items.length}</span></div>
      <div class="grid">${items.map(cardHTML).join("")}</div></section>`;
  }).join("");
}

function show(view){
  currentView = view;
  document.querySelectorAll("main > section").forEach(s => s.hidden = s.id === "view-profile" ? view !== "profile" : view === "profile");
  document.querySelectorAll("nav button").forEach(b => { if(b.dataset.view === view) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
  const headings = {
    courses: ["All courses", "YOUR CLASSROOM", "Access your theory and lab courses from one place."],
    theory: ["Theory courses", "LEARN THE CONCEPTS", "Explore your lectures and build a strong foundation."],
    lab: ["Lab courses", "LEARN BY DOING", "Open your practical courses and keep your hands-on skills moving."],
    profile: ["My profile", "YOUR DETAILS", "Your details are saved in this browser only."]
  };
  if(headings[view]){
    $("#sectionTitle").textContent = headings[view][0];
    $("#sectionEyebrow").textContent = headings[view][1];
    $("#viewIntro").textContent = headings[view][2];
  }
  renderGrid();
  history.replaceState(null, "", "#" + view);
}

document.querySelectorAll("nav button").forEach(b => b.addEventListener("click", () => show(b.dataset.view)));
$(".logo").addEventListener("click", e => { e.preventDefault(); show("courses"); });
$("#search").addEventListener("input", renderGrid);

$("#grid").addEventListener("change", e => {
  const r = e.target.closest("input[type=range]");
  if(!r) return;
  progress[r.dataset.id] = +r.value; save("lms.progress", progress);
  renderGrid(); renderStats();
});

$("#pform").addEventListener("submit", e => {
  e.preventDefault();
  profile = {name:$("#fName").value.trim(), email:$("#fEmail").value.trim(), goal:$("#fGoal").value.trim()};
  save("lms.profile", profile); renderProfile();
  $("#saved").textContent = "Profile saved";
  setTimeout(() => $("#saved").textContent = "", 2500);
});
$("#reset").addEventListener("click", () => {
  if(!confirm("Reset progress for all courses?")) return;
  progress = {};
  save("lms.progress", progress);
  renderGrid(); renderStats();
});

$("#fName").value = profile.name; $("#fEmail").value = profile.email; $("#fGoal").value = profile.goal;
renderProfile(); renderStats(); renderGrid();
const requestedView = location.hash.slice(1);
show(["courses", "theory", "lab", "profile"].includes(requestedView) ? requestedView : "courses");
