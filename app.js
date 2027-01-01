const el = id => document.getElementById(id);
const courses = ['Mathematics','Portuguese'];
const examples=['Asha','Dev','Mira','Kabir','Tara','Arjun','Isha','Neel','Anya','Rohan','Dia','Kiran'];
let names;
const sliders = ['First grade / 20','Second grade / 20','Past failures','Absences'];
const defaults = [[[10,12,0,6,2,1],[14,15,0,2,3,1]],[[13,15,0,1,3,0],[10,9,1,9,1,0]]];
for(const [a,b,c,d] of [[15,17,13,14],[8,7,10,12],[12,13,14,16],[7,9,8,8],[17,18,16,17],[10,11,12,12],[14,15,10,11],[9,8,12,10],[13,12,15,15],[11,13,14,12]]){
  defaults.push([[a,b,Number(a<9),18-a,b>13?3:2,1],[c,d,0,17-c,2,0]]);
}
let profiles;
sliders.forEach((label,i)=>{
  el('ranges').insertAdjacentHTML('beforeend','<label>'+label+'<output id="v'+i+'"></output><input type="range" min="0" max="'+[20,20,3,75][i]+'" id="s'+i+'"></label>');
});
function forecast([first,second,failed,absent,study,active],subject){
  const x=[first,second,study,failed,subject,active];
  const raw=x.reduce((sum,v,i)=>sum+v*model.weights[i],model.bias);
  return Math.min(20,Math.max(0,raw));
}
function plot(id,labels,series,legend){
  function bar(n,i){
    return '<div class="bar '+(i?'alt':'')+'" style="height:'+n*5+'px"><span>'+n.toFixed(1)+'</span></div>';
  }
  el(id).innerHTML='<div class="graph">'+labels.map((name,j)=>
    '<div class="group"><div class="pair">'+series.map((row,i)=>bar(row[j],i)).join('')+
    '</div>'+name+'</div>').join('')+'</div><div class="legend">'+
    legend.map(l=>'<span>'+l+'</span>').join('')+'</div>';
}
function render(load){
  const who=el('student').selectedIndex, subject=el('subject').selectedIndex;
  const row=profiles[who][subject];
  sliders.forEach((_,i)=>{
    if(load) el('s'+i).value=row[i];
    row[i]=Number(el('s'+i).value);
    el('v'+i).value=row[i];
  });
  if(load){
    el('study').selectedIndex=row[4]-1;
    el('active').selectedIndex=row[5];
  }
  row[4]=el('study').selectedIndex+1;
  row[5]=el('active').selectedIndex;
  const scores=profiles.map(c=>c.map(forecast));
  const p=scores[who][subject];
  el('caption').textContent=names[who]+' / '+courses[subject];
  el('score').textContent=p.toFixed(2);
  el('level').textContent=(p<10?'Low':p<14?'Average':'High')+' performance';
  el('last').textContent=row[1]+' / 20';
  plot('trend',['First','Second','Final¹'],[[row[0],row[1],p],model.means[subject]],[names[who]+' (¹ forecast)','Course mean']);
  let peer=el('peer').selectedIndex;
  if(peer===who || peer<0) peer=(who+1)%names.length;
  el('peer').selectedIndex=peer;
  Array.from(el('peer').options).forEach((opt,i)=>opt.disabled=i===who);
  plot('pair',courses,[scores[who],scores[peer]],[names[who],names[peer]]);
  const tips=[];
  if(row[3]>=6) tips.push('After '+row[3]+' absences, plan how to attend the next week of classes and ask for catch-up exercises.');
  if(row[4]===1) tips.push('Try two extra 25-minute study sessions this week.');
  if(row[1]<row[0] || row[2]>0 || p<10) tips.push('Bring the last marked assignment to a practice session and redo two missed questions.');
  const gap=scores[who][0]-scores[who][1];
  if(Math.abs(gap)>1) tips.push('Prioritise '+courses[gap<0?0:1]+' this week. Its forecast is '+Math.abs(gap).toFixed(1)+' points lower.');
  if(!tips.length) tips.push('Keep the current routine and check progress with a timed practice set.');
  el('tips').innerHTML=tips.map(t=>'<li>'+t+'</li>').join('');
  el('compare').textContent='For comparison, '+names[peer]+' has a forecast of '+scores[peer][subject].toFixed(2)+' in '+courses[subject]+'.';
}
el('inputs').oninput=e=>render(['student','subject'].includes(e.target.id));
function showHistory(){
  const rows=model.history[el('factor').selectedIndex];
  el('history').innerHTML=rows.map(([label,count,mean])=>
    '<div>'+label+' ('+count+' records) — '+mean.toFixed(2)+
    '<meter min="0" max="20" value="'+mean+'" aria-label="'+label+'"></meter></div>').join('');
}
el('factor').onchange=showHistory;
showHistory();

