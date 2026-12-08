// Mindful Space - main.js
// Features: 1 dark mode + menu, 2 affirmation + mood, 3 breathing, 4 habit tracker,
// 5 XML search/filter, 6 self-assessment quiz, 7 contact form validation.
// Each feature runs only on the page that contains its elements.

const $ = (id) => document.getElementById(id);

/* Feature 1: dark mode + menu */
const root = document.documentElement;
$("themeBtn").addEventListener("click", () => {
  const dark = getComputedStyle(root).colorScheme === "dark";
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch(e){}
});
try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; } catch(e){}
$("menuBtn").addEventListener("click", () => $("navList").classList.toggle("open"));

if ($("newAff")) {
  /* Feature 2: affirmations + mood */
  const lines = ["Small steps still move you forward.","You don’t have to do everything today.","Asking for help is a strength.","Rest is part of progress.","Your feelings are valid, and they will change.","Be as kind to yourself as you are to others."];
  let ai = 0;
  $("newAff").addEventListener("click", () => { ai = (ai + 1 + Math.floor(Math.random()*(lines.length-1))) % lines.length; $("affirmation").textContent = lines[ai]; });
  const msgs = {great:"Glad to hear it. Notice what is helping and keep it going.",okay:"Okay is fine. A short walk or some water may lift your day.",low:"Thank you for noticing. Try talking to someone you trust, and see Resources.",stressed:"Try the guided breathing exercise on the Stress Management page."};
  document.querySelectorAll("[data-mood]").forEach(b => b.addEventListener("click", () => { const o=$("moodMsg"); o.hidden=false; o.textContent=msgs[b.dataset.mood]; }));
}

if ($("breathBtn")) {
  /* Feature 3: breathing */
  let timer=null, inhale=true, cycles=0;
  function step(){
    $("orb").style.transform = inhale?"scale(1.25)":"scale(0.85)";
    $("orb").textContent = inhale?"breathe in":"breathe out";
    $("breathText").textContent = inhale?"Breathe in slowly…":"Breathe out slowly…";
    if(!inhale) $("cycles").textContent = ++cycles;
    inhale=!inhale;
  }
  $("breathBtn").addEventListener("click", e => {
    if(timer){ clearInterval(timer); timer=null; e.target.textContent="Start"; $("orb").textContent="ready"; $("orb").style.transform="scale(1)"; $("breathText").textContent="Paused. Press start when ready."; }
    else { inhale=true; step(); timer=setInterval(step,4000); e.target.textContent="Stop"; }
  });
}

if ($("habits")) {
  /* Feature 4: habit tracker */
  const boxes = document.querySelectorAll("#habits input");
  boxes.forEach(b => b.addEventListener("change", () => { const n=[...boxes].filter(x=>x.checked).length; $("habitCount").textContent = n+" of "+boxes.length+(n===boxes.length?" – great day!":""); }));
}

/* Feature 5: load xml/resources.xml, then search and filter (DOM manipulation) */
if ($("resourceList")) {
  let items = [];
  const list = $("resourceList");
  function renderRes() {
    const q = $("search").value.toLowerCase().trim(), cat = $("category").value;
    list.innerHTML = "";
    const shown = items.filter(r => (cat === "all" || r.category === cat) &&
      (r.title + r.description + r.category).toLowerCase().includes(q));
    shown.forEach(r => {
      const a = document.createElement("article");
      a.className = "card";
      a.innerHTML = "<h3></h3><p></p><small></small>";
      a.querySelector("h3").textContent = r.title;
      a.querySelector("p").textContent = r.description;
      a.querySelector("small").textContent = r.type + " | " + r.category;
      list.appendChild(a);
    });
    $("count").textContent = shown.length ? shown.length + " resource(s) found" : "No resources match. Try a different word.";
  }
  fetch("xml/resources.xml")
    .then(r => r.text())
    .then(txt => {
      const xml = new DOMParser().parseFromString(txt, "application/xml");
      if (xml.querySelector("parsererror")) throw new Error("XML is not well-formed");
      const g = (n, t) => n.getElementsByTagName(t)[0].textContent;
      items = [...xml.getElementsByTagName("resource")].map(n => ({
        title: g(n, "title"), category: g(n, "category"), description: g(n, "description"), type: g(n, "type")
      }));
      [...new Set(items.map(x => x.category))].forEach(c => {
        const o = document.createElement("option");
        o.value = o.textContent = c;
        $("category").appendChild(o);
      });
      renderRes();
    })
    .catch(() => { $("count").textContent = "Could not load xml/resources.xml. Open the site with VS Code Live Server or GitHub Pages."; });
  $("search").addEventListener("input", renderRes);
  $("category").addEventListener("change", renderRes);
}

