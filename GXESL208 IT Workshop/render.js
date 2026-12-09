function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function githubCode(s){
 return s.split("\n").map(function(line){
  if(/^\s*#/.test(line))return'<span class="code-comment">'+esc(line)+'</span>';
  var re=/"[^"]*"|https?:\/\/\S+|--?[A-Za-z][\w-]*|\b(?:git|init|branch|add|commit|remote|push|status|config)\b/g;
  var out="",last=0,m;
  while((m=re.exec(line))!==null){
   out+=esc(line.slice(last,m.index));
   var value=m[0],cls=value.charAt(0)==='"'?"code-string":value.indexOf("https://")===0?"code-url":value.charAt(0)==="-"?"code-flag":value==="git"?"code-command":"code-action";
   out+='<span class="'+cls+'">'+esc(value)+'</span>';
   last=re.lastIndex;
  }
  return out+esc(line.slice(last));
 }).join("\n")
}
var $=function(i){return document.getElementById(i)};
function count(){return Object.keys(S.done).filter(function(k){return S.done[k]}).length}
function randomVivaSet(x){
 var order=x.vivaMcq.map(function(_,i){return i});
 for(var i=order.length-1;i>0;i--){
  var j=Math.floor(Math.random()*(i+1)),temp=order[i];
  order[i]=order[j];order[j]=temp;
 }
 return order.slice(0,5)
}
function nav(){
 var h="",last=-1;
 E.forEach(function(x,i){if(x.m!==last){h+='<div class="mod">'+MODS[x.m]+'</div>';last=x.m}
  h+='<button class="nl" data-go="exp-'+(i+1)+'"><span class="dot'+(S.done[i]?' d':'')+'">'+(S.done[i]?'✓':'')+'</span>'+(i+1)+'. '+esc(x.t)+'</button>'});
 $("list").innerHTML=h;
 var c=count();$("pb").style.width=(c/E.length*100)+"%";
 $("pt").textContent=c+" of "+E.length+" experiments complete (minimum 10 required)";
 var cur=(location.hash||"#home").slice(1);
 document.querySelectorAll(".nl").forEach(function(b){b.classList.toggle("on",b.dataset.go===cur)});
}
function home(){
 var c=count();
 var nxt=E.findIndex(function(_,i){return !S.done[i]});
 var h='<h2>IT Workshop Lab</h2><p class="mute">Fifteen experiments covering computer hardware, Linux, networking, the web and developer tools. Work through at least ten and keep your record notes alongside.</p>';
 h+='<div class="grid"><div class="card"><div class="big">'+c+'/'+E.length+'</div><div class="mute">experiments complete</div></div>'+
 '<div class="card"><div class="big">'+(c>=10?"Met":(10-c)+" to go")+'</div><div class="mute">minimum of 10 experiments</div></div></div>';
 h+=nxt>=0?'<p><button class="btn" data-go="exp-'+(nxt+1)+'">'+(c?"Continue with experiment ":"Start experiment ")+(nxt+1)+'</button></p>':'<p>All experiments complete. Check your marks and submit your certified record.</p>';
 h+='<h3>Course outcomes</h3>';
 for(var k=1;k<5;k++){var tot=0,dn=0;E.forEach(function(x,i){if(x.co===k){tot++;if(S.done[i])dn++}});
  h+='<div class="card"><div class="row" style="justify-content:space-between"><span>CO'+k+' '+CO[k]+'</span><span class="mute">'+dn+'/'+tot+'</span></div><div class="bar" style="margin-top:8px"><i style="width:'+(dn/tot*100)+'%"></i></div></div>'}
 h+='<h3>Modules</h3>';
 MODS.forEach(function(n,m){var ids=[];E.forEach(function(x,i){if(x.m===m)ids.push(i+1)});h+='<div class="card"><b>'+n+'</b><div class="mute">Experiments '+ids.join(", ")+'</div></div>'});
 h+='<h3>Course syllabus</h3><p><a class="btn o" href="IT-Workshop-Syllabus-2024.pdf" target="_blank" rel="noopener">View or download the official IT Workshop syllabus (PDF)</a></p>';
 h+='<h3>Resources</h3><ul><li>OverTheWire Bandit wargame, for Linux practice (overthewire.org/wargames/bandit)</li><li>W3Schools, for HTML, CSS and JavaScript (w3schools.com)</li><li>Text: Meloni and Kyrnin, HTML, CSS, and JavaScript All in One; Rothwell, Linux for Developers</li><li>Reference: Narębski, Mastering Git; Duckett, Web Design with HTML, CSS, JavaScript and jQuery</li></ul>';
 return h}
