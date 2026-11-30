'use strict';
/* Uji koneksi NYATA ke Gemini: `npm run test:live` (butuh GEMINI_API_KEY di .env dan internet). */
const fs=require('fs'),path=require('path');
for(const l of(fs.existsSync(path.join(__dirname,'..','.env'))?fs.readFileSync(path.join(__dirname,'..','.env'),'utf8'):'').split(/\r?\n/)){const m=l.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);if(m&&!process.env[m[1]])process.env[m[1]]=m[2].trim()}
const {makeAsk}=require('../server/gemini'),{evaluate}=require('../server/grader'),R=require('../server/rubric');
const ask=makeAsk(process.env);if(!ask){console.error('GEMINI_API_KEY belum diisi di .env');process.exit(2)}
const qs=R.FORM.pre.map(([g,p])=>R.G[g](p)),ans=[{},{},{dik:'jarak 7,2 cm, skala 1:50.000',wk:'jarak sebenarnya = 7,2 dikali 50.000 = 360.000 cm. Karena 1 km = 100.000 cm maka 3,6 km'},{}];
evaluate(qs,ans,ask).then(r=>{console.log('Status AI:',r.ai,'| skor Q3:',r.pts[2],'| perlu diperiksa:',r.rv[2],'\nUmpan balik:',r.sm[2]);process.exit(r.ai=='ok'?0:1)});
