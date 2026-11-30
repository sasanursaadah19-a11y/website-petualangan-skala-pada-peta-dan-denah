'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{qs,FULL,mk,R}=require('./fixtures');
const g=(i,a)=>R.grade(qs[i],a),T=(n,f)=>test(n,f);
T('rubrik: bobot tahap & maks 6 per soal, 24 total',()=>{assert.deepEqual(qs.map(q=>q.st.map(s=>s[1])),[[1,2,1,1,1],[1,1,1,1,1,1],[1,2,2,1],[1,1,1,1,1,1]]);assert.equal(R.sum(qs.map(q=>R.sum(q.st.map(s=>s[1])))),24)});
T('rubrik: posttest paralel punya struktur & bobot sama dengan pretest',()=>{const p=R.FORM.post.map(([k,x])=>R.G[k](x));assert.deepEqual(p.map(q=>q.st.map(s=>s[1])),qs.map(q=>q.st.map(s=>s[1])));assert.deepEqual(p.map(q=>q.i),[0,1,2,3])});
T('1. jawaban benar semua => 24',()=>{const p=FULL.map((a,i)=>g(i,mk(i,a)));assert.deepEqual(p.map(R.sum),[6,6,6,6]);assert.equal(R.tally(p).tot,24)});
T('2. salah hitung satu tahap => skor parsial, tahap lain tetap',()=>{
  assert.deepEqual(g(0,mk(0,{...FULL[0],a:'1,5'})),[1,0,1,1,1]);
  assert.deepEqual(g(1,mk(1,{...FULL[1],hp:'50'})),[1,1,1,0,1,1]);
  assert.deepEqual(g(3,mk(3,{...FULL[3],hm:'300'})).slice(0,4),[1,1,0,1])});
T('3. rumus benar, konversi satuan salah',()=>{
  assert.deepEqual(g(2,mk(2,{...FULL[2],kon:'360',kon_u:'km'})),[1,2,2,0]);
  assert.deepEqual(g(3,mk(3,{...FULL[3],hm:'300000',hk:'300'})).slice(0,4),[1,1,0,0])});
T('4. metode alternatif benar (langkah tertulis, kolom tahap kosong) diakui',()=>{
  assert.deepEqual(g(0,mk(0,{dik:'skala 1 : 25.000, A 5,6 cm, B 4,8 cm',cmp:'1',why:'Rute B karena jarak sebenarnya lebih pendek',wk:'A: 5,6 x 25.000 = 140.000 cm; B: 4,8 x 25.000 = 120.000 cm'})),[1,2,1,0,1]);
  assert.deepEqual(g(2,mk(2,{dik:'7,2 cm dan 1:50.000',rm:'0',sub:'7,2 x 50.000',wk:'7,2 × 50.000 = 360.000 cm. Dibagi 100.000 = 3,6 km'})),[1,2,2,1])});
T('4b. langkah tertulis tidak menimpa kolom yang sudah terisi salah',()=>assert.deepEqual(g(2,mk(2,{dik:'7,2 cm dan 1:50.000',rm:'0',sub:'7,2 x 50.000',hit:'36.000',wk:'360.000 cm = 3,6 km'})),[1,2,1,1]));
T('5. jawaban tidak lengkap => hanya tahap yang ditunjukkan',()=>assert.deepEqual(g(0,mk(0,{dik:'25.000; 5,6; 4,8'})),[1,0,0,0,0]));
T('6. jawaban kosong => 0 dan tidak perlu AI',()=>{const p=qs.map((q,i)=>g(i,mk(i,{})));assert.equal(R.tally(p).tot,0);assert.ok(qs.every((q,i)=>R.emp(mk(i,{}))))});
T('7. validasi AI: bukti valid menambah; bukti palsu/skor>bobot/low/duplikat ditolak',()=>{
  const q=qs[2],a=mk(2,{dik:'7,2 cm; 1:50.000',wk:'jarak = 7,2 dikali lima puluh ribu'}),p0=g(2,a),S=(n,e,ev)=>({n,earned:e,evidence:ev}),A=(st,c='high')=>({stages:st,confidence:c,readable:true});
  assert.deepEqual(R.vet(A([S(1,1,'7,2'),S(2,2,'dikali lima puluh ribu'),S(3,0,''),S(4,0,'')]),q,a,p0).pts,[1,2,0,0]);
  const bad=R.vet(A([S(1,1,'7,2'),S(2,2,'kalimat karangan'),S(3,0,''),S(4,0,'')]),q,a,p0);assert.deepEqual([bad.pts,bad.rv],[p0,true]);
  assert.equal(R.vet(A([S(1,9,'7,2'),S(2,0,''),S(3,0,''),S(4,0,'')]),q,a,p0).rv,true);
  assert.equal(R.vet(A([S(1,1,'7,2'),S(2,2,'7,2'),S(3,0,''),S(4,0,'')],'low'),q,a,p0).rv,true);
  assert.equal(R.vet(A([S(1,1,'7,2'),S(1,1,'7,2'),S(3,0,''),S(4,0,'')]),q,a,p0).rv,true)});
T('8. fuzz 3000 jawaban acak: skor tak pernah melewati 6/24',()=>{const V=()=>['','0','5','500','1,4','360.000','3000','abc',String(Math.random()*1e6)][Math.floor(Math.random()*9)];
  for(let k=0;k<3000;k++){const p=qs.map((q,i)=>g(i,Object.fromEntries([...q.f.flatMap(f=>f.t=='num'?[[f.k,V()],[f.k+'_u',['cm','m','km'][k%3]]]:f.t=='sel'?[[f.k,String(k%4)]]:[[f.k,V()+' skala ÷ 100 satuan keliru']]),['wk',V()]])));const t=R.tally(p);assert.ok(t.tot<=24&&t.sc.every(x=>x<=6)&&p.every((r,i)=>r.every((x,j)=>x>=0&&x<=qs[i].st[j][1])))}});
T('9. angka ambigu 2.225 (titik desimal) diterima jika sama dengan nilai benar; tidak menaikkan jawaban salah',()=>{
  const q=R.G.EM({from:'rumah',to:'pasar',JP:8.9,S:25000,u:'km'}),b={dik:'8,9 dan 25.000',rm:'0',sub:'8,9 × 25.000',hit:'222500'};
  assert.equal(R.sum(R.grade(q,{...b,kon:'2.225',kon_u:'km'})),6);assert.equal(R.sum(R.grade(q,{...b,kon:'2,225',kon_u:'km'})),6);assert.equal(R.sum(R.grade(q,{...b,kon:'22,25',kon_u:'km'})),5)});
