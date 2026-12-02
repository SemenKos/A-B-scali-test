/* Общие данные A/B-теста шкал: задания, проверка шкалы, хранение результатов */
const AB_KEY='scale-ab-results';
const VARIANTS={A:{file:'variant-a.html',name:'Текущая форма РИТМ'},B:{file:'variant-b.html',name:'Новый конструктор'},C:{file:'variant-c.html',name:'Текстовые интервалы'}};

/* Два равноценных набора заданий: одинаковая структура, разные числа.
   Первый по порядку вариант получает набор 1, второй — набор 2, третий — набор 3.
   В каждом интервале явно сказано, входит ли граница: «включительно» или «не включая». */
const pc=v=>typeof v==='number'?`<b>${v} %</b>`:`<b>${v}</b>`;
const ivTable=rows=>`<table class="iv">${rows.map(([c,v])=>`<tr><td>${c}</td><td>→</td><td>${pc(v)}</td></tr>`).join('')}</table>`;
function makeTasks(set){
 const [d1,d2]=[[70,100],[60,100],[50,100]][set-1];
 const [r1,r2,r3]=[[90,100,110],[85,100,115],[80,95,110]][set-1];
 return [
  {id:'direct',title:'Прямая шкала — чем больше значение, тем выше оценка',
   text:ivTable([
    [`меньше ${d1}, не включая ${d1}`,0],
    [`от ${d1} включительно до ${d2}, не включая ${d2}`,'оценка = значению выполнения КПЭ'],
    [`${d2} и больше (${d2} включительно)`,100]]),
   bounds:[d1,d2],f:x=>x<d1?0:x<d2?x:100},
  {id:'reverse',title:'Обратная шкала — чем меньше значение, тем выше оценка',
   text:ivTable([
    [`${r1} и меньше (${r1} включительно)`,100],
    [`больше ${r1}, не включая ${r1}, и до ${r2} включительно`,80],
    [`больше ${r2}, не включая ${r2}, и до ${r3} включительно`,50],
    [`больше ${r3}, не включая ${r3}`,0]]),
   bounds:[r1,r2,r3],f:x=>x<=r1?100:x<=r2?80:x<=r3?50:0}];
}

/* Проверка: шкала должна давать ровно одну оценку и совпадать с заданием во всех контрольных точках */
function checkScale(scale,task){
 const pts=new Set([-1e6,1e6]);
 task.bounds.forEach(b=>[-1,-0.5,0,0.5,1].forEach(d=>pts.add(b+d)));
 const bs=task.bounds;for(let i=1;i<bs.length;i++)pts.add((bs[i-1]+bs[i])/2);
 const errs=[];
 [...pts].sort((a,b)=>a-b).forEach(x=>{
  const m=scale.filter(s=>(x>s.lo||(x===s.lo&&s.loInc))&&(x<s.hi||(x===s.hi&&s.hiInc)));
  const exp=task.f(x);
  if(m.length===0)errs.push({x,exp,got:'нет интервала'});
  else if(m.length>1)errs.push({x,exp,got:'несколько интервалов'});
  else{const s=m[0],got=s.eq?x:s.score;if(!(Math.abs(got-exp)<1e-6))errs.push({x,exp,got})}});
 return errs}

function loadResults(){try{return JSON.parse(localStorage.getItem(AB_KEY))||[]}catch(e){return[]}}
function saveResults(list){try{localStorage.setItem(AB_KEY,JSON.stringify(list))}catch(e){}}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const escH=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
