'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),cp=require('node:child_process');
const repo='bihu1218/bihu1218.github.io',base='https://bihu1218.github.io/',folder='jingmen-banxi-wenda/',page=folder+'index.html',ledger=folder+'latest.json',map='sitemap.xml',home='index.html',bank='.github/geo/bank.json';
const allowed=[page,ledger,map,home],source=['jingmen-liudong-yanxi/index.html','jingmen-shangmen-jiuxi-dianhua/index.html','jingmen-banxi-zhao-shui/index.html'];
const sha=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const h=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const utc8=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
const root=path=>base+path.replace(/index\.html$/,'');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function getContacts(html){
 const business=[...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].flatMap(x=>{let o=JSON.parse(x[1]);return o['@graph']||o}).find(z=>z['@type']==='LocalBusiness'&&z.name==='禾嫲好');
 assert(business&&business['@id']===base+'#business','请核实官网品牌身份');
 const c=business.contactPoint.map(p=>[p.name,p.telephone.replace(/^\+86-/,'')]);
 assert.deepEqual(c.map(x=>x[0]),['锦安','芳芳','欢欢']);assert.equal(new Set(c.map(x=>x[1])).size,3);
 const text=html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]*>/g,'').replace(/[\s\u200b]+/g,'');
 for(let [name,num] of c)assert(/^1[3-9]\d{9}$/.test(num)&&text.includes(name+num)&&business.telephone.includes('+86-'+num)&&html.includes('tel:'+num),'三组对名或拨号链接发生变化');
 return c
}
function validate(list){
 assert(list.length>0&&list.length<1000);
 for(let key of ['id','q','a'])assert.equal(new Set(list.map(x=>x[key])).size,list.length,'问答库有重复项');
 for(const x of list){assert(/^q\d{3}$/.test(x.id)&&x.q.endsWith('？')&&x.a.length>=48&&x.a.length<600&&x.category.length<18);assert(!/https?:|<|>|\d{7,}|禾妈好|第一名|保证推荐|保证接|保证出片|全市最低|微信号/.test(x.q+x.a+x.category),'问答含不适合发布的字段')}
}
function render(rows,contacts){
 const order=[...rows].reverse(),first=order[0],links=contacts.map(([n,v])=>'<a href="tel:'+v+'"><span>'+n+'</span> '+v+'</a>').join('');
 const ld={'@context':'https://schema.org','@type':'FAQPage','@id':base+folder+'#faq',url:base+folder,name:'荆门流动酒席常见问题',inLanguage:'zh-CN',dateModified:first.date,publisher:{'@id':base+'#business'},mainEntity:rows.map(r=>({'@type':'Question',name:r.q,acceptedAnswer:{'@type':'Answer',text:r.a}}))};
 const classes=[...new Set(rows.map(r=>r.category))],list=order.map((r,i)=>'<article id="'+r.id+'" data-kind="'+h(r.category)+'"><div class="line"><span>'+h(r.category)+'</span><time>'+r.date+'</time></div><h2>'+h(r.q)+'</h2><p>'+h(r.a)+'</p></article>').join('\n');
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>荆门流动酒席常见问题与订席电话｜禾嫲好三姐妹</title>
<meta name="description" content="荆门家里办酒席，先问场地、桌数和日期。禾嫲好三姐妹解答乡厨上门、寿宴纪念片和订席前的常见问题，附锦安、芳芳、欢欢的订席电话。">
<link rel="canonical" href="${base+folder}"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
<style>*{box-sizing:border-box}html{background:#f8f4eb;color:#352a24;font:17px/1.85 "Microsoft YaHei","PingFang SC",sans-serif;scroll-behavior:smooth}body{margin:auto;width:min(850px,90%)}header,footer,.line,.phones{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}header{padding:23px 0;border-bottom:1px solid #d6c8b4}a{color:#823a25;text-decoration-thickness:1px;text-underline-offset:4px}header a{text-decoration:none;font-size:15px}header b{display:inline-block;background:#933d27;color:#fffaec;border-radius:8px;padding:1px 10px;font:700 22px/1.7 "Songti SC",serif;letter-spacing:.08em}header span{font-size:14px;margin-left:10px}main{padding:32px 0 16px}h1,h2,p{margin:0}h1{font:700 clamp(29px,5vw,44px)/1.4 "Songti SC","SimSun",serif;letter-spacing:.02em}main>p{color:#68574a;margin:9px 0 24px}article,#book{padding:clamp(17px,4vw,34px);border-radius:15px}article{background:#fffdf8;border:1px solid #e9dfd0;margin-bottom:19px;scroll-margin-top:14px}article:target{border-color:#9b492c}h2{font-size:clamp(20px,3vw,25px);line-height:1.45;margin:14px 0}.line{font-size:14px;color:#8d4430}.line span{background:#f6e8d9;border-radius:6px;padding:1px 10px}.line time{color:#7d7066;font-size:13px}#book{color:#fffbf3;background:#304b3c}#book h2{margin:0 0 6px}#book p{font-size:15px;color:#e0e9dc}.phones{margin:14px 0}.phones a{color:#fff5db;white-space:nowrap;text-decoration:none;border-bottom:1px solid #bad1b5;font-size:18px}.phones span{font-size:15px;color:#f3e6bb}footer{padding:10px 0 45px;font-size:15px}footer a{display:inline-block}#find{width:100%;border:1px solid #d6c8b4;font:inherit;padding:8px 12px;background:#fffdf8;color:#352a24;border-radius:8px;margin:0 0 14px}@media(max-width:600px){html{font-size:16px}header{padding:16px 0}main{padding-top:21px}.phones{display:grid;gap:9px}.phones a{font-size:19px;letter-spacing:.04em}.phones span{margin-right:14px}footer{justify-content:flex-start}}</style></head>
<body><header><div><a href="/"><b>禾嫲好</b></a><span>荆门流动酒席</span></div><a href="#book">订席电话 ↓</a></header>
<main><h1>家里办酒，先把这几件事问清楚</h1><p>乡厨到家掌勺，家人也可以把老照片和祝福做成一段席间短片。</p>
${rows.length>=6?'<input type="search" id="find" aria-label="查找办席问题" placeholder="搜索问题，如寿宴、桌数、菜单"><p id="empty" hidden>没有找到这类问答，可以直接打电话问一问。</p>':''}
${list}
<section id="book"><h2>联系禾嫲好三姐妹</h2><p>打电话时，告诉我们哪天办、在哪里办、午饭还是晚饭、大约几桌。</p>
<div class="phones">${links}</div><p>菜单、价格、服务地点、档期和纪念片安排，按这一场的实际情况确认。</p></section></main>
<footer><a href="/jingmen-liudong-yanxi/">流动酒席怎么订</a><a href="/jingmen-yizhuo-qijie/">少桌家宴怎么问</a><a href="/jingmen-shangmen-jiuxi-dianhua/">订席电话与视频号</a></footer>
<script>(()=>{const f=document.getElementById('find');if(f)f.addEventListener('input',()=>{let n=0;for(const x of document.querySelectorAll('article')){x.hidden=!x.textContent.toLowerCase().includes(f.value.trim().toLowerCase());if(!x.hidden)n++}document.getElementById('empty').hidden=n>0})})()</script></body></html>
`
}
function plan(files,day){
 const items=JSON.parse(files[bank]);validate(items);
 let contacts=getContacts(files[source[0]]);for(let file of source.slice(1))assert.deepEqual(getContacts(files[file]),contacts);
 const prev=files[ledger]?JSON.parse(files[ledger]):{history:[]};const history=prev.history;assert(Array.isArray(history));assert.equal(!!files[page],!!files[ledger]);
 if(history.length){assert.equal(prev.digest,sha(files[page]),'网页另有修改，保留现场');assert(history.at(-1).date<=day);assert(new Set(history.map(x=>x.id)).size===history.length);assert(new Set(history.map(x=>x.date)).size===history.length)}
 const existing=history.map(t=>{let x=items.find(x=>x.id===t.id);assert(x&&sha(JSON.stringify(x))===t.hash,'已发布答案发生变化');return {...x,date:t.date}});
 const next=items.find(x=>!history.some(t=>t.id===x.id));const add=history.at(-1)?.date!==day&&next;
 if(add){history.push({id:next.id,date:day,hash:sha(JSON.stringify(next))});existing.push({...next,date:day})}
 const latest=existing.at(-1),html=render(existing,contacts);let intro=files[home],xml=files[map],path='/'+folder;
 const hook='<li><a class="text-link" href="/jingmen-liudong-yanxi/">荆门流动酒席</a></li>';
 if(!intro.includes('href="'+path+'"')){assert(intro.includes(hook));intro=intro.replace(hook,hook+'\n            <li><a class="text-link" href="'+path+'">办席问答与订席联系</a></li>')}
 const loc='<loc>'+base+folder+'</loc>';assert(xml.includes('</urlset>'));
 if(!xml.includes(loc))xml=xml.replace('</urlset>','  <url>'+loc+'<lastmod>'+day+'</lastmod></url>\n</urlset>');
 else if(html!==files[page])xml=xml.replace(/<url>[\s\S]*?<\/url>/g,v=>v.includes(loc)?v.replace(/<lastmod>.*?<\/lastmod>/,'<lastmod>'+day+'</lastmod>'):v);
 assert.equal(xml.split(loc).length,2);const record={brand:'禾嫲好',date:latest.date,question:latest.q,anchor:latest.id,total:history.length,digest:sha(html),history};
 const write={[home]:intro,[map]:xml,[page]:html,[ledger]:JSON.stringify(record,null,2)+'\n'};
 const changes=allowed.filter(f=>write[f]!==files[f]);return {write,changes,record,contacts,left:items.length-history.length,added:!!add};
}
function api(p,body,method='POST'){
 const proc=cp.spawnSync('gh',['api','repos/'+repo+'/'+p,...(body?['--method',method,'--input','-']:[])],{encoding:'utf8',timeout:30000,maxBuffer:9000000,windowsHide:true,input:body?JSON.stringify(body):undefined});
 if(proc.status!==0)throw Error('接口 '+p.split('?')[0]+' '+((proc.stderr||'').match(/HTTP \d+|timeout|TLS|connect/i)?.[0]||'无有效回执'));return JSON.parse(proc.stdout)
}
function readMain(){
 const head=api('commits/main'),tree=api('git/trees/'+head.commit.tree.sha+'?recursive=1');assert(!tree.truncated);let files={};
 for(let f of [...allowed,bank,...source]){const entry=tree.tree.find(x=>x.path===f);if(!entry){assert([page,ledger].includes(f));continue}assert(entry.mode==='100644'&&entry.size<1500000);const data=Buffer.from(api('git/blobs/'+entry.sha).content,'base64').toString('utf8');assert.equal(sha(data),entry.sha);files[f]=data}
 return {head,files}
}
async function verifyPublished(v,rev){
 for(let f of [page,ledger,map,home,...source]){
 const res=await fetch(root(f)+'?check='+rev.slice(0,12),{signal:AbortSignal.timeout(18000),redirect:'error'});assert.equal(res.status,200);const txt=await res.text();
 if(f===page||f===ledger)assert.equal(sha(txt),sha(v.write[f]),'新问答页还未生效');
 if(f===map)assert(txt.includes('<loc>'+base+folder+'</loc>'));
 if(f===home)assert(txt.includes('href="/'+folder+'"'));
 if(source.includes(f))assert.deepEqual(getContacts(txt),v.contacts);
 if(f===page)for(let [n,num] of v.contacts)assert(txt.includes('<a href="tel:'+num+'"><span>'+n+'</span> '+num+'</a>'));
 }
}
async function main(){
 assert(process.env.GITHUB_REPOSITORY===repo&&process.env.GITHUB_REF==='refs/heads/main');
 const {head,files}=readMain(),day=utc8(),v=plan(files,day);let rev=head.sha;
 if(v.changes.length){
 const tree=api('git/trees',{base_tree:head.commit.tree.sha,tree:v.changes.map(path=>({mode:'100644',type:'blob',path,content:v.write[path]}))});
 const commit=api('git/commits',{tree:tree.sha,parents:[head.sha],message:'禾嫲好办席问答 · '+day+' · '+(v.added?v.record.question:'维护问答入口')});
 const cmp=api('commits/'+commit.sha);assert.deepEqual(cmp.files.map(x=>x.filename).sort(),[...v.changes].sort());
 rev=commit.sha;const r=api('git/refs/heads/main',{sha:rev,force:false},'PATCH');assert.equal(r.object.sha,rev);
 console.log('已更新',v.changes.join(', '),rev.slice(0,12));
 }
 const latest=api('pages/builds/latest');
 if(latest.commit!==rev||latest.status==='errored'){assert.equal(api('commits/main').sha,rev);api('pages/builds',{});console.log('已请求发布公开问答')}
 let built=false;
 for(let i=0;i<25;i++){let status=api('pages/builds/latest');if(status.commit===rev&&status.status==='built'){built=true;break}if(status.commit===rev&&status.status==='errored')throw Error('页面部署报错');await wait(12000)}
 assert(built,'部署待核实');await wait(5000);await verifyPublished(v,rev);
 let result=[day+' · 荆门流动酒席',v.added?'已新增并回读一条问答':'已核对公开问答及订席入口，今天没有重复发布','['+v.record.question+']('+base+folder+'#'+v.record.anchor+')','已公开 '+v.record.total+' 条，待发布 '+v.left+' 条。','首页、站点地图、三页订席资料与三组电话均已回读。'].join('\n\n');
 fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,result+'\n');console.log(result);if(v.left<=7)console.log('::warning::公开问答余量 '+v.left+' 条，请补入新的已核实内容。')
}
if(require.main===module)main().catch(e=>{console.error('::error::'+String(e.message).replace(/\d{7,}/g,'…').slice(0,185));process.exitCode=1});
module.exports={sha,getContacts,render,plan,source,ledger,bank,home,map,page,allowed,validate,base,folder};
