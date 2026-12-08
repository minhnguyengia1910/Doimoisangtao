let session = sessionStorage.getItem('shopee-demo-session');
if (!session) {session=crypto.randomUUID();sessionStorage.setItem('shopee-demo-session',session);}
export async function api(path, options={}) {
  const res=await fetch('/api'+path,{...options,headers:{'Content-Type':'application/json','X-Demo-Session':session,...options.headers}});
  const data=await res.json();if(!res.ok)throw new Error(data.error||'Không kết nối được backend.');return data;
}
export const post=(path,data)=>api(path,{method:'POST',body:JSON.stringify(data)});
