'use strict';
/* RUBRIK, KISI-KISI, KUNCI JAWABAN & MESIN SKOR — hanya berjalan di server.
   Bobot tahap (dokumen Word): S1 1-2-1-1-1 | S2 1x6 | S3 1-2-2-1 | S4 1x6; maks 6 per soal, 24 total.
   FORM.pre = 4 soal dokumen; FORM.post = bentuk paralel (lihat docs/PRETEST_POSTTEST.md). */
const fmt=n=>Number(n).toLocaleString('id-ID',{maximumFractionDigits:6});
const R_=a=>a[Math.floor(Math.random()*a.length)];

const UF={km:1e5,hm:1e4,dam:1e3,m:100,dm:10,cm:1,mm:.1},UN=['km','hm','dam','m','dm','cm','mm'],IND=['Mathematical Reasoning','Formulating Situations Mathematically','Employing Mathematical Concepts, Facts, and Procedures','Interpreting, Applying, and Evaluating Mathematical Outcomes'];
const num=s=>{s=String(s==null?'':s).trim();const m=s.match(/\d[\d.,]*/);if(!m)return NaN;s=m[0].replace(/[.,]+$/,'');s=/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)?s.replace(/\./g,'').replace(',','.'):s.replace(',','.');const v=parseFloat(s);if(/^\d{1,3}\.\d{3}$/.test(m[0])){const r=new Number(v);r.alt=parseFloat(m[0]);return r}return v};  /* "2.225" ambigu (2225 atau 2,225): simpan kedua tafsiran */
const eq1=(x,y)=>isFinite(x)&&Math.abs(x-y)<=Math.abs(y)*1e-6+1e-9,eq=(x,y)=>eq1(x,y)||(x!=null&&x.alt!=null&&eq1(x.alt,y));
const slip=(x,y)=>{if(!(x>0))return false;const r=Math.log10(x/y);return Math.abs(r-Math.round(r))<1e-6};
const nums=t=>(String(t||'').match(/\d[\d.,]*/g)||[]).map(num);
const has=(t,v)=>(Array.isArray(v)?v:[v]).some(w=>nums(t).some(x=>eq(x,w)));
const hasAll=(t,vs)=>vs.every(v=>has(t,v));
const cmv=(a,k)=>{const v=num(a[k]),f=UF[a[k+'_u']]||1,r=new Number(v*f);if(v&&v.alt!=null)r.alt=v.alt*f;return r};
const val=(a,k,t,p)=>{const x=cmv(a,k);return eq(x,t)?p:(p>1&&slip(x,t)?1:0)};
const sel=(a,k)=>(a[k]===''||a[k]==null)?-1:+a[k];
const TX=(k,l,ph)=>({k,t:'txt',l,ph}),NM=(k,l,u)=>({k,t:'num',l,u}),SL=(k,l,o)=>({k,t:'sel',l,o});
const G={};
const UNM={cm:'sentimeter',m:'meter',km:'kilometer'},CAP=s=>s[0].toUpperCase()+s.slice(1);
G.MR=p=>{const A=p.a*p.S,B=p.b*p.S,n=A<B?0:1,N=[p.na,p.nb];return{i:0,alt:[null,{f:['a'],all:[[A,A/100,A/1e5]]},{f:['b'],all:[[B,B/100,B/1e5]]}],
ctx:`<b>🧭 Memilih Rute Perjalanan</b><br><b>${p.who}</b> akan berjalan kaki dari ${p.from} menuju ${p.to}. Pada peta berskala <b>1 : ${fmt(p.S)}</b>, terdapat dua alternatif rute. ${p.na} memiliki panjang <b>${fmt(p.a)} cm</b>, sedangkan ${p.nb} memiliki panjang <b>${fmt(p.b)} cm</b>.<br>${p.who} ingin memilih rute dengan jarak sebenarnya paling pendek agar tidak terlalu lama berjalan. Rute manakah yang sebaiknya dipilih ${p.who}? Bandingkan kedua jarak sebenarnya dan berikan alasan matematis.`,
f:[TX('dik','Diketahui','skala dan panjang kedua rute pada peta'),NM('a','Jarak sebenarnya '+p.na,['cm','m','km']),NM('b','Jarak sebenarnya '+p.nb,['cm','m','km']),SL('cmp','Hasil perbandingan jarak sebenarnya',[p.na+' lebih dekat',p.nb+' lebih dekat','Keduanya sama jauh']),TX('why','Rute pilihan dan alasan matematis','Sebaiknya memilih Rute ... karena ...')],
st:[['Mengidentifikasi informasi: skala, panjang rute pertama, dan panjang rute kedua',1,a=>hasAll(a.dik,[p.S,p.a,p.b])?1:0,'Tulis skala (1 : '+fmt(p.S)+') serta panjang kedua rute pada peta sebagai "diketahui".'],
['Menghitung jarak sebenarnya rute pertama (jarak pada peta × penyebut skala)',2,a=>val(a,'a',A,2),'Jarak sebenarnya = jarak pada peta × penyebut skala. Hasil awalnya dalam cm, jadi pastikan satuan yang kamu pilih cocok dengan angkamu.'],
['Menghitung jarak sebenarnya rute kedua',1,a=>val(a,'b',B,1)||(!eq(cmv(a,'a'),A)&&slip(cmv(a,'a'),A)&&eq(cmv(a,'b')/B,cmv(a,'a')/A)?1:0),'Gunakan langkah yang sama seperti rute pertama.'],
['Membandingkan jarak sebenarnya kedua rute',1,a=>{const x=cmv(a,'a'),y=cmv(a,'b'),c=sel(a,'cmp');return isFinite(x)&&isFinite(y)&&c>=0&&c==(x<y?0:x>y?1:2)?1:0},'Bandingkan kedua jarak sebenarnya dalam satuan yang sama.'],
['Menentukan rute yang dipilih berdasarkan jarak sebenarnya yang lebih pendek',1,a=>sel(a,'cmp')==n&&a.why.trim().length>=12&&/dekat|pendek|kecil|lebih|karena|sebab/i.test(a.why)?1:0,'Sebutkan rute pilihanmu dan alasan berbasis angka, mis. "karena jarak sebenarnya lebih pendek".']],
key:`${p.na}: JS = ${fmt(p.a)} × ${fmt(p.S)} = ${fmt(A)} cm = ${fmt(A/1e5)} km<br>${p.nb}: JS = ${fmt(p.b)} × ${fmt(p.S)} = ${fmt(B)} cm = ${fmt(B/1e5)} km<br>Membandingkan: ${fmt(Math.min(A,B)/1e5)} km &lt; ${fmt(Math.max(A,B)/1e5)} km.<br><b>${p.who} sebaiknya memilih ${N[n]}</b> karena jarak sebenarnya lebih pendek.`}};
G.FM=p=>{const x=p.P*100,y=p.L*100,hp=x/p.S,hl=y/p.S,ps=p.pos||'perabot';return{i:1,alt:[null,{f:['sp','sl'],all:[x,y]}],
ctx:`<b>📐 Membuat Denah ${CAP(p.what)}</b><br><b>${p.who}</b> ingin menata ulang ${p.what} berbentuk persegi panjang dengan panjang <b>${p.P} meter</b> dan lebar <b>${p.L} meter</b>. Agar mudah menentukan posisi ${ps}, ${p.who} membuat denah ${p.what} dengan skala <b>1 : ${fmt(p.S)}</b>.<br>Ubahlah informasi tersebut menjadi model matematika dan tentukan ukuran panjang serta lebar ${p.what} pada denah dalam satuan sentimeter.`,
f:[TX('dik','Diketahui','panjang, lebar, dan skala'),NM('sp','Panjang sebenarnya setelah diubah satuannya','cm'),NM('sl','Lebar sebenarnya setelah diubah satuannya','cm'),TX('mod','Model matematika','ukuran pada denah = ...'),NM('hp','Panjang pada denah','cm'),NM('hl','Lebar pada denah','cm'),TX('fin','Kesimpulan ukuran pada denah','Ukuran pada denah adalah ... cm × ... cm')],
st:[['Mengidentifikasi informasi: panjang, lebar, dan skala',1,a=>hasAll(a.dik,[[p.P,x],[p.L,y],p.S])?1:0,`Tuliskan panjang ${p.P} m, lebar ${p.L} m, dan skala 1 : ${fmt(p.S)}.`],
['Mengubah satuan meter ke sentimeter',1,a=>eq(num(a.sp),x)&&eq(num(a.sl),y)?1:0,'Ubah meter ke cm: 1 m = 100 cm.'],
['Menyusun model matematika: ukuran denah = ukuran sebenarnya ÷ penyebut skala',1,a=>has(a.mod,p.S)&&/[÷:×x*\/]|bagi|kali/i.test(a.mod)?1:0,`Gambar lebih kecil daripada aslinya, jadi tulis modelnya: ukuran pada denah = ukuran sebenarnya ÷ ${fmt(p.S)}.`],
['Menghitung panjang pada denah',1,a=>eq(num(a.hp),hp)||(isFinite(num(a.sp))&&eq(num(a.hp),num(a.sp)/p.S))?1:0,`Panjang denah = ${x} ÷ ${fmt(p.S)}.`],
['Menghitung lebar pada denah',1,a=>eq(num(a.hl),hl)||(isFinite(num(a.sl))&&eq(num(a.hl),num(a.sl)/p.S))?1:0,`Lebar denah = ${y} ÷ ${fmt(p.S)}.`],
['Menuliskan ukuran pada denah sebagai kesimpulan',1,a=>hasAll(a.fin,[hp,hl])&&/denah|cm|sentimeter|ukuran/i.test(a.fin)?1:0,'Tulis kesimpulan lengkap: ukuran pada denah adalah panjang × lebar (dalam cm).']],
key:`Diketahui: panjang ${p.P} m, lebar ${p.L} m, skala 1 : ${fmt(p.S)}.<br>Ubah satuan: ${p.P} m = ${x} cm; ${p.L} m = ${y} cm.<br>Model: ukuran pada denah = ukuran sebenarnya ÷ ${fmt(p.S)}.<br>Panjang denah = ${x} ÷ ${fmt(p.S)} = ${fmt(hp)} cm; lebar denah = ${y} ÷ ${fmt(p.S)} = ${fmt(hl)} cm.<br><b>Ukuran ${p.what} pada denah: ${fmt(hp)} cm × ${fmt(hl)} cm.</b>`}};
G.EM=p=>{const C=p.JP*p.S,un=UNM[p.u],w=p.who||'Kamu';return{i:2,alt:[null,null,{f:['hit'],all:[C]},{f:['kon'],all:[[C/UF[p.u],C/1e5]],re:new RegExp(p.u=='km'?'km|kilo':'\\bm\\b|meter','i')}],
ctx:`<b>🛒 Menghitung Jarak ke ${CAP(p.to)}</b><br><b>${w}</b> melihat sebuah peta untuk mengetahui jarak dari ${p.from} menuju ${p.to}. Pada peta tersebut, jarak antara ${p.from} dan ${p.to} adalah <b>${fmt(p.JP)} cm</b>. Peta memiliki skala <b>1 : ${fmt(p.S)}</b>.<br>${w} ingin mengetahui jarak sebenarnya agar dapat memperkirakan perjalanan menuju ${p.to}. Berapakah jarak sebenarnya dari ${p.from} ke ${p.to} dalam ${un}? Tunjukkan langkah perhitungannya.`,
f:[TX('dik','Diketahui','jarak pada peta dan skala'),SL('rm','Rumus yang sesuai',['JS = JP × P (P = penyebut skala)','JS = JP ÷ P','S = JS ÷ JP','JP = JS × P']),TX('sub','Memasukkan nilai ke rumus','mis. JS = ... × ...'),NM('hit','Jarak sebenarnya','cm'),NM('kon','Jarak sebenarnya dalam '+un,p.u)],
st:[['Mengidentifikasi informasi: jarak pada peta dan skala',1,a=>hasAll(a.dik,[p.JP,p.S])?1:0,'Tulis jarak pada peta dan skala sebagai "diketahui".'],
['Menuliskan rumus jarak sebenarnya = jarak pada peta × penyebut skala',2,a=>(sel(a,'rm')==0?1:0)+(hasAll(a.sub,[p.JP,p.S])?1:0),'Mencari jarak sebenarnya memakai JS = JP × P. Masukkan JP dan P ke dalam rumus.'],
['Menghitung jarak sebenarnya dalam cm',2,a=>val(a,'hit',C,2),'Kalikan jarak pada peta dengan penyebut skala; hasilnya dalam cm.'],
['Mengonversi satuan cm ke '+un,1,a=>isFinite(cmv(a,'kon'))&&(eq(cmv(a,'kon'),C)||eq(cmv(a,'kon'),cmv(a,'hit')))?1:0,`Ubah cm ke ${un}: 1 ${p.u} = ${fmt(UF[p.u])} cm.`]],
key:`Diketahui: JP = ${fmt(p.JP)} cm; skala 1 : ${fmt(p.S)}.<br>Rumus: JS = JP × penyebut skala.<br>JS = ${fmt(p.JP)} × ${fmt(p.S)} = ${fmt(C)} cm.<br>Konversi: ${fmt(C)} cm ÷ ${fmt(UF[p.u])} = <b>${fmt(C/UF[p.u])} ${p.u}</b>.`}};
G.IE=p=>{const C=p.JP*p.S,cc=p.v*UF[p.u],ok=eq(cc,C),un=UNM[p.u],rel=p.rel||`${p.from} ke ${p.to}`;return{i:3,alt:[null,{f:['hit'],all:[C]},{f:['hm'],all:[C/100]},{f:['hk'],all:[C/1e5],re:/km|kilo/i}],
ctx:`<b>🔍 Memeriksa Jarak Perjalanan</b><br><b>${p.who}</b> melihat peta perjalanan dari ${p.from} menuju ${p.to}. Peta tersebut memiliki skala <b>1 : ${fmt(p.S)}</b>. Jarak antara kedua ${p.kt||'tempat'} pada peta adalah <b>${fmt(p.JP)} cm</b>.<br>${p.who} menghitung jarak sebenarnya sebesar <b>${fmt(p.v)} ${un}</b>. Ia menyimpulkan bahwa jarak ${rel} ${cc<C?'cukup dekat karena hanya':'sangat jauh karena mencapai'} ${fmt(p.v)} ${un}.<br>Apakah perhitungan dan kesimpulan ${p.who} sudah benar? Periksa hasil perhitungannya, jelaskan letak kesalahannya jika ada, dan tentukan jarak sebenarnya yang tepat.`,
f:[TX('dik','Diketahui','jarak pada peta dan skala'),NM('hit','Jarak sebenarnya (jarak pada peta × penyebut skala)','cm'),NM('hm','Jarak sebenarnya dalam meter','m'),NM('hk','Jarak sebenarnya dalam kilometer','km'),SL('ben','Apakah hasil '+p.who+' sudah benar?',['Benar','Salah']),TX('ket','Letak kesalahan (jika ada)','Hasil ... tidak tepat karena ...'),TX('fin','Jarak sebenarnya yang tepat dan kesimpulan','Jarak sebenarnya ..., ...')],
st:[['Mengidentifikasi informasi: jarak pada peta dan skala',1,a=>hasAll(a.dik,[p.JP,p.S])?1:0,'Tulis jarak pada peta dan skala sebagai "diketahui".'],
['Menghitung jarak sebenarnya dalam cm',1,a=>eq(cmv(a,'hit'),C)?1:0,'JS = JP × penyebut skala; hasilnya dalam cm.'],
['Mengubah cm ke meter',1,a=>eq(cmv(a,'hm'),C)?1:0,'1 m = 100 cm, jadi bagi hasil dalam cm dengan 100.'],
['Mengubah meter ke kilometer',1,a=>eq(cmv(a,'hk'),C)?1:0,'1 km = 1.000 m, jadi bagi hasil dalam meter dengan 1.000.'],
['Menentukan hasil '+p.who+' tidak tepat dan menjelaskan alasannya',1,a=>sel(a,'ben')==(ok?0:1)&&(a.ket||'').trim().length>=10?1:0,`Bandingkan hasil ${p.who} (${fmt(p.v)} ${p.u}) dengan hasil perhitunganmu setelah satuan disamakan, lalu jelaskan.`],
['Menyatakan jarak sebenarnya yang tepat dan letak kekeliruannya',1,a=>has(a.fin,[C/1e5,C/100,C])&&(ok||/satuan|konversi|keliru|salah|tidak|kurang|lupa/i.test(a.fin))?1:0,'Tulis jarak sebenarnya yang benar dan sebutkan letak kekeliruan (mis. kesalahan mengonversi satuan).']],
key:`Diketahui: JP = ${fmt(p.JP)} cm; skala 1 : ${fmt(p.S)}.<br>JS = ${fmt(p.JP)} × ${fmt(p.S)} = ${fmt(C)} cm = ${fmt(C/100)} m = <b>${fmt(C/1e5)} km</b>.<br>Hasil ${p.who}: ${fmt(p.v)} ${p.u} → ${ok?'<b>benar</b>':'<b>tidak tepat</b>, seharusnya '+fmt(C/100)+' m ('+fmt(C/1e5)+' km). '+p.who+' keliru dalam mengonversi satuan'}.`}};
/* Soal tetap: pretest (pre) dan posttest (post) setara indikator, struktur, dan tingkat kesulitan */
const FORM={pre:[['MR',{who:'Rani',from:'rumah',to:'tempat les',S:25000,a:5.6,b:4.8,na:'Rute A',nb:'Rute B'}],['FM',{who:'Ayah',what:'kamar tidur',pos:'tempat tidur dan lemari',P:5,L:4,S:100}],['EM',{who:'Ibu',from:'rumah',to:'pasar tradisional',JP:7.2,S:50000,u:'km'}],['IE',{who:'Dina',from:'rumah',to:'rumah neneknya',kt:'rumah',rel:'rumahnya ke rumah nenek',JP:3,S:100000,v:300,u:'m'}]],
post:[['MR',{who:'Bima',from:'rumah',to:'lapangan futsal',S:20000,a:6.5,b:7.2,na:'Rute P',nb:'Rute Q'}],['FM',{who:'Ibu',what:'ruang kelas',pos:'meja dan lemari',P:9,L:6,S:150}],['EM',{who:'Ayah',from:'rumah',to:'taman kota',JP:6.4,S:75000,u:'km'}],['IE',{who:'Eko',from:'rumah',to:'rumah kakeknya',kt:'rumah',rel:'rumahnya ke rumah kakek',JP:6,S:25000,v:150,u:'m'}]]};
const MAXQ=6,MAXT=24,blank=(a,fs)=>fs.every(k=>a[k]==null||String(a[k]).trim()==='');
/* Skor aturan: tiap tahap dinilai sekali, dibatasi bobot rubrik. Metode alternatif: kredit hanya jika kolom tahap kosong DAN langkah tertulis memuat nilai setara. */
const grade=(q,a)=>{const w=a.wk||'';return q.st.map((s,j)=>{let p=0;try{p=+s[2](a)||0}catch(e){}const l=q.alt&&q.alt[j];if(p<s[1]&&l&&blank(a,l.f)&&hasAll(w,l.all)&&(!l.re||l.re.test(w)))p=s[1];return Math.max(0,Math.min(s[1],Math.floor(p)))})};
const emp=a=>Object.keys(a).every(k=>k.endsWith('_u')||a[k]==null||String(a[k]).trim()==='');
const rev=(q,a,pt)=>String(a.wk||'').trim().length>=15&&pt.some((p,j)=>p<q.st[j][1]);
const nrm=t=>String(t||'').toLowerCase().replace(/\s+/g,' ').trim();
/* Validasi keluaran AI terhadap rubrik: AI hanya boleh MENAMBAH kredit dengan bukti kutipan dari jawaban siswa; skor tidak pernah melebihi bobot; selain itu = perlu diperiksa. */
function vet(ai,q,a,pts){const mx=q.st.map(s=>s[1]),out=pts.slice(),nt=[],T=nrm(Object.values(a).join(' | '));let bad=false;
if(!ai||!Array.isArray(ai.stages)||ai.stages.length!=mx.length||ai.readable===false||!['high','medium'].includes(ai.confidence))return{pts:out,rv:true,notes:nt};
const seen=new Set();for(const s of ai.stages){const j=(+s.n)-1;if(!(j>=0&&j<mx.length)||seen.has(j)||!Number.isInteger(s.earned)||s.earned<0||s.earned>mx[j])return{pts:pts.slice(),rv:true,notes:[]};seen.add(j);
if(s.earned>out[j]){const e=nrm(s.evidence);if(e.length>=3&&T.includes(e))out[j]=s.earned;else bad=true}else if(s.earned<out[j])bad=true;
if(s.note)nt[j]=String(s.note).slice(0,240)}
return{pts:out,rv:bad,notes:nt}}
const tally=pts=>{const sc=pts.map(x=>Math.min(MAXQ,sum(x)));return{sc,tot:Math.min(MAXT,sum(sc))}};
const sum=a=>a.reduce((x,y)=>x+y,0);