if ($("quiz")) {
  /* Feature 6: quiz */
  const qs = ["I felt nervous, anxious, or on edge.","I couldn’t stop or control worrying.","I felt down, hopeless, or low in mood.","I had little interest in things I usually enjoy.","I had trouble sleeping or slept too much.","I felt tired or low on energy.","I found it hard to concentrate."];
  const opts = ["Never","Sometimes","Often","Nearly every day"];
  qs.forEach((q,n) => {
    const f=document.createElement("fieldset"), l=document.createElement("legend");
    l.textContent=(n+1)+". "+q; f.appendChild(l);
    opts.forEach((o,v) => { const lab=document.createElement("label"); lab.className="opt"; lab.innerHTML='<input type="radio" name="q'+n+'" value="'+v+'"> '+o; f.appendChild(lab); });
    $("questions").appendChild(f);
  });
  $("quiz").addEventListener("submit", e => {
    e.preventDefault();
    let total=0, missing=[];
    qs.forEach((_,n) => { const c=document.querySelector('input[name="q'+n+'"]:checked'); c ? total+=+c.value : missing.push(n+1); });
    const out=$("quizResult");
    if(missing.length){ $("quizErr").textContent="Please answer question(s): "+missing.join(", ")+"."; out.hidden=true; return; }
    $("quizErr").textContent="";
    let level, advice;
    if(total<=6){level="Low";advice="You seem to be coping well. Keep up healthy routines.";}
    else if(total<=13){level="Moderate";advice="Some stress is showing. Try the techniques on the Stress Management page.";}
    else{level="High";advice="Consider talking to a counsellor, doctor, or someone you trust. See the Resources page.";}
    out.hidden=false;
    out.innerHTML="<h2>Your summary</h2><p>Score: <strong>"+total+" / "+(qs.length*3)+"</strong> ("+level+" level of distress)</p><p>"+advice+'</p><p><a href="#resources">View resources</a></p>';
  });
  $("quizReset").addEventListener("click", () => { $("quizResult").hidden=true; $("quizErr").textContent=""; });
}

if ($("contactForm")) {
  /* Feature 7: contact validation */
  const rules = {
    name:v=>/^[A-Za-z][A-Za-z .'’-]{1,}$/.test(v)?"":"Enter your name using letters only (min 2).",
    email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?"":"Enter a valid email like name@example.com.",
    age:v=>(v>=10&&v<=100)?"":"Enter an age between 10 and 100.",
    topic:v=>v?"":"Choose a topic.",
    msg:v=>v.trim().length>=20?"":"Message must be at least 20 characters."
  };
  const check = k => { const m=rules[k]($(k).value.trim()); $(k+"Err").textContent=m; $(k).setAttribute("aria-invalid", m?"true":"false"); return !m; };
  Object.keys(rules).forEach(k => $(k).addEventListener("blur", () => check(k)));
  $("msg").addEventListener("input", () => $("charCount").textContent=$("msg").value.length);
  $("contactForm").addEventListener("submit", e => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    $("formOk").textContent = ok ? "Thank you, "+$("name").value.trim()+". Your message has been recorded." : "";
    if(ok){ e.target.reset(); $("charCount").textContent=0; }
  });
}