function exp(n){
 var i=n-1,x=E[i];if(!x)return home();
 var vivaSet=S.vivaSets[i];
 if(!Array.isArray(vivaSet)||vivaSet.length!==5||vivaSet.some(function(q){return typeof q!=="number"||q<0||q>=x.vivaMcq.length})){
  vivaSet=randomVivaSet(x);S.vivaSets[i]=vivaSet;save()
 }
 var vivaMcq=vivaSet.map(function(q){return x.vivaMcq[q]});
 var answers=S.vivaAnswers[i]||{},checked=S.vivaChecked[i]===true;
 var h='<div class="chips"><span>Experiment '+n+'</span><span>'+MODS[x.m]+'</span><span>CO'+x.co+'</span></div><h2>'+esc(x.t)+'</h2>';
 h+='<h3>Aim</h3><p>'+esc(x.aim)+'</p>';
 h+='<h3>Algorithm</h3><ol>'+x.steps.map(function(s){return'<li>'+esc(s)+'</li>'}).join("")+'</ol>';
 h+='<h3>Program</h3><pre><code>'+(n===15?githubCode(x.code):esc(x.code))+'</code></pre>';
 if(n===13)h+='<p><a class="btn o" href="references.bib" download>Download sample references.bib</a></p>';
 h+='<h3>Output</h3><pre>'+esc(x.output)+'</pre>';
 h+='<h3>Viva questions</h3>';
 h+='<p class="mute">Five random MCQs are shown. Select “New random set” to generate another set.</p>';
 h+='<div class="row viva-heading"><h4>Objective (MCQs)</h4><button class="btn o" data-new-viva="1">New random set</button></div><ol class="viva mcq">'+vivaMcq.map(function(item,j){
  var questionIndex=vivaSet[j],selected=answers[questionIndex];
  var options=item[1].map(function(option,k){
   var cls="",choice=String.fromCharCode(65+k)+') '+option;
   if(checked&&k===item[2])cls=" is-correct";
   else if(checked&&k===selected)cls=" is-incorrect";
   return'<label class="mcq-option'+cls+'"><input type="radio" name="viva-'+i+'-'+questionIndex+'" value="'+k+'" data-viva-question="'+questionIndex+'"'+(selected===k?' checked':'')+(checked?' disabled':'')+'><span>'+esc(choice)+'</span></label>'
  }).join("");
  var feedback="";
  if(checked){
   if(selected===undefined)feedback='<span class="viva-feedback is-incorrect">Not answered. Correct answer: '+esc(item[1][item[2]])+'</span>';
   else if(selected===item[2])feedback='<span class="viva-feedback is-correct">Correct</span>';
   else feedback='<span class="viva-feedback is-incorrect">Incorrect. Correct answer: '+esc(item[1][item[2]])+'</span>';
  }
  return'<li><fieldset class="mcq-question"><legend>'+esc(item[0])+'</legend><div class="mcq-options">'+options+'</div>'+feedback+'</fieldset></li>'
 }).join("")+'</ol>';
 if(checked)h+='<p class="quiz-score" role="status">Score: '+S.vivaScores[i]+' / 5. Unanswered questions count as incorrect.</p>';
 else h+='<p><button class="btn" data-check-viva="1">Check answers</button></p>';
 h+='<h4>Short-answer questions</h4><ol class="viva short">'+x.vivaShort.map(function(item){return'<li><b>'+esc(item[0])+'</b><span class="answer">Answer: '+esc(item[1])+'</span></li>'}).join("")+'</ol>';
 h+='<h3>Record notes</h3><textarea id="nt" placeholder="Observations, output, results and conclusion for your lab record">'+esc(S.notes[i]||"")+'</textarea>';
 h+='<p class="row"><button class="btn" id="dn">'+(S.done[i]?"Mark as not complete":"Mark experiment complete")+'</button>'+
 (n>1?'<button class="btn o" data-go="exp-'+(n-1)+'">Previous</button>':'')+(n<E.length?'<button class="btn o" data-go="exp-'+(n+1)+'">Next</button>':'')+'</p>';
 return h}
function marks(){
 var h='<h2>Marks and assessment</h2><p class="mute">Continuous internal evaluation (CIE) and the end semester examination (ESE) are each out of 50 marks. The ESE requires a duly certified record.</p>';
 h+='<div class="grid"><div class="card"><div class="big">50</div><div class="mute">CIE marks</div></div><div class="card"><div class="big">50</div><div class="mute">ESE marks</div></div><div class="card"><div class="big">100</div><div class="mute">Total marks</div></div></div>';
 h+='<h3>CIE split-up</h3><div class="card"><table><tr><th>Component</th><th>Marks</th></tr>';
 h+='<tr><td>Attendance</td><td>5</td></tr>';
 h+='<tr><td><b>Continuous assessment</b></td><td><b>25</b></td></tr>';
 h+='<tr><td style="padding-left:26px">Preparation and pre-lab work</td><td>7</td></tr>';
 h+='<tr><td style="padding-left:26px">Conduct of experiments</td><td>7</td></tr>';
 h+='<tr><td style="padding-left:26px">Lab reports and record keeping</td><td>6</td></tr>';
 h+='<tr><td style="padding-left:26px">Viva voce</td><td>5</td></tr>';
 h+='<tr><td>Internal exam</td><td>20</td></tr>';
 h+='<tr><td><b>Total</b></td><td><b>50</b></td></tr></table></div>';
 h+='<p class="mute">Continuous assessment marks are averaged over all specified experiments in the syllabus.</p>';
 h+='<h3>ESE split-up</h3><div class="card"><table><tr><th>Component</th><th>Marks</th></tr>';
 MK.forEach(function(r){if(r[2]==="e")h+='<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>'});
 h+='<tr><td><b>Total</b></td><td><b>50</b></td></tr></table></div>';
 h+='<h3>Exam readiness</h3><ul><li>Know the procedure and be able to explain each step.</li><li>Practise running every command and script without notes.</li><li>Keep your record certified and up to date.</li></ul>';
 return h}
function render(){
 var k=(location.hash||"#home").slice(1),m=$("main");
 if(k==="marks")m.innerHTML=marks();else if(k.indexOf("exp-")===0)m.innerHTML=exp(+k.slice(4));else m.innerHTML=home();
 nav();window.scrollTo(0,0)}