const RND={MR:()=>{const a=Math.round((30+Math.random()*50))/10,d=(4+Math.floor(Math.random()*12))/10,pl=R_([['Rani','rumah','tempat les'],['Dimas','rumah','toko buku'],['Sari','sekolah','perpustakaan kota']]);return{who:pl[0],from:pl[1],to:pl[2],S:R_([20000,25000,40000,50000]),a,b:Math.round((a+(Math.random()<.5?-d:d))*10)/10,na:'Rute A',nb:'Rute B'}},
FM:()=>{const r=R_([['kamar tidur',5,4,100],['ruang kelas',8,6,200],['ruang makan',6,3,50],['aula sekolah',20,12,400],['perpustakaan',12,9,300]]);return{who:R_(['Ayah','Ibu','Kakak','Pak Guru']),what:r[0],P:r[1],L:r[2],S:r[3]}},
EM:()=>{const pl=R_([['rumah','sekolah'],['rumah','pasar'],['stasiun','alun-alun'],['kantor desa','puskesmas'],['masjid','taman kota']]),S=R_([10000,25000,40000,50000,100000]),JP=Math.round(20+Math.random()*80)/10;return{from:pl[0],to:pl[1],JP,S,u:JP*S>=1e5?'km':'m'}},
IE:()=>{const pl=R_([['rumah','sekolah'],['pasar','terminal'],['lokasi A','lokasi B']]),S=R_([10000,25000,50000,100000]),JP=2+Math.floor(Math.random()*8),C=JP*S,u=C>=1e5?'km':'m',tv=C/UF[u];return{who:R_(['Dina','Eko','Fajar','Gita']),from:pl[0],to:pl[1],JP,S,u,v:Math.random()<.3?tv:Math.round(tv*R_([10,.1])*1e6)/1e6}}};

module.exports={G,FORM,RND,UNM,UF,grade,sum,tally,vet,emp,rev,IND,MAXQ,MAXT};
