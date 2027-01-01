const el = id => document.getElementById(id);
const courses = ['Mathematics','Portuguese'];
const names = ['Student A','Student B'];
const sliders = ['First grade / 20','Second grade / 20','Past failures','Absences'];
const defaults = [[[10,12,0,6,2,1],[14,15,0,2,3,1]],[[13,15,0,1,3,0],[10,9,1,9,1,0]]];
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
  plot('pair',courses,scores,names);
  const tips=[];
  if(row[3]>=6) tips.push('After '+row[3]+' absences, plan how to attend the next week of classes and ask for catch-up exercises.');
  if(row[4]===1) tips.push('Try two extra 25-minute study sessions this week.');
  if(row[1]<row[0] || row[2]>0 || p<10) tips.push('Bring the last marked assignment to a practice session and redo two missed questions.');
  const gap=scores[who][0]-scores[who][1];
  if(Math.abs(gap)>1) tips.push('Prioritise '+courses[gap<0?0:1]+' this week. Its forecast is '+Math.abs(gap).toFixed(1)+' points lower.');
  if(!tips.length) tips.push('Keep the current routine and check progress with a timed practice set.');
  el('tips').innerHTML=tips.map(t=>'<li>'+t+'</li>').join('');
  el('compare').textContent='For comparison, '+names[1-who]+' has a forecast of '+scores[1-who][subject].toFixed(2)+' in '+courses[subject]+'.';
}
el('inputs').oninput=e=>render(['student','subject'].includes(e.target.id));
el('reset').onclick=()=>{
  profiles=JSON.parse(JSON.stringify(defaults));
  el('student').selectedIndex=el('subject').selectedIndex=0;
  render(true);
};
el('reset').click();

function showHistory(){
  const rows=model.history[el('factor').selectedIndex];
  el('history').innerHTML=rows.map(([label,count,mean])=>
    '<div>'+label+' ('+count+' records) — '+mean.toFixed(2)+
    '<meter min="0" max="20" value="'+mean+'" aria-label="'+label+'"></meter></div>').join('');
}
el('factor').onchange=showHistory;
showHistory();
