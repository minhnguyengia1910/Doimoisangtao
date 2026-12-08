import http from 'node:http';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve, dirname, extname, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {product, reviews, policy, getQuote} from './data.mjs';
const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'};
const json = (res, code, body) => {res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body));};
async function body(req) {let text = '';for await (const part of req) {text += part; if (Buffer.byteLength(text) > 16000) {const e = new Error('Nội dung yêu cầu quá lớn.'); e.status = 413; throw e;}}try {return JSON.parse(text || '{}');} catch {throw new Error('JSON không hợp lệ.');}}
export function createApp() {
  // Mỗi trình duyệt có một phiên demo riêng; dữ liệu được xóa khi dừng server.
  const sessions = new Map();
  const session = req => {
    const id = req.headers['x-demo-session'];
    if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{8,80}$/.test(id)) throw new Error('Thiếu mã phiên demo hợp lệ.');
    const now = Date.now();
    for (const [key, value] of sessions) if (now - value.updated > 7200000) sessions.delete(key);
    if (!sessions.has(id)) {if (sessions.size >= 1000) {const e = new Error('Đã đạt giới hạn phiên demo.');e.status=503;throw e;}sessions.set(id,{quantity:0,orders:[],returns:[],updated:now});}
    const state=sessions.get(id);state.updated=now;return state;
  };
  return http.createServer(async (req,res) => {
    try {
      const url = new URL(req.url, 'http://localhost');const path = url.pathname;const method = req.method;
      if (path.startsWith('/api/')) {
        if (method === 'GET' && path === '/api/health') return json(res,200,{ok:true,demo:true});
        if (method === 'GET' && path === '/api/product') return json(res,200,product);
        if (method === 'GET' && path === '/api/policy') return json(res,200,policy);
        if (method === 'GET' && path === '/api/reviews') {
          const filter=url.searchParams.get('filter')||'all';
          if (!['all','photo','match','video'].includes(filter)) throw new Error('Bộ lọc không hợp lệ.');
          return json(res,200,{items:reviews.filter(r=>filter==='all'||(filter==='photo'&&r.hasPhoto)||(filter==='match'&&r.matchesDescription)||(filter==='video'&&r.hasVideo)),demo:true});
        }
        if (method === 'POST' && path === '/api/quote') return json(res,200,getQuote(await body(req)));
        if (path === '/api/cart' && method === 'GET') return json(res,200,{quantity:session(req).quantity,demo:true});
        if (path === '/api/cart' && method === 'POST') {const data=await body(req);const state=session(req);const quantity=data.quantity;if (!Number.isInteger(quantity)||quantity<0||quantity>99) throw new Error('Số lượng giỏ hàng phải từ 0 đến 99.');state.quantity=quantity;return json(res,200,{quantity,demo:true});}
        if (path === '/api/orders' && method === 'POST') {const data=await body(req);const quote=getQuote(data);const state=session(req);const order={id:randomUUID(),status:'simulated',quote,createdAt:new Date().toISOString(),demo:true};state.orders.push(order);return json(res,201,order);}
        if (path === '/api/returns' && method === 'POST') {const data=await body(req);if (!['Hàng không đúng mô tả','Sản phẩm bị lỗi'].includes(data.reason)) throw new Error('Lý do hoàn trả không hợp lệ.');if (data.demoAttachment!==true) throw new Error('Hãy thêm ảnh minh họa trước khi gửi.');const state=session(req);const record={id:randomUUID(),reason:data.reason,status:'pending-demo',createdAt:new Date().toISOString(),demo:true};state.returns.push(record);return json(res,201,record);}
        if (path === '/api/session' && method === 'DELETE') {const state=session(req);state.quantity=0;state.orders=[];state.returns=[];return json(res,200,{ok:true,demo:true});}
        return json(res,404,{error:'Không tìm thấy API.'});
      }
      if (method !== 'GET' && method !== 'HEAD') return json(res,405,{error:'Phương thức không được hỗ trợ.'});
      const relative=decodeURIComponent(path);const file=resolve(dist,'.'+(relative==='/'?'/index.html':relative));
      if (!file.startsWith(dist+sep)) return json(res,403,{error:'Đường dẫn không hợp lệ.'});
      let data;try {data=await readFile(file);}catch {return json(res,404,{error:'Chưa có giao diện build. Chạy npm run build hoặc dùng npm run dev.'});}
      res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(method==='HEAD'?undefined:data);
    } catch(e) {json(res,e.status||400,{error:e.message||'Yêu cầu không hợp lệ.'});}
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port=Number(process.env.PORT||3001);const server=createApp();
  server.on('error',e=>{console.error('Không khởi động được backend:',e.message);process.exitCode=1;});
  server.listen(port,'127.0.0.1',()=>console.log(`Backend + bản build: http://127.0.0.1:${port}`));
}
