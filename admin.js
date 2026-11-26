import {$,t,lang,localize,describe,animateSky} from './common.js';
import {signIn,signOut,list} from './api.js';
let token=null,page=0,records=[],next=false,error=null,loading=false;
const size=24;
function paint(){
  $('login').hidden=Boolean(token);$('dashboard').hidden=!token;
  $('adminMessage').hidden=!error;
  if(error)$('adminMessage').textContent=t(error);
  $('page').textContent=t('page')+' '+(page+1);
  $('previous').disabled=page===0||loading;$('next').disabled=!next||loading;$('refresh').disabled=loading;
  $('empty').hidden=loading||records.length>0||Boolean(error);
  $('records').replaceChildren(...records.map(row=>{
    const card=document.createElement('details'), title=document.createElement('summary'), date=document.createElement('p'), dl=document.createElement('dl');
    card.className='record';title.textContent=row.full_name;title.dir='auto';
    date.textContent=new Date(row.created_at).toLocaleString(lang);
    describe(dl,row);card.append(title,date,dl);return card;
  }));
}
async function load(target){
  if(!token||loading)return;
  const active=token;
  error=null;loading=true;paint();
  try{
    const all=await list(active,target*size,size+1);
    if(token!==active)return;
    next=all.length>size;records=all.slice(0,size);page=target;
  }catch(e){
    if(token!==active)return;
    records=[];next=false;error=e.message==='denied'?'denied':'loadFailed';
    if(error==='denied')token=null;
  }finally{loading=false;paint();}
}
$('credentials').onsubmit=async e=>{
  e.preventDefault();$('signIn').disabled=true;error=null;paint();
  try{
    token=await signIn(Object.fromEntries(new FormData(e.currentTarget)));
    $('credentials').reset();await load(0);
  }catch(e){error=e.message==='unavailable'?'unavailable':'denied';}
  finally{$('signIn').disabled=false;paint();}
};
$('signOut').onclick=async()=>{
  const active=token;token=null;records=[];next=false;page=0;error=null;
  $('signIn').disabled=true;paint();
  try{await signOut(active);}catch{}finally{$('signIn').disabled=false;}
};
$('refresh').onclick=()=>load(page);
$('previous').onclick=()=>load(page-1);
$('next').onclick=()=>load(page+1);
localize(paint);animateSky();