const fields=['first','second','failures','absences','study','activities'];
const header=['alias',...['math','portuguese'].flatMap(c=>fields.map(f=>c+'_'+f))].join(',');
function checkName(name,used){
  if(!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._'-]{0,27}$/u.test(name)) throw Error('Use 1–28 letters, digits, spaces or simple punctuation. Start with a letter or digit.');
  if(used.some(x=>x.toLowerCase()===name.toLowerCase())) throw Error('Choose a unique alias.');
}
function menus(i=0){
  for(const id of ['student','peer']) el(id).replaceChildren(...names.map(n=>new Option(n,n)));
  el('student').selectedIndex=i;
  el('peer').selectedIndex=i===0 && names.length>1?1:0;
  render(true);
}
function view(isClass){
  el('detail').hidden=isClass;
  el('roster').hidden=!isClass;
  el('individual').setAttribute('aria-pressed',!isClass);
  el('classView').setAttribute('aria-pressed',isClass);
  el('message').textContent='';
  if(isClass) overview();
}
function overview(){
  const scores=profiles.map(row=>row.map(forecast));
  el('summary').textContent=names.length+' students across two subjects';
  el('stats').replaceChildren();
  courses.forEach((name,j)=>{
    const v=scores.map(row=>row[j]), low=v.filter(x=>x<10).length, high=v.filter(x=>x>=14).length;
    const tr=el('stats').insertRow();
    for(const val of [name,(v.reduce((a,b)=>a+b,0)/v.length).toFixed(2),low,v.length-low-high,high])tr.insertCell().textContent=val;
  });
  el('rows').replaceChildren();
  scores.forEach(([m,p],i)=>{
    const tr=el('rows').insertRow(), input=document.createElement('input');
    input.value=names[i];input.maxLength=28;input.setAttribute('aria-label','Rename '+names[i]);
    input.onkeydown=e=>{if(e.key==='Enter')input.blur()};
    input.onchange=()=>{
      try{
        const n=input.value.trim();
        checkName(n,names.filter((_,j)=>j!==i));
        names[i]=n;input.value=n;menus(i);el('message').textContent='';
      }catch(e){input.value=names[i];el('message').textContent=e.message}
    };
    tr.insertCell().append(input);
    for(const x of [m,p])tr.insertCell().textContent=x.toFixed(2)+' · '+(x<10?'Low':x<14?'Average':'High');
    tr.insertCell().textContent=((m+p)/2).toFixed(2);
    const open=document.createElement('button');open.textContent='Open';
    open.onclick=()=>{menus(i);view(false);window.scrollTo(0,0)};
    tr.insertCell().append(open);
  });
}
el('peer').onchange=()=>render(true);
el('individual').onclick=()=>view(false);
el('classView').onclick=()=>view(true);
el('add').onclick=()=>{
  try{
    const n=el('newName').value.trim();checkName(n,names);
    if(names.length>=500)throw Error('Limit of 500 students reached.');
    profiles.push([[10,10,0,0,2,0],[10,10,0,0,2,0]]);
    names.push(n);el('newName').value='';menus(names.length-1);view(false);
    el('message').textContent='Replace the example inputs in both subjects for '+n+'.';
  }catch(e){el('message').textContent=e.message}
};
el('download').onclick=()=>{
  const csv=[header,...profiles.map((r,i)=>[names[i],...r.flat()].join(','))].join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  a.download='class.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
function parseClass(csv){
  const lines=csv.trim().split(/\r?\n/);
  if(lines.shift()!==header || lines.length<2 || lines.length>500)throw Error('Use the downloaded header and 2–500 students.');
  const roster=[],records=[];
  lines.forEach((line,i)=>{
    const [name,...cells]=line.split(',').map(x=>x.trim().replace(/^"(.*)"$/,'$1'));
    checkName(name,roster);
    if(cells.length!==12 || cells.some((x,j)=>!/^\d+$/.test(x)|| +x>[20,20,3,75,4,1][j%6] || (j%6===4 && +x===0)))throw Error('Check line '+(i+2)+'. Grades 0–20, failures 0–3, absences 0–75, study 1–4, activities 0 or 1.');
    roster.push(name);records.push([cells.slice(0,6).map(Number),cells.slice(6).map(Number)]);
  });
  return [roster,records];
}
el('upload').onclick=()=>el('file').click();
el('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>500000)throw Error('Choose a CSV under 500 KB.');
    const data=parseClass(await file.text());
    if(confirm('Replace this class with '+data[0].length+' profiles?')){
      [names,profiles]=data;menus();view(true);
    }
  }catch(err){el('message').textContent=err.message}
  finally{e.target.value=''}
};
function reset(){
  names=examples.slice();profiles=JSON.parse(JSON.stringify(defaults));
  el('subject').selectedIndex=0;menus();view(false);
}
el('reset').onclick=()=>{if(confirm('Discard edits and restore the 12 examples?'))reset()};
reset();
