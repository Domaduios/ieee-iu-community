import {$,t,localize,describe,keys,digits,animateSky} from './common.js';
import {save} from './api.js';
const form=$('apply'),steps=[...form.querySelectorAll('.step')];
let step=0,busy=false,error=null;
function data(){
  const result=Object.fromEntries(Object.entries(keys).map(([key])=>[key,String(new FormData(form).get(key)??'').trim()]));
  result.phone=digits(result.phone).replace(/[ ()-]/g,'');
  result.student_id=digits(result.student_id).toUpperCase();
  if(result.event!=='yes')result.event_details='';
  return result;
}
function render(focus=false){
  steps.forEach((el,i)=>{el.hidden=i!==step;el.querySelectorAll('input,textarea').forEach(field=>{
    field.disabled=(field.name==='event_details' && form.elements.event.value!=='yes');
  });});
  $('eventWrap').hidden=form.elements.event.value!=='yes';
  $('progress').replaceChildren(...['details','experience','review'].map((key,i)=>{
    const tag=document.createElement('span');tag.textContent='0'+(i+1)+' · '+t(key);
    if(i===step) tag.setAttribute('aria-current','step');
    if(i<step) tag.className='done';
    return tag;
  }));
  $('back').hidden=step===0;
  $('back').disabled=busy;
  $('continue').disabled=busy;
  $('continue').textContent=t(busy?'sending':step===2?'submit':'next');
  $('message').hidden=!error;
  if(error)$('message').textContent=t(error);
  if(step===2)describe($('review'),data());
  if(focus)steps[step].querySelector('h2').focus();
}
form.noValidate=true;
form.addEventListener('change',e=>{if(e.target.name==='event')render();});
$('back').onclick=()=>{if(!busy){error=null;step--;render(true);}};
form.onsubmit=async e=>{
  e.preventDefault();
  if(busy)return;
  error=null;
  for(const field of steps[step].querySelectorAll('input,textarea')) {
    if(!field.disabled && !field.reportValidity())return;
  }
  const d=data();
  if(step===0 && (d.full_name.length<2 || !/^\+?[0-9]{7,15}$/.test(d.phone) || !/^[A-Z0-9][A-Z0-9_-]{0,31}$/.test(d.student_id) || d.faculty.length<2) ||
     step===1 && (d.motivation.length<5 || d.contribution.length<5)){
    error='invalid';render();return;
  }
  if(step<2){step++;render(true);return;}
  busy=true;render();
  try{
    await save(d);
    form.reset();form.hidden=true;$('progress').hidden=true;$('success').hidden=false;
    $('success').querySelector('h2').focus();
  }catch(e){
    error=['duplicate','invalid','unavailable'].includes(e.message)?e.message:'failed';
  }finally{busy=false;render();}
};
localize(()=>render());
animateSky();

