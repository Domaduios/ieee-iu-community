import {SUPABASE_URL,SUPABASE_KEY} from './config.js';
const remote = Boolean(SUPABASE_URL && SUPABASE_KEY);
const preview = !remote && ['localhost','127.0.0.1'].includes(location.hostname);
async function call(path,{body,token,method=body===undefined?'GET':'POST',headers={}}={}){
  if(!remote&&!preview) throw new Error('unavailable');
  if(remote && !SUPABASE_KEY.startsWith('sb_publishable_')) throw new Error('unavailable');
  const response=await fetch((remote?SUPABASE_URL.replace(/\/$/,''):'')+path,{
    method,cache:'no-store',signal:AbortSignal.timeout(15000),
    headers:{...(remote?{apikey:SUPABASE_KEY}:{}),...(token?{Authorization:'Bearer '+token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers},
    body:body===undefined?undefined:JSON.stringify(body)
  });
  if(!response.ok){
    const data=await response.json().catch(()=>({}));
    throw new Error(data.code==='23505'||response.status===409?'duplicate':
      response.status===401||response.status===403?'denied':
      response.status===400?'invalid':'failed');
  }
  if([201,204].includes(response.status)) return;
  return response.json();
}
export const save = body => call(remote?'/rest/v1/community_applications':'/api/applications',{body,headers:{Prefer:'return=minimal'}});
export async function signIn(body){
  const auth=await call(remote?'/auth/v1/token?grant_type=password':'/api/login',{body});
  if(remote){
    try{
      if(!await call('/rest/v1/rpc/is_community_admin',{body:{},token:auth.access_token})) throw new Error('denied');
    }catch(e){await signOut(auth.access_token).catch(()=>{});throw e;}
  }
  return auth.access_token;
}
export const signOut = token => call(remote?'/auth/v1/logout?scope=local':'/api/logout',{method:'POST',token});
export const list = (token,offset,limit) => call(remote?
  '/rest/v1/community_applications?select=*&order=created_at.desc,id.desc&limit='+limit+'&offset='+offset:
  '/api/applications?offset='+offset+'&limit='+limit,{token});
export const remove = (token,id) => {
  if(id===undefined||id===null||String(id).trim()==='') return Promise.reject(new Error('invalid'));
  return call(remote?
    '/rest/v1/community_applications?id=eq.'+encodeURIComponent(id):
    '/api/applications/'+encodeURIComponent(id),{method:'DELETE',token,headers:{Prefer:'return=minimal'}});
};

