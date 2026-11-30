'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
function loadEnv(f){try{for(const l of fs.readFileSync(f,'utf8').split(/\r?\n/)){const m=l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);if(m&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,'')}}catch{}}
loadEnv(path.join(__dirname,'..','.env'));
const {G,FORM,RND,UNM}=require('./rubric'),{evaluate,pub,det,clean}=require('./grader'),{makeAsk}=require('./gemini'),R=require('./rubric');
const { makeTutor } = require('./tutor');
const INDEX=path.join(__dirname,'..','public','index.html');
function createServer(env=process.env){
  const ask = makeAsk(env);
const tutor = makeTutor(env);
const hits = new Map();
const limit = +env.RATE_LIMIT_PER_MIN || 60;
  const send=(res,c,o,t='application/json; charset=utf-8')=>{res.writeHead(c,{'Content-Type':t,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(typeof o=='string'?o:JSON.stringify(o))};
  const body=req=>new Promise((ok,no)=>{let b='';req.on('data',c=>{b+=c;if(b.length>1e5){no(new Error('Permintaan terlalu besar'));req.destroy()}});req.on('end',()=>{try{ok(JSON.parse(b||'{}'))}catch{no(new Error('JSON tidak valid'))}})});
  const limited=ip=>{const n=Date.now(),a=(hits.get(ip)||[]).filter(t=>n-t<6e4);a.push(n);hits.set(ip,a);return a.length>limit};
  function practiceParams(t,p){const s=RND[t](),o={};p=p&&typeof p=='object'?p:{};                  // params dari klien divalidasi per-tipe
    for(const k of Object.keys(s)){const v=p[k];if(typeof s[k]=='number'){if(!Number.isFinite(+v)||+v<0||+v>1e9)throw new Error('Parameter tidak valid');o[k]=+v}else o[k]=String(v==null?s[k]:v).replace(/[<>&"'`]/g,'').slice(0,40)}
    if('u' in o&&!(o.u in UNM))throw new Error('Parameter tidak valid');return o}
  return http.createServer(async(req,res)=>{try{
    const u=new URL(req.url,'http://x'),p=u.pathname;
    if(req.method=='GET'&&(p=='/'||p=='/index.html'))return send(res,200,fs.readFileSync(INDEX,'utf8'),'text/html; charset=utf-8');
    if(req.method=='GET'&&p=='/api/health')return send(res,200,{ok:true,gemini:!!ask,tutor:!!tutor});
    let m;
    if(req.method=='GET'&&(m=p.match(/^\/api\/test\/(pre|post)$/)))return send(res,200,{questions:FORM[m[1]].map(([g,x])=>pub(G[g](x)))});
    if(req.method=='GET'&&(m=p.match(/^\/api\/practice\/(MR|FM|EM|IE)$/))){const x=RND[m[1]](),q=G[m[1]](x);return send(res,200,{params:x,...pub(q)})}
    if(req.method=='POST'){
      if(limited(req.socket.remoteAddress))return send(res,429,{error:'Terlalu banyak permintaan, coba lagi sebentar.'});

      // Tutor AI: endpoint percakapan. API key tetap berada di backend.
      if(p==='/api/chat'){
        if(!tutor)return send(res,503,{error:'Tutor AI belum tersedia. Periksa konfigurasi GEMINI_API_KEY di server.'});
        const b=await body(req);
        if(!Array.isArray(b.messages)||b.messages.length===0)return send(res,400,{error:'Pesan belum diisi.'});
        if(b.messages.length>20)return send(res,400,{error:'Riwayat percakapan terlalu panjang. Mulai percakapan baru.'});
        const messages=b.messages.map(item=>({
          role:item&&item.role,
          content:typeof (item&&item.content)==='string'?item.content.trim():''
        }));
        const valid=messages.every(item=>
          ['user','assistant'].includes(item.role)&&
          item.content.length>0&&item.content.length<=2000
        );
        if(!valid||messages[messages.length-1].role!=='user'){
          return send(res,400,{error:'Format pesan tidak valid.'});
        }
        try{
          const reply=await tutor(messages);
          if(!reply)return send(res,502,{error:'Tutor AI mengirim jawaban kosong. Coba lagi.'});
          return send(res,200,{reply});
        }catch(error){
          console.error('[Tutor AI]',error.message);
          return send(res,502,{error:'Tutor AI gagal menghubungi Gemini. Periksa koneksi dan konfigurasi Gemini, lalu coba lagi.'});
        }
      }

      if(m=p.match(/^\/api\/test\/(pre|post)\/grade$/)){const b=await body(req);if(!Array.isArray(b.answers)||b.answers.length!=4)return send(res,400,{error:'Harus ada 4 jawaban.'});
        const qs=FORM[m[1]].map(([g,x])=>G[g](x));return send(res,200,await evaluate(qs,b.answers,ask))}
      if(m=p.match(/^\/api\/practice\/(MR|FM|EM|IE)\/grade$/)){const b=await body(req);let q;try{q=G[m[1]](practiceParams(m[1],b.params))}catch(e){return send(res,400,{error:e.message})}
        const pts=R.grade(q,clean(q,b.answers));return send(res,200,{pts,det:det(q),key:q.key})}
    }
    send(res,404,{error:'Tidak ditemukan'});
  }catch(e){send(res,e.message&&/besar|JSON/.test(e.message)?400:500,{error:e.message&&/besar|JSON/.test(e.message)?e.message:'Kesalahan server'})}});
}
if(require.main===module){const port=+process.env.PORT||3000;createServer().listen(port,()=>{console.log(`Server: http://localhost:${port}  |  Gemini: ${makeAsk(process.env)?'AKTIF':'nonaktif (isi GEMINI_API_KEY di .env)'}`)})}
module.exports={createServer};
