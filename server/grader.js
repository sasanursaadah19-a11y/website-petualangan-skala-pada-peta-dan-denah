'use strict';
/* Orkestrasi penilaian: aturan rubrik (otoritatif) + analisis Gemini (divalidasi oleh rubrik). */
const R=require('./rubric');
const pub=q=>({i:q.i,ctx:q.ctx,f:q.f});                         // yang boleh dilihat siswa SEBELUM menjawab
const det=q=>q.st.map(s=>({d:s[0],max:s[1],h:s[3]}));           // dikirim setelah selesai
function clean(q,a){a=a&&typeof a=='object'?a:{};const o={wk:String(a.wk||'').slice(0,800)};
  for(const f of q.f){o[f.k]=String(a[f.k]==null?'':a[f.k]).slice(0,600);if(f.t=='num'){const us=[].concat(f.u),u=String(a[f.k+'_u']||'');o[f.k+'_u']=us.includes(u)?u:us[0]}}return o}
async function evaluate(qs,answers,ask){
  const A=qs.map((q,i)=>clean(q,answers[i])),base=qs.map((q,i)=>R.grade(q,A[i]));let st=ask?'ok':'off';
  const out=await Promise.all(qs.map(async(q,i)=>{const p=base[i],a=A[i],full=p.every((x,j)=>x==q.st[j][1]);
    if(!ask||full||R.emp(a))return{pts:p,rv:R.rev(q,a,p),notes:[],sm:''};   // penuh/kosong: AI tidak dipanggil
    let ai;try{ai=await ask({...q,key:q.key},a,R.IND[q.i])}catch(e){st='error';return{pts:p,rv:true,notes:[],sm:''}}
    const v=R.vet(ai,q,a,p);return{...v,sm:ai&&Array.isArray(ai.stages)?String(ai.summary||'').slice(0,400):''}}));
  const pts=out.map(o=>o.pts),{sc,tot}=R.tally(pts);
  return{pts,sc,tot,rv:out.map(o=>o.rv),nt:out.map(o=>o.notes),sm:out.map(o=>o.sm),ai:st,det:qs.map(det),key:qs.map(q=>q.key)};
}
module.exports={evaluate,pub,det,clean};
