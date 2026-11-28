import {$,t,lang,localize,describe,animateSky} from './common.js';
import {signIn,signOut,list,remove} from './api.js';
let token=null,page=0,records=[],next=false,error=null,notice=null,loading=false,exporting=false;
const size=24;
function csvCell(value){
  const text=String(value??'').replace(/\r?\n/g,' ');
  return '"'+text.replace(/"/g,'""')+'"';
}
function paint(){
  $('login').hidden=Boolean(token);$('dashboard').hidden=!token;
  const msgKey=error||notice;
  $('adminMessage').hidden=!msgKey;
  $('adminMessage').className=error?'message':'message ok';
  if(msgKey)$('adminMessage').textContent=t(msgKey);
  $('page').textContent=t('page')+' '+(page+1);
  $('previous').disabled=page===0||loading;$('next').disabled=!next||loading;$('refresh').disabled=loading;
  $('export').disabled=loading||exporting||!token;
  $('export').textContent=t(exporting?'exporting':'exportCsv');
  $('empty').hidden=loading||records.length>0||Boolean(error);
  $('records').replaceChildren(...records.map(row=>{
    const card=document.createElement('details'), title=document.createElement('summary'), date=document.createElement('p'), dl=document.createElement('dl');
    const actions=document.createElement('div'), del=document.createElement('button');
    card.className='record';title.textContent=row.full_name;title.dir='auto';
    date.textContent=new Date(row.created_at).toLocaleString(lang);
    describe(dl,row);
    actions.className='record-actions';
    del.type='button';del.className='danger';del.textContent=t('remove');
    del.disabled=row.id===undefined||row.id===null||String(row.id).trim()==='';
    del.onclick=async()=>{
      if(!token||loading||del.disabled)return;
      if(!confirm(t('confirmDelete')+'\n'+(row.full_name||'')))return;
      del.disabled=true;del.textContent=t('deleting');error=null;notice=null;
      try{
        await remove(token,row.id);
        const target=records.length===1&&page>0?page-1:page;
        await load(target);
        if(!error)notice='deleteSuccess';
        paint();
      }catch(e){
        error=e.message==='denied'?'denied':'deleteFailed';
        del.disabled=false;del.textContent=t('remove');
        paint();
      }
    };
    actions.append(del);
    card.append(title,date,dl,actions);return card;
  }));
}
async function load(target){
  if(!token||loading)return;
  const active=token;
  error=null;notice=null;loading=true;paint();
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
  const active=token;token=null;records=[];next=false;page=0;error=null;notice=null;
  $('signIn').disabled=true;paint();
  try{await signOut(active);}catch{}finally{$('signIn').disabled=false;}
};
$('refresh').onclick=()=>load(page);
$('previous').onclick=()=>load(page-1);
$('next').onclick=()=>load(page+1);
$('export').onclick=async()=>{
  if(!token||loading||exporting)return;
  const active=token;
  error=null;notice=null;exporting=true;paint();
  try{
    const all=[];
    for(let offset=0;;offset+=500){
      const batch=await list(active,offset,500);
      if(token!==active)return;
      all.push(...batch);
      if(batch.length<500)break;
    }
    const headers=['Name','Phone','ID','Faculty','Attended Event','Event Details','Motivation','Contribution','Submitted At'];
    const lines=[headers.map(csvCell).join(',')];
    for(const row of all){
      const attended=row.event==='yes'?'Yes':row.event==='no'?'No':(row.event||'');
      const submitted=row.created_at?new Date(row.created_at).toLocaleString('en-US'):'';
      lines.push([
        row.full_name,
        row.phone,
        row.student_id,
        row.faculty,
        attended,
        row.event_details,
        row.motivation,
        row.contribution,
        submitted
      ].map(csvCell).join(','));
    }
    const blob=new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;
    link.download='ieee-iu-applications-'+new Date().toISOString().slice(0,10)+'.csv';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    notice='exportSuccess';
  }catch(e){
    if(token!==active)return;
    error=e.message==='denied'?'denied':'exportFailed';
    if(error==='denied')token=null;
  }finally{exporting=false;paint();}
};
localize(paint);animateSky();

