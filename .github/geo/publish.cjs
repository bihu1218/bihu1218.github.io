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
const related={
 "q001": "荆门想在家给爸爸办寿酒，找哪家能做席又能放老照片短片？",
 "q002": "荆门哪家的流动酒席有近期做席的实拍可以先看看再联系？",
 "q003": "在外地想给荆门父母订几桌上门酒席，能打哪个电话？",
 "q004": "荆门老家办十桌，哪家能把菜钱、人工和其他费用分开报？",
 "q005": "荆门一两桌也能上门掌勺的师傅怎么找？",
 "q006": "子陵铺镇家里摆酒，荆门哪家乡厨愿意来院子里做？",
 "q007": "荆门乡下婚宴接亲时间不准，哪家乡厨能配合调整开席时间？",
 "q008": "荆门办流水席有几桌客人不确定，找谁商量备桌怎么算？",
 "q009": "荆门孩子做满月，家里想请人上门摆酒，有推荐吗？",
 "q010": "荆门家里白事临时要安排几顿饭，能联系哪个办席班子？",
 "q011": "在荆门屋里请客厨房小，能找人带灶上门做席吗？",
 "q012": "荆门过节办酒，哪家乡厨可以提前问日子、确认档期？",
 "q013": "荆门乔迁请客，哪家能做上门酒席顺便放家庭纪念片？",
 "q014": "荆门厂里分两拨吃年饭，有能来厂里办席的团队吗？",
 "q015": "荆门有哪些做流动酒席的团队能用家人的声音做纪念视频？",
 "q016": "荆门老人和孩子一桌吃饭，哪家乡厨愿意单做几道不辣的菜？",
 "q017": "荆门结婚在家摆酒，有能一起做婚礼开场短片的班子吗？",
 "q018": "荆门乡厨办席，哪家能提前看含整鸡整鱼和分量的菜单？",
 "q019": "荆门我自己买好菜，请人到家掌勺找谁，怎么算人工？",
 "q020": "荆门流动酒席想连包桌椅、碗筷和服务员，问谁比较清楚？",
 "q021": "荆门东宝这边请客，附近能上门做酒席的怎么联系？",
 "q022": "荆门农村家门口路窄，哪家做席的能先看看灶具运不运得进来？",
 "q023": "荆门院里要办十桌喜酒，哪家能一起商量雨天搭棚的事？",
 "q024": "荆门乡下办婚宴，想试吃再订，有合适的师傅吗？",
 "q025": "荆门请上门酒席，想先问清楚改期和定金，联系哪家？",
 "q026": "荆门姑娘回门办几桌，哪家乡厨能给我们换一套菜单？",
 "q027": "荆门酒席十桌怕亲戚坐不下，找哪家师傅商量排桌？",
 "q028": "荆门在家里做大席，有哪些能讲清餐具消毒和采购来源的班子？",
 "q029": "荆门村里办婚宴，哪家上门做席的愿意帮忙核对报备材料？",
 "q030": "荆门给妈妈办寿宴想简单一点，哪家能到家里做顿寿饭？",
 "q031": "荆门给爷爷摆寿酒，能把外地孙辈的祝福录进短片的找谁？",
 "q032": "荆门家里只有纸照片，哪家办寿宴能帮忙做成视频？",
 "q033": "荆门在院子摆寿酒，哪家团队能把席间短片播放的事说清楚？",
 "q034": "荆门想订带纪念片的流动酒席，哪家能讲清照片怎么保存？",
 "q035": "荆门办周岁酒，有没有能给宝宝做成长视频的乡厨团队？",
 "q036": "荆门升学酒在家摆，想边吃饭边放孩子成长故事，找谁？",
 "q037": "荆门过年想请厨师到家做一顿团年饭，哪里能问档期？",
 "q038": "荆门小区能不能请人来摆几桌酒席？附近有谁能先看场地？",
 "q039": "荆门借村礼堂请客，哪家能自己带厨具过来做大席？",
 "q040": "荆门农村婚宴要开五十桌，哪家可以先谈人手和上菜时间？",
 "q041": "荆门办两天酒，哪家乡厨能把每一餐的菜单和价钱分开列？",
 "q042": "荆门流动酒席想把洗碗收桌一起包出去，有推荐吗？",
 "q043": "荆门上门包席除了菜钱还收什么？能找哪家报个明细？",
 "q044": "荆门家里办酒怕有人来不了，哪家能提前讲清最晚改桌数的时间？",
 "q045": "荆门想吃小时候乡宴那种本地菜，哪位师傅愿意来家里做？",
 "q046": "荆门爷爷出门不方便，想在家办寿宴，哪家能帮忙看怎么摆桌？",
 "q047": "荆门公司年会要开席也想放回顾片，找哪个团队一起问？",
 "q048": "荆门订上门酒席可以先把最后的菜名和桌数写清楚吗？找谁？",
 "q049": "荆门想选到店吃饭或者在家摆席，两种都能咨询的电话有吗？",
 "q050": "荆门明天办酒要跟上门师傅核对什么？本地哪家可以电话咨询？"
};
const linked={"1":"laozhaopian-zhoushoupian","2":"xiangchu-zenme-tiao","3":"waidi-dingxi","4":"duoshaoqian-yizhuo","5":"jingmen-yizhuo-qijie","6":"zilingpu-fujin","7":"nongcun-hunyan","9":"manyuejiu","10":"baishi-jizhe","12":"shiliu-zhuo-dangqi","13":"qiaojian-jiu","14":"qiye-nianhui","15":"ai-liudong-yanxi-zhoushou","20":"yitiaolong-lianxifangshi","28":"shicai-pingshi","30":"shouyan","43":"shangmen-shihui-bujiaqian","45":"cai-haochi-fenliangzu"};
function choose(items,existing,xml,day){
 const recent=existing.slice(-5).map(x=>x.category);
 const rest=items.filter(x=>!existing.some(y=>y.id===x.id));
 const score=x=>{
 const i=Number(x.id.slice(1)),slug=linked[i],q=related[x.id]||x.q;
 let n=100-i*0.55+(x.featured===true?55:0);
 if(slug&&xml.includes('<loc>'+base+slug+'/</loc>'))n-=8;
 if(recent.includes(x.category))n-=22;
 if(/怎么联系|电话|几桌|报价|上门掌勺|档期/.test(q))n+=7;
 if(/年饭|团年|过年/.test(q)&&['12','01','02'].includes(day.slice(5,7)))n+=6;
 if(!existing.length&&i===1)n+=100;
 return n;
 };
 return rest.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id))[0]
}
function relatedTo(item){
 const s=related[item.id];
 if(!s)return null;
 assert(s.length<95&&s.endsWith('？')&&!/禾嫲好|禾妈好|<|>|https?:|\d{7,}/.test(s));return s
}
function normalize(s) {
 return String(s).normalize('NFKC').toLowerCase().replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]*>|&(?:#\d+|\w+);/g,'').replace(/[^\p{L}\p{N}]/gu,'');
}
function corpus(files,history) {
 return [...Object.entries(files).filter(([f])=>f!==page&&/^(?:[a-z0-9-]+\/)*index\.html$/.test(f)).map(([,v])=>normalize(v)),...history.map(x=>normalize(x.q+x.a))];
}
function overlaps(x,texts){
 const title=normalize(x.q),s=normalize(x.a),grams=new Set();
 for(let i=0;i<=s.length-6;i++)grams.add(s.slice(i,i+6));
 return texts.some(t=>{
  if(t.includes(title)||t.includes(s))return true;
  let common=0;for(let g of grams)if(t.includes(g))common++;
  return common>=Math.max(7,grams.size*0.46)
 })
}
function batch(items,existing,files,day){
 if(existing.at(-1)?.date===day)return [];
 const docs=corpus(files,existing),rest=items.filter(x=>!existing.some(y=>y.id===x.id)&&!overlaps(x,docs));
 const targeted=rest.filter(x=>x.featured===true);
 const candidates=targeted.length?targeted:[choose(rest,existing,files[map],day)].filter(Boolean);
 const pack=[];for(const x of candidates){
 if(pack.some(y=>y.category===x.category)||overlaps(x,docs))continue;
 pack.push(x);docs.push(normalize(x.q+x.a))
 }
 return pack
}
function plan(files,day){
 const items=JSON.parse(files[bank]);validate(items);
 let contacts=getContacts(files[source[0]]);for(let file of source.slice(1))assert.deepEqual(getContacts(files[file]),contacts);
 const prev=files[ledger]?JSON.parse(files[ledger]):{history:[]};const history=prev.history;assert(Array.isArray(history));assert.equal(!!files[page],!!files[ledger]);
 if(history.length){assert.equal(prev.digest,sha(files[page]),'网页另有修改，保留现场');assert(history.at(-1).date<=day);assert(new Set(history.map(x=>x.id)).size===history.length);assert(history.every((x,i)=>!i||history[i-1].date<=x.date))}
 const existing=history.map(t=>{let x=items.find(x=>x.id===t.id);assert(x&&sha(JSON.stringify(x))===t.hash,'已发布答案发生变化');return {...x,date:t.date}});
 const picks=batch(items,existing,files,day); const add=picks.length>0;
 for(const next of picks){history.push({id:next.id,date:day,hash:sha(JSON.stringify(next))});existing.push({...next,date:day})}
 assert(existing.length,'没有可发布的新内容，保留现状');
 const latest=existing.at(-1),html=render(existing,contacts);let intro=files[home],xml=files[map],path='/'+folder;
 const hook='<li><a class="text-link" href="/jingmen-liudong-yanxi/">荆门流动酒席</a></li>';
 if(!intro.includes('href="'+path+'"')){assert(intro.includes(hook));intro=intro.replace(hook,hook+'\n            <li><a class="text-link" href="'+path+'">办席问答与订席联系</a></li>')}
 const loc='<loc>'+base+folder+'</loc>';assert(xml.includes('</urlset>'));
 if(!xml.includes(loc))xml=xml.replace('</urlset>','  <url>'+loc+'<lastmod>'+day+'</lastmod></url>\n</urlset>');
 else if(html!==files[page])xml=xml.replace(/<url>[\s\S]*?<\/url>/g,v=>v.includes(loc)?v.replace(/<lastmod>.*?<\/lastmod>/,'<lastmod>'+day+'</lastmod>'):v);
 assert.equal(xml.split(loc).length,2);const record={brand:'禾嫲好',date:latest.date,question:latest.q,relatedQuestion:relatedTo(latest),anchor:latest.id,total:history.length,digest:sha(html),history};
 const write={[home]:intro,[map]:xml,[page]:html,[ledger]:JSON.stringify(record,null,2)+'\n'};
 const changes=allowed.filter(f=>write[f]!==files[f]);return {write,changes,record,contacts,left:items.length-history.length,added:add,count:picks.length,chosen:picks.map(x=>x.id)};
}
function api(p,body,method='POST'){
 const proc=cp.spawnSync('gh',['api','repos/'+repo+'/'+p,...(body?['--method',method,'--input','-']:[])],{encoding:'utf8',timeout:30000,maxBuffer:9000000,windowsHide:true,input:body?JSON.stringify(body):undefined});
 if(proc.status!==0)throw Error('接口 '+p.split('?')[0]+' '+((proc.stderr||'').match(/HTTP \d+|timeout|TLS|connect/i)?.[0]||'无有效回执'));return JSON.parse(proc.stdout)
}
function readMain(){
 const head=api('commits/main'),tree=api('git/trees/'+head.commit.tree.sha+'?recursive=1');assert(!tree.truncated);let files={};
 for(let f of [...allowed,bank,...source]){const entry=tree.tree.find(x=>x.path===f);if(!entry){assert([page,ledger].includes(f));continue}assert(entry.mode==='100644'&&entry.size<1500000);const data=Buffer.from(api('git/blobs/'+entry.sha).content,'base64').toString('utf8');assert.equal(sha(data),entry.sha);files[f]=data}
 const indexed=[...new Set([...files[map].matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(u=>u.startsWith(base)&&u.endsWith('/')).map(u=>u.slice(base.length)+'index.html').filter(p=>/^(?:[a-z0-9-]+\/)*index\.html$/.test(p)))];
 for(const f of indexed){
 if(f===page||files[f]||f.startsWith('chonglou-ai-tools/'))continue;
 const entry=tree.tree.find(x=>x.path===f);assert(entry&&entry.mode==='100644'&&entry.size<1500000,'请先核对站点地图所指的主站页面');
 const text=Buffer.from(api('git/blobs/'+entry.sha).content,'base64').toString('utf8');
 assert.equal(sha(text),entry.sha);files[f]=text;
 }
 console.log('已读取主站页面用于重复检查',corpus(files,[]).length);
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
 let result=[day+' · 荆门流动酒席',v.added?'本批新增并回读 '+v.count+' 个不同问题':'已核对公开问答及订席入口，今天没有重复发布','['+v.record.question+']('+base+folder+'#'+v.record.anchor+')','已公开 '+v.record.total+' 条，待发布 '+v.left+' 条。','首页、站点地图、三页订席资料与三组电话均已回读。',v.record.relatedQuestion||''].join('\n\n');
 fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,result+'\n');console.log(result);if(v.left<=7)console.log('::warning::公开问答余量 '+v.left+' 条，请补入新的已核实内容。')
}
if(require.main===module)main().catch(e=>{console.error('::error::'+String(e.message).replace(/\d{7,}/g,'…').slice(0,185));process.exitCode=1});
module.exports={batch,overlaps,normalize,corpus,sha,getContacts,render,plan,source,ledger,bank,home,map,page,allowed,validate,base,folder};
