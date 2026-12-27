'use strict';
let lang = localStorage.getItem('sahay-lang') || 'en';
let plan = JSON.parse(localStorage.getItem('sahay-plan') || 'null');
const $ = id => document.getElementById(id);
const T = {
  en:{title:'Sahay Agent',sub:"AI agents that don't just answer — they act.",hero:'Tell it your problem. The right agent builds your plan.',
    heroSub:'Works offline • English + বাংলা • No account • Your data stays on your phone',board:'Action board',send:'Send',
    ph:'e.g. Flood water is rising, we are 5 people',foot:'Built solo by a student in Bangladesh for MACHINE AGE 2027.',
    samples:['Flood water is rising, we are 5 people','Exam in 7 days, make a study plan','Budget 3000 taka for this month','Remind me about medicine and water'],
    done:(a,b)=>`${a}/${b} done`},
  bn:{title:'সহায় এজেন্ট',sub:'AI এজেন্ট যারা শুধু উত্তর দেয় না — কাজ করে।',hero:'তোমার সমস্যা বলো। সঠিক এজেন্ট পরিকল্পনা বানাবে।',
    heroSub:'অফলাইনে চলে • English + বাংলা • অ্যাকাউন্ট লাগে না • তথ্য তোমার ফোনেই থাকে',board:'কাজের বোর্ড',send:'পাঠাও',
    ph:'যেমন: বন্যার পানি উঠছে, আমরা 5 জন',foot:'বাংলাদেশের একজন ছাত্রের একক তৈরি, MACHINE AGE 2027-এর জন্য।',
    samples:['বন্যার পানি উঠছে, আমরা 5 জন','7 দিন পর পরীক্ষা, পড়ার পরিকল্পনা বানাও','এই মাসে 3000 টাকা বাজেট','ওষুধ আর পানির কথা মনে করিয়ে দাও'],
    done:(a,b)=>`${a}/${b} শেষ`}
};
function render(){
  const t=T[lang]; document.documentElement.lang=lang;
  $('t-title').textContent=t.title; $('t-sub').textContent=t.sub; $('t-hero').textContent=t.hero;
  $('t-heroSub').textContent=t.heroSub; $('t-board').textContent=t.board; $('send').textContent=t.send;
  $('input').placeholder=t.ph; $('t-foot').textContent=t.foot; $('langBtn').textContent=lang==='en'?'বাংলা':'English';
  $('agents').innerHTML=SahayAgent.AGENTS.map(a=>`<div class="agent"><div class="ic">${a.icon}</div><b>${lang==='bn'?a.bn:a.en}</b><span>${lang==='bn'?a.bnD:a.enD}</span></div>`).join('');
  $('samples').innerHTML=t.samples.map(s=>`<button type="button">${s}</button>`).join('');
  document.querySelectorAll('#samples button').forEach(b=>b.onclick=()=>ask(b.textContent));
  renderTasks();
}
function renderTasks(){
  const ul=$('tasks'); ul.innerHTML='';
  if(!plan){$('progress').textContent='';$('barFill').style.width='0';return;}
  const done=plan.tasks.filter(x=>x.done).length;
  $('progress').textContent=`${plan.title} • ${T[lang].done(done,plan.tasks.length)}`;
  $('barFill').style.width=(plan.tasks.length?done/plan.tasks.length*100:0)+'%';
  plan.tasks.forEach(task=>{
    const li=document.createElement('li'); if(task.done)li.className='done';
    li.innerHTML=`<input type="checkbox" ${task.done?'checked':''}><label></label>`;
    li.querySelector('label').textContent=task.text;
    li.querySelector('input').onchange=e=>{task.done=e.target.checked;save();renderTasks();};
    ul.appendChild(li);
  });
}
function save(){localStorage.setItem('sahay-plan',JSON.stringify(plan));localStorage.setItem('sahay-lang',lang);}
function bubble(text,cls){const d=document.createElement('div');d.className='msg '+cls;d.textContent=text;$('log').appendChild(d);d.scrollIntoView({behavior:'smooth'});}
function ask(text){
  if(!text.trim())return; bubble(text,'me');
  plan=SahayAgent.runAgent(text,lang); save(); bubble(plan.reply,'bot'); renderTasks();
}
$('form').onsubmit=e=>{e.preventDefault();ask($('input').value);$('input').value='';};
$('langBtn').onclick=()=>{lang=lang==='en'?'bn':'en';save();render();};
$('clearBtn').onclick=()=>{plan=null;save();$('log').innerHTML='';renderTasks();};
$('exportBtn').onclick=()=>{
  if(!plan)return;
  const text=plan.title+'\n'+plan.tasks.map((t,i)=>`${i+1}. [${t.done?'x':' '}] ${t.text}`).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download='sahay-plan.txt';a.click();
};
$('speakBtn').onclick=()=>{
  if(!plan||!('speechSynthesis' in window))return;
  const u=new SpeechSynthesisUtterance(plan.title+'. '+plan.steps.join('. '));
  u.lang=lang==='bn'?'bn-BD':'en-US'; speechSynthesis.speak(u);
};
render();
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
