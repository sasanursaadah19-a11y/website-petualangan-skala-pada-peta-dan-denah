'use strict';
const R=require('../server/rubric');
const qs=R.FORM.pre.map(([g,p])=>R.G[g](p));
// Jawaban uji (BUKAN data siswa). Semua tahap benar untuk 4 soal pretest dokumen.
const FULL=[
 {dik:'skala 1 : 25.000, rute A 5,6 cm, rute B 4,8 cm',a:'1,4',a_u:'km',b:'1,2',b_u:'km',cmp:'1',why:'Pilih Rute B karena jarak sebenarnya lebih pendek'},
 {dik:'panjang 5 m, lebar 4 m, skala 1 : 100',sp:'500',sl:'400',mod:'ukuran denah = ukuran sebenarnya ÷ 100',hp:'5',hl:'4',fin:'Ukuran pada denah 5 cm × 4 cm'},
 {dik:'JP 7,2 cm, skala 1 : 50.000',rm:'0',sub:'JS = 7,2 × 50.000',hit:'360.000',kon:'3,6',kon_u:'km'},
 {dik:'JP 3 cm, skala 1 : 100.000',hit:'300000',hm:'3000',hk:'3',ben:'1',ket:'Dina keliru mengonversi satuan, 300 m tidak tepat',fin:'Jarak sebenarnya 3 km, Dina salah konversi satuan'}];
const blank=i=>({wk:'',...Object.fromEntries(qs[i].f.flatMap(f=>f.t=='num'?[[f.k,''],[f.k+'_u',[].concat(f.u)[0]]]:[[f.k,'']]))});
const mk=(i,a)=>({...blank(i),...a});
module.exports={qs,FULL,mk,blank,R};
