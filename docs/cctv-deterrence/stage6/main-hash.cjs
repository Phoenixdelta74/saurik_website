// TC-32: hash <main> (first "<main" to last "</main>", UTF-8 bytes) for every html in a dist tree.
// usage: node main-hash.cjs <distA> <distB> [<distC>]
const fs=require('fs'),path=require('path'),crypto=require('crypto');
function walk(d,o=[]){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory())walk(p,o);else if(f.name.endsWith('.html'))o.push(p);}return o;}
function hashes(root){const r={};for(const f of walk(root)){const s=fs.readFileSync(f,'utf8');const a=s.indexOf('<main'),b=s.lastIndexOf('</main>');const m=a<0?'':s.slice(a,b+7);const rel=path.relative(root,f).replace(/\\/g,'/');r[rel]={mainSha256:crypto.createHash('sha256').update(m,'utf8').digest('hex'),mainBytes:Buffer.byteLength(m,'utf8'),fileSha256:crypto.createHash('sha256').update(s).digest('hex'),fileNoAssets:crypto.createHash('sha256').update(s.replace(/index-[A-Za-z0-9_-]+\.(css|js)/g,'index-X.$1')).digest('hex')};}return r;}
const roots=process.argv.slice(2);const all=roots.map(hashes);const keys=[...new Set(all.flatMap(o=>Object.keys(o)))].sort();
const out=[];for(const k of keys){const row={file:k};roots.forEach((r,i)=>{row['main'+i]=all[i][k]?.mainSha256||'MISSING';row['noAssets'+i]=all[i][k]?.fileNoAssets||'MISSING';});row.mainSame=new Set(roots.map((r,i)=>row['main'+i])).size===1;row.fileSameIgnoringAssetNames=new Set(roots.map((r,i)=>row['noAssets'+i])).size===1;out.push(row);}
console.log(JSON.stringify({roots,results:out},null,1));
for(const r of out)console.error(`${r.mainSame?'SAME':'DIFF'} main | ${r.fileSameIgnoringAssetNames?'SAME':'DIFF'} file(ex-asset-names) | ${r.file}`);
