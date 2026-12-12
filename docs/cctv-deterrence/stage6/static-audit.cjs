// Static (zero-JS) audit of a pre-rendered /hardware HTML file. usage: node static-audit.cjs <file>
const fs=require('fs');const s=fs.readFileSync(process.argv[2],'utf8');
const a=s.indexOf('<main'),b=s.lastIndexOf('</main>');const main=s.slice(a,b+7);
const dec=t=>t.replace(/&amp;/g,'&').replace(/&#x27;|&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ');
const strip=h=>dec(h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());
const head=s.slice(0,s.indexOf('</head>'));
const out={title:(head.match(/<title>([^<]*)/)||[])[1],description:dec((head.match(/<meta name="description" content="([^"]*)"/)||[])[1]||''),canonical:(head.match(/<link rel="canonical" href="([^"]*)"/)||[])[1]};
out.headings=[...main.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)].map(m=>`h${m[1]}: ${strip(m[2])}`);
out.sections=[...main.matchAll(/<section([^>]*)>/g)].map(m=>((m[1].match(/id="([^"]+)"/)||[])[1]||'-')+' '+((m[1].match(/class="([^"]+)"/)||[])[1]||''));
out.ids=[...main.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
out.links=[...main.matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)].map(m=>({href:dec((m[1].match(/href="([^"]*)"/)||[])[1]||''),target:(m[1].match(/target="([^"]*)"/)||[])[1],rel:(m[1].match(/rel="([^"]*)"/)||[])[1],text:strip(m[2])}));
out.buttons=[...main.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)].map(m=>({attrs:m[1].replace(/class="[^"]*"/,'').trim(),text:strip(m[2])}));
out.inputs=[...main.matchAll(/<input([^>]*)>/g)].map(m=>m[1].replace(/class="[^"]*"/,'').trim());
out.imgs=[...main.matchAll(/<(img|source|picture|video)([^>]*)>/g)].map(m=>m[1]+' '+m[2].slice(0,300));
out.hiddenEls=[...main.matchAll(/<([a-z0-9]+)([^>]*\shidden(=""|\s|>)[^>]*)>/g)].map(m=>m[1]+' '+(m[2].match(/id="([^"]+)"/)||[])[1]);
out.text=strip(main.replace(/<(script|style)[\s\S]*?<\/\1>/g,''));
out.mainBytes=Buffer.byteLength(main);
out.scriptsInBody=(s.match(/<script[^>]*src="[^"]*"/g)||[]);
console.log(JSON.stringify(out,null,1));
