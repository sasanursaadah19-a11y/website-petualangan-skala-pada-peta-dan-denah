'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path');
const {createServer}=require('../server/server'),{FULL,mk,blank,R}=require('./fixtures');
let mode='ok',resp=null,seen=[];
const gem=http.createServer((rq,rs)=>{let b='';rq.on('data',c=>b+=c);rq.on('end',()=>{seen.push({h:rq.headers,u:rq.url,b:JSON.parse(b||'{}')});
  if(mode=='500'){rs.writeHead(500);return rs.end('err')}if(mode=='hang')return;
  rs.setHeader('Content-Type','application/json');rs.end(JSON.stringify({candidates:[{content:{parts:[{text:mode=='badjson'?'bukan json':JSON.stringify(resp)}]}}]}))})});
const listen=s=>new Promise(r=>s.listen(0,'127.0.0.1',()=>r('http://127.0.0.1:'+s.address().port)));
let G_,ON,OFF,srvs=[];
test.before(async()=>{const gb=await listen(gem);const on=createServer({GEMINI_API_KEY:'kunci-uji',GEMINI_API_BASE:gb,GEMINI_TIMEOUT_MS:'300'}),off=createServer({});srvs=[on,off];ON=await listen(on);OFF=await listen(off)});
test.after(()=>{gem.closeAllConnections();[gem,...srvs].forEach(s=>s.close())});
const post=(b,p,body)=>fetch(b+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(async r=>({s:r.status,j:await r.json()}));
const ANS=()=>FULL.map((a,i)=>mk(i,a));
const part=()=>{const a=ANS();a[2]=mk(2,{dik:'7,2 cm; 1:50.000',wk:'jarak = 7,2 dikali lima puluh ribu'});return a};   // Q3 tidak lengkap
const resp3=(ev,conf='high')=>({readable:true,confidence:conf,summary:'Kerja bagus, lengkapi konversi satuan.',stages:[{n:1,earned:1,evidence:'7,2',note:''},{n:2,earned:2,evidence:ev,note:'Rumus sudah tepat.'},{n:3,earned:0,evidence:'',note:'Hitung hasil kali.'},{n:4,earned:0,evidence:'',note:'Ubah cm ke km.'}]});
test('keamanan: API soal tidak membocorkan rubrik/kunci; frontend bebas rahasia',async()=>{
  const t=JSON.stringify(await (await fetch(OFF+'/api/test/pre')).json());assert.ok(!/"st"|"key"|Tahap|140\.?000|360\.?000|Mengidentifikasi/.test(t));
  const h=await (await fetch(OFF+'/')).text();assert.ok(!/Mengidentifikasi informasi|GEMINI_API_KEY|AIza|kunci-uji/.test(h));
  const src=fs.readdirSync(path.join(__dirname,'..'),{recursive:true}).filter(f=>/\.(js|html|md|json|example)$/.test(f)&&!/node_modules|tests/.test(f)).map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('');assert.ok(!/AIza[0-9A-Za-z_-]{20,}/.test(src))});
test('pretest = 4 soal indikator berurutan; posttest 4 soal',async()=>{for(const m of['pre','post']){const d=await (await fetch(OFF+'/api/test/'+m)).json();assert.deepEqual(d.questions.map(q=>q.i),[0,1,2,3])}});
test('tanpa API key: nilai rubrik, ai=off; jawaban benar=24, kosong=0',async()=>{
  const a=await post(OFF,'/api/test/pre/grade',{answers:ANS()});assert.equal(a.j.tot,24);assert.equal(a.j.ai,'off');
  const e=await post(OFF,'/api/test/pre/grade',{answers:[{},{},{},{}]});assert.equal(e.j.tot,0)});
test('Gemini berhasil: jawaban dikirim ke Gemini (key di header server), kredit dengan bukti valid ditambahkan',async()=>{
  mode='ok';resp=resp3('dikali lima puluh ribu');seen=[];const r=await post(ON,'/api/test/pre/grade',{answers:part()});
  assert.equal(r.j.ai,'ok');assert.deepEqual(r.j.pts[2],[1,2,0,0]);assert.equal(r.j.rv[2],false);assert.equal(r.j.tot,6+6+3+6);assert.match(r.j.sm[2],/Kerja bagus/);
  assert.equal(seen.length,1);assert.equal(seen[0].h['x-goog-api-key'],'kunci-uji');assert.match(seen[0].u,/generateContent/);
  const sent=seen[0].b.contents[0].parts[0].text;assert.ok(sent.includes('lima puluh ribu')&&sent.includes('"maks":2'));assert.equal(seen[0].b.generationConfig.responseMimeType,'application/json')});
test('Gemini mengarang bukti => ditolak, skor rubrik, perlu diperiksa',async()=>{mode='ok';resp=resp3('kutipan yang tidak ada');const r=await post(ON,'/api/test/pre/grade',{answers:part()});assert.deepEqual(r.j.pts[2],[1,0,0,0]);assert.equal(r.j.rv[2],true)});
test('Gemini tidak yakin (low) => perlu diperiksa',async()=>{mode='ok';resp=resp3('dikali lima puluh ribu','low');const r=await post(ON,'/api/test/pre/grade',{answers:part()});assert.deepEqual(r.j.pts[2],[1,0,0,0]);assert.equal(r.j.rv[2],true)});
for(const m of['500','badjson','hang'])test(`Gemini gagal (${m}) => ai=error, skor rubrik tetap, perlu diperiksa`,async()=>{mode=m;const r=await post(ON,'/api/test/pre/grade',{answers:part()});assert.equal(r.j.ai,'error');assert.deepEqual(r.j.pts[2],[1,0,0,0]);assert.equal(r.j.rv[2],true);assert.equal(r.j.tot,6+6+1+6)});
test('Gemini tidak dipanggil untuk jawaban penuh atau kosong',async()=>{mode='ok';seen=[];await post(ON,'/api/test/pre/grade',{answers:ANS()});await post(ON,'/api/test/pre/grade',{answers:[{},{},{},{}]});assert.equal(seen.length,0)});
test('Tutor AI: endpoint chat menerima pesan dan meneruskan ke Gemini melalui backend',async()=>{
  mode='ok';resp={readable:true,confidence:'high',summary:'Tutor siap membimbing.',stages:[]};seen=[];
  const r=await post(ON,'/api/chat',{messages:[{role:'user',content:'Apa arti skala 1:100?'}]});
  assert.equal(r.s,200);assert.match(r.j.reply,/Tutor siap membimbing/);
  assert.equal(seen.length,1);assert.equal(seen[0].h['x-goog-api-key'],'kunci-uji');
  assert.match(seen[0].u,/generateContent/);
  assert.match(seen[0].b.systemInstruction.parts[0].text,/Tutor AI matematika untuk siswa SMP/);
  assert.match(seen[0].b.contents[0].parts[0].text,/Apa arti skala 1:100/);
});
test('Tutor AI: kegagalan Gemini menghasilkan 502 yang aman dan mudah dipahami',async()=>{
  mode='500';
  const r=await post(ON,'/api/chat',{messages:[{role:'user',content:'Bantu aku memahami skala.'}]});
  assert.equal(r.s,502);
  assert.match(r.j.error,/gagal menghubungi Gemini/);
});
test('Tutor AI: validasi pesan dan status tanpa API key',async()=>{
  assert.equal((await post(OFF,'/api/chat',{messages:[{role:'user',content:'Halo'}]})).s,503);
  assert.equal((await post(ON,'/api/chat',{messages:[]})).s,400);
  assert.equal((await post(ON,'/api/chat',{messages:[{role:'assistant',content:'Hai'}]})).s,400);
  assert.equal((await post(ON,'/api/chat',{messages:[{role:'user',content:'   '}]})).s,400);
});
test('validasi input: jawaban != 4 => 400; mode salah => 404',async()=>{assert.equal((await post(OFF,'/api/test/pre/grade',{answers:[]})).s,400);assert.equal((await fetch(OFF+'/api/test/xyz')).status,404)});
test('latihan: soal acak dari server dan dinilai server (parameter tak valid ditolak)',async()=>{
  const d=await (await fetch(OFF+'/api/practice/EM')).json(),C=d.params.JP*d.params.S;
  const r=await post(OFF,'/api/practice/EM/grade',{params:d.params,answers:{dik:`${d.params.JP} ${d.params.S}`,rm:'0',sub:`${d.params.JP} × ${d.params.S}`,hit:String(C),kon:String(C/R.UF[d.params.u]),kon_u:d.params.u}});
  assert.equal(R.sum(r.j.pts),6);assert.equal((await post(OFF,'/api/practice/EM/grade',{params:{...d.params,u:'<img>'},answers:{}})).s,400)});
