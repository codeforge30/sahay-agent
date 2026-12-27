/* Sahay Agent engine — original, dependency-free, offline. Works in browser + Node (tests). */
(function (root) {
  'use strict';
  const BN_DIGITS = {'০':'0','১':'1','২':'2','৩':'3','৪':'4','৫':'5','৬':'6','৭':'7','৮':'8','৯':'9'};
  const norm = s => String(s||'').toLowerCase().replace(/[০-৯]/g, d=>BN_DIGITS[d]).trim();
  const has = (t, words) => words.some(w=>t.includes(w));
  const num = t => { const m=t.match(/(\d+(?:\.\d+)?)/); return m?parseFloat(m[1]):null; };

  const AGENTS = [
    {id:'planner', icon:'🧭', en:'Planner Agent', bn:'পরিকল্পনা এজেন্ট', enD:'Turns a goal into timed steps', bnD:'লক্ষ্যকে সময়সহ ধাপে ভাঙে'},
    {id:'flood', icon:'🌊', en:'Flood Agent', bn:'বন্যা এজেন্ট', enD:'10-minute family readiness', bnD:'10 মিনিটে পরিবারের প্রস্তুতি'},
    {id:'study', icon:'📚', en:'Study Agent', bn:'পড়াশোনা এজেন্ট', enD:'Exam revision schedules', bnD:'পরীক্ষার পড়ার সময়সূচি'},
    {id:'budget', icon:'💰', en:'Budget Agent', bn:'বাজেট এজেন্ট', enD:'Daily money planning', bnD:'প্রতিদিনের টাকার পরিকল্পনা'},
    {id:'health', icon:'🩺', en:'Health Agent', bn:'স্বাস্থ্য এজেন্ট', enD:'Medicine & water reminders', bnD:'ওষুধ ও পানির স্মরণ'},
  ];

  function detectIntent(text){
    const t=norm(text);
    if(has(t,['flood','water rising','বন্যা','পানি উঠ','নদী','shelter','আশ্রয়'])) return 'flood';
    if(has(t,['exam','study','পরীক্ষা','পড়া','revision','physics','chemistry','math','গণিত','biology'])) return 'study';
    if(has(t,['budget','taka','money','টাকা','খরচ','save','সঞ্চয়','৳'])) return 'budget';
    if(has(t,['medicine','ওষুধ','doctor','ডাক্তার','drink water','পানি খা','fever','জ্বর'])) return 'health';
    return 'planner';
  }

  function floodPlan(t, lang){
    const people = num(t) || 4;
    const stepsEn=[`Alert all ${people} family members now; agree on one meeting point.`,
      'Pack documents, phone charger and cash in one waterproof bag.',
      'Move medicine, dry food and drinking water to the highest shelf.',
      'Switch off the main electricity if water enters the house.',
      'Take the safest high road to the nearest shelter; never cross fast water.'];
    const stepsBn=[`এখনই পরিবারের ${people} জনকে জানাও; একটা মিলিত হওয়ার জায়গা ঠিক করো।`,
      'কাগজপত্র, ফোনের চার্জার আর টাকা একটা পানিরোধী ব্যাগে রাখো।',
      'ওষুধ, শুকনো খাবার আর পানির বোতল সবচেয়ে উঁচু তাকে তোলো।',
      'ঘরে পানি ঢুকলে মেইন বিদ্যুৎ বন্ধ করো।',
      'নিরাপদ উঁচু রাস্তা দিয়ে কাছের আশ্রয়কেন্দ্রে যাও; স্রোতের পানি পার হয়ো না।'];
    return {agent:'flood', urgency:'high', minutes:10, steps: lang==='bn'?stepsBn:stepsEn,
      title: lang==='bn'?'বন্যা প্রস্তুতি — 10 মিনিটের পরিকল্পনা':'Flood readiness — 10-minute plan'};
  }
  function studyPlan(t, lang){
    const days = num(t) || 7;
    const subjects=['Physics','Chemistry','Math','Biology','English'];
    const steps=[];
    for(let d=1; d<=Math.min(days,14); d++){
      const s=subjects[(d-1)%subjects.length];
      steps.push(lang==='bn'
        ? `দিন ${d}: ${s} — 2টা অধ্যায়, 25 মিনিট করে 4 সেশন, শেষে 10টা প্রশ্ন`
        : `Day ${d}: ${s} — 2 chapters, 4×25-min sessions, finish with 10 practice questions`);
    }
    steps.push(lang==='bn'?'শেষ দিন: পুরো mock test + ভুলের খাতা দেখা':'Final day: full mock test + review your mistake notebook');
    return {agent:'study', urgency:'medium', minutes:days*100, steps,
      title: lang==='bn'?`${days} দিনের পড়ার পরিকল্পনা`:`${days}-day study plan`};
  }
  function budgetPlan(t, lang){
    const total = num(t) || 3000;
    const parts=[[0.5,'Food / খাবার'],[0.2,'Transport / যাতায়াত'],[0.15,'Study / পড়াশোনা'],[0.15,'Savings / সঞ্চয়']];
    const steps=parts.map(([f,label])=>`${label}: ৳${Math.round(total*f)}`);
    steps.push(lang==='bn'?`প্রতিদিনের সীমা: ৳${Math.round(total/30)} — এর বেশি হলে পরের দিন কমাও`
      :`Daily limit: ৳${Math.round(total/30)} — if you overspend, cut the same amount tomorrow`);
    return {agent:'budget', urgency:'low', minutes:5, steps,
      title: lang==='bn'?`৳${total} মাসের বাজেট`:`Monthly budget for ৳${total}`};
  }
  function healthPlan(t, lang){
    const steps= lang==='bn'
      ? ['ওষুধের নাম আর সময় লিখে রাখো','প্রতিবার ওষুধের পর টিক দাও','দিনে 8 গ্লাস পানি খাও','জ্বর 3 দিনের বেশি হলে ডাক্তার দেখাও']
      : ['Write down each medicine and its time','Tick it off after every dose','Drink 8 glasses of water a day','See a doctor if fever lasts over 3 days'];
    return {agent:'health', urgency:'medium', minutes:5, steps,
      title: lang==='bn'?'স্বাস্থ্য স্মরণ পরিকল্পনা':'Health reminder plan'};
  }
  function plannerPlan(t, lang){
    const goal = String(t).slice(0,80) || 'your goal';
    const steps= lang==='bn'
      ? [`লক্ষ্য পরিষ্কার করো: ${goal}`,'সবচেয়ে ছোট প্রথম ধাপটা আজই করো (25 মিনিট)','বাধা আসলে বিকল্প পথ লিখে রাখো','প্রতিদিন শেষে অগ্রগতি টিক দাও','7 দিন পর ফল দেখে পরিকল্পনা বদলাও']
      : [`Define the goal clearly: ${goal}`,'Do the smallest first step today (25 minutes)','Write a backup path for the biggest obstacle','Tick progress at the end of each day','Review after 7 days and adjust the plan'];
    return {agent:'planner', urgency:'medium', minutes:25, steps,
      title: lang==='bn'?'তোমার কাজের পরিকল্পনা':'Your action plan'};
  }

  function runAgent(text, lang){
    lang = lang==='bn' ? 'bn' : 'en';
    const intent = detectIntent(text);
    const plan = {flood:floodPlan, study:studyPlan, budget:budgetPlan, health:healthPlan, planner:plannerPlan}[intent](norm(text), lang);
    plan.intent=intent; plan.createdAt=new Date().toISOString();
    plan.tasks=plan.steps.map((s,i)=>({id:i+1,text:s,done:false}));
    plan.reply = lang==='bn'
      ? `বুঝেছি। ${AGENTS.find(a=>a.id===intent).bn} কাজ শুরু করেছে — নিচে ${plan.steps.length}টা ধাপ তৈরি।`
      : `Understood. The ${AGENTS.find(a=>a.id===intent).en} is on it — ${plan.steps.length} steps ready below.`;
    return plan;
  }
  const api={AGENTS,detectIntent,runAgent,norm};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  root.SahayAgent=api;
})(typeof window!=='undefined'?window:globalThis);
