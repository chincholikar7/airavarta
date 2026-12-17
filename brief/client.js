/* The client's side: reads the brief from the link, asks the questions, makes the PDF. */
{
const B=window.Brief,{esc,em,today,day,WOODS,TEX,TMP}=B;
const PREVIEW=new URLSearchParams(location.search).has('preview')&&window.top!==window.self;
const $=s=>document.querySelector(s),room=$('#room'),q=$('#q');
const fresh=()=>({a:{},note:'',noteSent:'',hist:[],st:{},at:-1});
let C=null,X=null,S=fresh(),alt=null,ready=null,edit=false,fill=false,before=null,demo=0,timer=0,wait=0,pt=0,flash='';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const canFiles=()=>{try{return matchMedia('(pointer:coarse)').matches&&navigator.canShare({files:[new File(['x'],'x.pdf',{type:'application/pdf'})]})}catch(e){return false}};
/* ---- kept on this device, one slot per client ---- */
const slot=id=>'avb:'+id;
const save=()=>{if(PREVIEW||!C)return;try{localStorage.setItem(slot(C.id),JSON.stringify({c:B.compact(C),s:S}))}catch(e){}};
const load=id=>{try{const d=JSON.parse(localStorage.getItem(slot(id)));if(!d||!d.s||!d.s.a||!Array.isArray(d.s.hist))return null;return{c:B.expand(d.c),s:{...fresh(),...d.s}}}catch(e){return null}};
/* ---- versions ---- */
const last=()=>S.hist[S.hist.length-1];
const draft=()=>({d:today(),a:JSON.parse(JSON.stringify(S.a)),x:Object.keys(S.st).filter(u=>S.st[u]).map(Number),w:S.hist.length?(last().w?1:0)^(S.note.trim()!=S.noteSent.trim()?1:0):0});
const changes=()=>S.hist.length?X.vdiff(last(),draft()):[];
const bundle=()=>!S.hist.length||changes().length?[...S.hist,draft()]:S.hist;
const commit=h=>{S.hist=h;S.noteSent=S.note};
const file=t=>t.replace(/[\\/:*?"<>|#%&'’]+/g,' ').replace(/\s+/g,' ').trim();
const pdfName=h=>file(X.short+' '+X.place+' brief R'+(h.length-1)+' - '+day(h[h.length-1].d))+'.pdf';
/* ---- the drawn room ---- */
{const d=room.querySelector('defs');d.insertAdjacentHTML('beforeend',TEX.map((t,i)=>'<pattern id="m'+i+'" width="'+t[2]+'" height="'+t[3]+'" patternUnits="userSpaceOnUse" patternTransform="scale('+(i==8?1.5:i==7||i==9||i==10||i==11?1.25:1.1)+')"><rect width="'+t[2]+'" height="'+t[3]+'" fill="'+t[1]+'"/>'+t[4].replace(/§/g,'m'+i)+'</pattern>').join(''))}
/* wall materials share the wall behind the sofa: one takes it all, more are set side by side like a real feature wall */
const WALLS=[1,9,10,11,7],ZONES=[[],[[244,462]],[[336,278],[244,92],[614,92]],[[336,278],[244,92],[614,92]],[[336,278],[244,92],[614,92]]];
let shownWall='';const feature=a=>{const m=(a.tex||[]).filter(i=>WALLS.includes(i)),k=m.join();if(k==shownWall)return;shownWall=k;const z=ZONES[Math.min(m.length,3)],use=m.length==2?[m[0],m[1],m[1]]:m;$('#feature').innerHTML=z.map(([x,w],i)=>'<rect class="s" x="'+x+'" y="26" width="'+w+'" height="546" fill="url(#m'+use[i]+')"/>').join('')};
const on=(sel,f)=>room.querySelectorAll(sel).forEach(e=>e.classList.toggle('on',!!f(e)));
const palOf=a=>a.pal!=null&&X.pals[a.pal]?X.pals[a.pal].p:TMP[a.temp!=null?a.temp:2];
const paint=a=>{const f=a.feel||[],pl=a.pal!=null&&X.pals[a.pal],p=pl?pl.p:a.temp!=null?TMP[a.temp]:null,line=!p,t=pl?pl.g:a.temp,w=a.wood!=null?WOODS[a.wood]:null,set=(k,v)=>v?room.style.setProperty('--'+k,v):room.style.removeProperty('--'+k);
 ['wall','wall2','sofa','chair','c1','c2','rug','curt'].forEach((k,i)=>set(k,p&&p[i+1]));
 set('wood',w?w[1]:p&&['#E6D5BA','#DCDCD6','#E2D9C9'][t]);set('wood2',w?w[2]:p&&['#D6C2A2','#CACBC6','#D2C7B5'][t]);
 set('floor',p&&['#D9C4A6','#CBD0D2','#D7D0C4'][t]);set('metal',p&&['#C39350','#A7AFB2','#C39350'][t]);set('leaf',p&&(pl?'#6E8A6A':'#B9C7B0'));
 set('panel',f.length?[p&&p[2],w?w[1]:p&&['#E6D5BA','#DCDCD6','#E2D9C9'][t],p&&p[2],p&&p[2],p&&p[1],line?'#CFC5B4':'#45423D'][f[0]]:p&&p[2]);
 const l=a.light;set('sky',l==0?'#F1C08A':l==2?'#2B3D55':p?'#CFE3EA':null);set('bld',l==0?'#D9A06C':l==2?'#1E2C40':p?'#B7CDD6':null);
 const amb=$('#amb'),gl=$('#glow');amb.setAttribute('fill',l==0?'#F2C07C':'#8A7370');amb.style.opacity=l==0?.3:l==2?.85:0;gl.setAttribute('fill',l==1?'#FFFFFF':'#FFD690');gl.style.opacity=l==null?0:l==1?.75:.9;
 const d=f[1]!=null?f[1]:f[0],st=a.store||(a.storeb||[]).map(i=>[2,3,0,3,6,6,5,6,5,2][i]);
 on('[data-p]',e=>f.length&&+e.dataset.p==f[0]);on('[data-d]',e=>f.length&&+e.dataset.d==d);on('[data-s]',e=>st.includes(+e.dataset.s));on('[data-x]',e=>(a.tex||[]).includes(+e.dataset.x));feature(a);
 on('#diya',()=>a.pooja===0||a.pooja===1);on('#shine',()=>a.shine>0);on('#toys',()=>a.kids>0);on('#stool',()=>a.elders>0);const al=a.also||[];on('#cat',()=>al.includes(0));on('#laptop',()=>al.includes(1)||a.size!=null);on('#cups',()=>al.includes(2)||(a.vis||[]).length>0);
 const rf=(a.refs||[]).map(i=>i==60?X.rooms.length:X.rooms.findIndex(r=>r.u==i)).filter(i=>i>=0);on('#frames rect',e=>rf.includes([...e.parentNode.children].indexOf(e)))};
const DEMO=[{feel:[1],pal:0,temp:0,wood:1,light:0,store:[2,5]},{feel:[0,4],pal:5,temp:1,wood:0,light:1,store:[2]},{feel:[2],pal:1,temp:0,wood:2,light:2,store:[2,6]},{feel:[5],pal:4,temp:1,wood:2,light:2,store:[2]},{feel:[3],pal:10,temp:2,wood:3,light:0,store:[2,0]}];
/* ---- swatches ---- */
let uid=0;const tex=i=>{const t=TEX[i],d='tx'+(++uid);return'<svg aria-hidden="true"><defs><pattern id="'+d+'" width="'+t[2]+'" height="'+t[3]+'" patternUnits="userSpaceOnUse">'+t[4].replace(/§/g,d)+'</pattern></defs><rect width="100%" height="100%" fill="'+t[1]+'"/><rect width="100%" height="100%" fill="url(#'+d+')"/></svg>'};
const grain=i=>{const w=WOODS[i];return'<svg viewBox="0 0 160 40" preserveAspectRatio="none" aria-hidden="true"><rect width="160" height="40" fill="'+w[1]+'"/>'+(i==3?'':'<path d="M0 8c40-6 80 6 160 0M0 17c50 5 90-6 160 2M0 27c30-4 100 6 160-1M0 35c60 4 90-3 160 1" fill="none" stroke="'+w[2]+'" stroke-width="1.6"/>')+'</svg>'};
const lightSvg=a=>{const l=a.light,glow=l==1?'#FFFFFF':'#FFD27F';return'<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><rect width="300" height="130" fill="'+palOf(a)[1]+'"/>'+(l==2?'<rect width="300" height="130" fill="#3A2C2C" fill-opacity=".62"/>':l==0?'<rect width="300" height="130" fill="#E8A552" fill-opacity=".28"/>':'')+'<g fill="'+glow+'"><path fill-opacity="'+(l==1?.6:.5)+'" d="M66 34h28l44 96H22zM206 34h28l44 96h-116z"/><path d="M0 0h300v5H0z"/></g><path d="M80 5v18M220 5v18" stroke="#1B211E" stroke-width="2"/><path d="M62 36c0-18 36-18 36 0zM202 36c0-18 36-18 36 0z" fill="#B8894D" stroke="#1B211E" stroke-width="2"/></svg>'};
/* ---- one question ---- */
const TCOL=[['#EBDCC6','#DDBFA0','#B4573A','#8C6A45'],['#E1E6E8','#8FA6B5','#6E8870','#2F4A60'],['#EEEAE2','#D8D1C5','#B7AC9B','#8E8374']];
const list=g=>{let o=g.o.filter(x=>!x.off||[].concat(S.a[g.k]==null?[]:S.a[g.k]).includes(x.i));if(g.c=='pal'){const t=S.a.temp,f=o.filter(x=>t!=null?X.pals[x.i].g==t:true);o=t!=null&&f.length?f:t!=null?o:o.filter((x,n,l)=>l.filter((y,m)=>m<n&&X.pals[y.i].g==X.pals[x.i].g).length<2)}return o};
const opt=(g,o)=>{const v=S.a[g.k],i=o.i,sel=Array.isArray(v)?v.includes(i):v===i,t=esc(o.t),no=g.t=='pick'&&sel&&g.max>1?'<span class="no">'+(v.indexOf(i)+1)+'</span>':'',at='data-k="'+g.k+'" data-i="'+i+'" id="o-'+g.k+'-'+i+'" aria-pressed="'+sel+'"',sm=o.s?'<small>'+esc(o.s)+'</small>':'';
 if(g.c=='pal'||(g.c=='temp'&&TCOL[i])){const p=g.c=='pal'?X.pals[i].p:null,c=p?[p[1],p[2],p[3],p[4],p[6]]:TCOL[i];return'<button class="o sw" '+at+'><i>'+c.map(x=>'<u style="background:'+x+'"></u>').join('')+'</i><span>'+t+sm+'</span></button>'}
 if(g.c=='tex'&&TEX[i])return'<button class="o wd tx" '+at+'>'+tex(i)+'<span>'+t+sm+'</span>'+no+'</button>';
 if(g.c=='wood'&&WOODS[i])return'<button class="o wd" '+at+'>'+grain(i)+'<span>'+t+'</span></button>';
 return'<button class="o'+(g.x===i?' x':'')+(g.t=='pick'?' pk':'')+'" '+at+'>'+t+sm+no+'</button>'};
const group=g=>{if(!X.vis(g,S.a))return'';if(g.t=='num')return'<div class="step"><span>'+esc(g.l)+'</span><button data-n="'+g.k+'" data-by="-1" id="m-'+g.k+'" aria-label="Fewer: '+esc(g.l)+'">\u2212</button><output id="v-'+g.k+'">'+(S.a[g.k]||0)+'</output><button data-n="'+g.k+'" data-by="1" id="p-'+g.k+'" aria-label="More: '+esc(g.l)+'">+</button></div>';
 const l=list(g),long=l.some(o=>o.t.length>16),cls=(g.c=='three'||g.c=='temp')&&l.length==3?'three':g.c=='one'?'one':g.c=='never'?'never':'';
 return'<div class="grp" id="g-'+g.k+'">'+(g.n?'<strong>'+esc(g.n)+(g.s?'<span>'+esc(g.s)+'</span>':'')+'</strong>':'')+'<div class="opts '+(cls=='three'&&long&&g.c!='temp'?'one':cls)+'" role="group" aria-label="'+esc(g.n||g.l)+'">'+l.map(o=>opt(g,o)).join('')+'</div></div>'};
const done=x=>x.g.some(g=>X.val(g,S.a)),all=x=>x.g.every(g=>!X.vis(g,S.a)||X.val(g,S.a));
const wa=t=>'https://wa.me/?text='+encodeURIComponent(t);
const refText=()=>{const g=X.find('refs'),v=(S.a.refs||[]).filter(i=>i!=61).map(i=>(g.o.find(o=>o.i==i)||{}).t).filter(Boolean);return'Reference pictures for our '+X.place+(v.length?': '+v.join(', '):'')+'. Sending them here, with the room name under each one.'};
const extra=x=>x.id=='refs'?'<div class="how"><p>Send them to our WhatsApp group with the room name under each picture. Two or three per room is plenty, and one you dislike helps too.</p><a class="btn line" id="reflink" target="_blank" rel="noopener" href="'+esc(wa(refText()))+'">Open WhatsApp</a></div>':x.id=='work'?'<label for="note">Anything else we should know?<span>Optional. A story, a worry, a must-have.</span><textarea id="note" maxlength="400"></textarea></label>':'';
const left=()=>X.Q.map((x,i)=>i).filter(i=>!done(X.Q[i]));
const nextText=x=>edit?'Done':fill?(left().some(i=>i>S.at)?'Next':'See the brief'):S.at==X.N-1?'See '+(C.who==0?'my':'our')+' brief':done(x)?'Next':'Skip';
const prog=n=>{const e=$('#prog'),w=X&&X.N?n/X.N*100:0;e.querySelector('i').style.width=w+'%';e.querySelectorAll('b')[1].style.left=w+'%';e.setAttribute('aria-valuemax',X?X.N:1);e.setAttribute('aria-valuenow',n)};
const step=()=>{const x=X.Q[S.at];document.body.className=x.id=='tex'?'live small':x.live?'live':['family','team','store','storeb','pooja','refs'].includes(x.id)?'live small':'nopic';
 $('#count').textContent=edit?'Changing one answer':fill?'Questions left':x.ch+', '+(S.at+1)+' of '+X.N;prog(S.at+1);q.className='';
 q.innerHTML='<h2 tabindex="-1">'+em(x.h)+'</h2><p class="help">'+esc(x.p)+'</p><div id="groups">'+x.g.map(group).join('')+'</div>'+extra(x)+'<nav><button class="txt" id="back">'+(edit?'Cancel':'Back')+'</button><button class="btn" id="next">'+nextText(x)+'</button></nav>';
 const n=$('#note');if(n)n.value=S.note;paint(S.a)};
/* ---- the finished brief ---- */
const words=(ks,a)=>ks.map(k=>X.val(X.find(k),a)).filter(Boolean).join(', ');
const cap=(l,v)=>'<figcaption><strong>'+l+'</strong>'+esc(v||'We\u2019ll suggest this one')+'</figcaption>';
const board=a=>{const p=palOf(a),mats=[a.wood!=null?grain(a.wood):'',...(a.tex||[]).filter(i=>TEX[i]).map(tex)].filter(Boolean),lit=!!X.find('light');
 return'<div class="sec"><h3>Next, your mood <em>boards</em></h3><p class="note">We turn your answers into '+(lit?'three':'two')+' boards for you to finalise. This is where they start.</p><div class="board"><figure><div class="chips">'+[1,2,3,5,6].map(i=>'<u style="background:'+p[i]+'"></u>').join('')+'</div>'+cap('Colour palettes',words(['temp','pal'],a))+'</figure><figure><div class="mats">'+(mats.join('')||tex(2))+'</div>'+cap('Materials and textures',words(['wood','shine','tex'],a))+'</figure>'+(lit?'<figure>'+lightSvg(a)+cap('Lighting mood',words(['light'],a))+'</figure>':'')+'</div></div>'};
const stageText=s=>s.ks.map(k=>{const g=X.find(k),t=X.val(g,S.a);return t&&(s.final?t:g.l+': '+t)}).filter(Boolean).join(s.final?', ':'. ');
const brief=()=>{const ch=changes(),sent=S.hist.length>0,h=bundle(),r=h.length-1,todo=!sent||ch.length;document.body.className='';$('#count').textContent=sent?'Brief R'+(S.hist.length-1):'Your brief';prog(X.N);q.className='brief';
 const miss=left().length,tk=X.talk(S.a),revs=S.hist.map((v,i)=>({v,i,c:i&&!S.hist[i-1].gap?X.vdiff(S.hist[i-1],v):null})).filter(x=>!x.v.gap).reverse(),btn=(id,t,c)=>'<button class="'+c+'" '+id+'>'+(canFiles()?t:'Download the PDF')+'</button>';
 q.innerHTML=(alt?'<div class="bar"><p>This brief came from the PDF. There are other answers saved on this device.</p><button class="txt" id="usealt">Open the ones saved here</button></div>':'')
 +'<h1>Your '+esc(X.place)+' <em>brief</em></h1><p class="help">'+(sent?'Come back here any time before handover. Change an answer and share the new PDF with the group.':'Have a look. If it sounds like you, share the PDF with our WhatsApp group.')+'</p>'
 +'<div class="tb"><div><span>Client</span>'+esc(C.n||'\u2013')+'</div><div><span>Project</span>'+esc(C.job||B.SCOPES[C.sc])+'</div><div><span>Property</span>'+esc(X.props)+'</div><div><span>Version</span>'+(todo?'R'+r+', not shared yet':'R'+r+', '+day(last().d))+'</div></div>'
 +'<div class="send">'+(ch.length?'<p><strong>'+ch.length+(ch.length==1?' change':' changes')+' since R'+(S.hist.length-1)+'</strong></p><p class="note">'+ch.map(esc).join('<br>')+'</p>':'')
 +btn('id="pdf"',todo&&sent?'Share PDF R'+r+' on WhatsApp':'Share the PDF on WhatsApp','btn')+'<p class="note"><strong>'+esc(pdfName(h))+'</strong></p><p class="note" id="sendnote" role="status">'+esc(flash||(canFiles()?'Pick WhatsApp, then our project group.':'Save the PDF, then drop it in our WhatsApp group.'))+'</p></div>'
 +(miss&&miss<X.N?'<div class="bar"><p>'+miss+(miss==1?' question is':' questions are')+' not answered yet.</p><button class="txt" id="fill">Answer '+(miss==1?'it':'them')+' now</button></div>':'')
 +board(S.a)
 +(tk.length?'<div class="sec"><h3>To talk about</h3><ul class="talk">'+tk.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>':'')
 +(X.stages.length?'<div class="sec"><h3>With you until <em>handover</em></h3><p class="note">Mood boards come first, then drawings and site. At each stage, hold our work against your answers. '+X.happy+', tap once.</p><div>'+X.stages.map(s=>'<div class="stage"><strong>'+esc(s.t)+'</strong><p>'+esc(stageText(s)||'Check it against your answers')+'</p><button data-st="'+s.u+'" id="st-'+s.u+'" aria-pressed="'+!!S.st[s.u]+'">'+(S.st[s.u]?(s.final?'Final, ':'Matches, ')+day(S.st[s.u]).replace(/ \d{4}$/,''):s.final?'Mark as final':'It matches')+'</button>'+(S.st[s.u]&&!(S.hist.length&&last().x.includes(s.u))?btn('data-share','Share the updated PDF with the group','txt'):'')+'</div>').join('')+'</div></div>':'')
 +[...new Set(X.Q.map(x=>x.ch))].map(c=>'<div class="sec"><h3>'+esc(c)+'</h3><dl class="rows">'+X.Q.map((x,i)=>{if(x.ch!=c)return'';const w=X.rows(x,S.a),l=w.length?w:[[x.g[0].l,'Not answered']];return l.map(([k,v],j)=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>'+(j?'':'<button class="txt" data-edit="'+i+'" aria-label="Change '+esc(k)+'">Change</button>')+'</div>').join('')}).join('')+(X.Q.find(x=>x.id=='work')&&c=='Working together'&&S.note.trim()?'<div><dt>Note</dt><dd>'+esc(S.note)+'</dd></div>':'')+'</dl></div>').join('')
 +(revs.length?'<div class="sec"><h3>Versions</h3><ul class="rev">'+revs.map(x=>'<li><strong>R'+x.i+'</strong>, '+day(x.v.d)+'<span>'+(x.c?x.c.map(esc).join('<br>'):x.i?'Changes are listed in the earlier PDFs':'First brief')+'</span></li>').join('')+'</ul></div>':'')
 +'<div class="sec"><button class="txt" id="haveone">Open this brief on another phone</button></div><p class="sign">Measure twice. <em>Live once.</em></p>';
 paint(S.a);if(!PREVIEW){clearTimeout(pt);pt=setTimeout(()=>{if(S.at>=X.N&&q.className=='brief')prep().catch(()=>{})},900)}};
/* ---- welcome, paste, missing ---- */
const welcome=()=>{document.body.className='';q.className='welcome';$('#count').textContent=X.label+(X.b?'':' interiors');prog(0);const has=Object.keys(S.a).length;
 q.innerHTML='<h1>'+em(X.title)+'</h1>'+X.welcome.map(p=>'<p>'+esc(p)+'</p>').join('')+'<p class="by">'+esc(X.by)+', '+esc(B.STUDIO.firm)+'</p><div class="facts"><span><strong>'+X.N+' question'+(X.N==1?'':'s')+'</strong>mostly one tap</span><span><strong>About '+X.mins+' min</strong>start to finish</span><span><strong>One brief</strong>until handover</span></div><button class="txt" id="haveone">'+(C.who==0?'I':'We')+' already have a brief, open it</button><div class="go"><button class="btn" id="start">'+(has?'Carry on where you left':X.Q[0]&&X.Q[0].id=='feel'?'Start with how it feels':'Start')+'</button></div>';
 stop();if(has){paint(S.a);return}paint(DEMO[demo=0]);if(!calm)timer=setInterval(()=>{demo=(demo+1)%DEMO.length;paint(DEMO[demo])},2800)};
const stop=()=>{clearInterval(timer);timer=0};
const paste=()=>{document.body.className='nopic';$('#count').textContent='Open a brief';q.className='';q.innerHTML='<h2 tabindex="-1">Open your <em>brief</em></h2><p class="help">Open the latest PDF in our WhatsApp group and tap \u201COpen or change this brief online\u201D on the first page. If that doesn\u2019t work, copy that link and paste it here.</p><textarea id="pasted" aria-label="Brief link"></textarea><p class="note" id="pnote" role="status"></p><nav>'+(C?'<button class="txt" id="pback">Back</button>':'<span></span>')+'<button class="btn" id="popen">Open brief</button></nav>'};
const missing=bad=>{document.body.className='';q.className='welcome';$('#count').textContent='';q.innerHTML='<h1>Your home <em>brief</em></h1><p>'+(bad?'This link is cut short, so we can\u2019t open your brief. Please tap the full link in our WhatsApp message, or ask us to send it again.':'This page opens from the link we send you on WhatsApp. Please tap that link, or ask us to send it again.')+'</p><p class="by">'+esc(B.STUDIO.firm)+', '+esc(B.STUDIO.ph)+'</p><button class="txt" id="haveone">I have a brief link to paste</button>';X=X||B.make(B.blank());paint(DEMO[0])};
const show=top=>{stop();if(S.at<X.N)flash='';S.at<0?welcome():S.at>=X.N?brief():step();save();if(top){scrollTo(0,0);const h=q.querySelector('h1,h2');if(h&&!PREVIEW){h.tabIndex=-1;h.focus({preventScroll:true})}}};
const go=n=>{S.at=Math.max(-1,Math.min(X.N,n));show(true)};
const stay=()=>{const y=scrollY;show();scrollTo(0,y)};
/* patch the open step without rebuilding what is being used */
const refresh=()=>{const x=X.Q[S.at];for(const g of x.g){const el=$('#g-'+g.k);if(!X.vis(g,S.a)){if(el)el.remove();continue}if(g.t=='num'){$('#v-'+g.k).textContent=S.a[g.k]||0;continue}if(!el){const i=x.g.indexOf(g),nx=x.g.slice(i+1).map(h=>$('#g-'+h.k)).find(Boolean);if(nx)nx.insertAdjacentHTML('beforebegin',group(g));else $('#groups').insertAdjacentHTML('beforeend',group(g));continue}
 el.querySelectorAll('.o').forEach(b=>{const i=+b.dataset.i,v=S.a[g.k],s=Array.isArray(v)?v.includes(i):v===i;b.setAttribute('aria-pressed',s);const no=b.querySelector('.no');if(no)no.remove();if(s&&g.t=='pick'&&g.max>1)b.insertAdjacentHTML('beforeend','<span class="no">'+(v.indexOf(i)+1)+'</span>')})}
 $('#next').textContent=nextText(x);const rl=$('#reflink');if(rl)rl.href=wa(refText());paint(S.a);save()};
q.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const a=S.a;
 if(b.dataset.k){const g=X.find(b.dataset.k),i=+b.dataset.i,x=X.Q[S.at],was=all(x);clearTimeout(wait);
  if(g.t=='one')a[g.k]=a[g.k]===i&&!x.auto?undefined:i;
  else{let v=[...(a[g.k]||[])];if(v.includes(i))v=v.filter(n=>n!=i);else if(g.x===i)v=[i];else{v=v.filter(n=>n!==g.x);if(v.length>=(g.max||99))v.pop();v.push(i)}if(g.t=='multi')v.sort((m,n)=>m-n);a[g.k]=v.length?v:undefined}
  if(a[g.k]===undefined)delete a[g.k];
  if(g.k=='temp'&&a.pal!=null&&X.pals[a.pal]&&X.pals[a.pal].g!=a.temp)delete a.pal;
  refresh();if(x.auto&&!edit&&!was&&all(x)){const at=S.at;wait=setTimeout(()=>{if(S.at==at)$('#next').click()},900)}
  if(x.id=='rooms'&&a[g.k]&&a[g.k].length==1){const n=x.g[x.g.indexOf(g)+1],el=n&&!a[n.k]&&$('#g-'+n.k);if(el)el.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})}
  return}
 if(b.dataset.n){const k=b.dataset.n,n=Math.max(0,Math.min(9,(a[k]||0)+ +b.dataset.by));if(n)a[k]=n;else delete a[k];if(!a.kids)delete a.ages;if(!a.elders)delete a.stay;return refresh()}
 if(b.dataset.edit!=null){before=JSON.stringify([S.a,S.note]);edit=true;flash='';return go(+b.dataset.edit)}
 if(b.id=='pdf'||b.dataset.share!=null){if(PREVIEW){$('#sendnote').textContent='This is a preview. The PDF is made on the client\u2019s phone.';return}return void sharePdf(b)}
 if(b.dataset.st!=null){const u=+b.dataset.st;if(S.st[u])delete S.st[u];else S.st[u]=today();flash='';stay();$('#st-'+u).focus({preventScroll:true});return}
 switch(b.id){
 case'start':{const f=X.Q.findIndex(x=>!done(x));return go(Object.keys(a).length?(f<0?X.N:f):0)}
 case'next':clearTimeout(wait);if(edit&&X.Q[S.at].id=='temp'&&a.pal==null&&X.Q[S.at+1]&&X.Q[S.at+1].id=='pal')return go(S.at+1);if(edit){edit=false;return go(X.N)}if(fill){const n=left().find(i=>i>S.at);if(n==null)fill=false;return go(n==null?X.N:n)}return go(S.at+1);
 case'back':clearTimeout(wait);if(edit){[S.a,S.note]=JSON.parse(before);edit=false;return go(X.N)}if(fill){fill=false;return go(X.N)}return go(S.at-1);
 case'fill':fill=true;return go(left()[0]);
 case'usealt':S=alt;alt=null;S.at=X.N;return show(true);
 case'haveone':stop();return paste();
 case'pback':return show(true);
 case'popen':{const t=$('#pasted').value,n=/avn1-/.test(t);if(n&&/\/brief\/neve\//.test(t)){location.href=t.match(/https?:\S+/)[0];return}if(!B.parse(t)){$('#pnote').textContent='We couldn\u2019t find a brief in that link. Copy the whole link from the latest PDF.';return}const h='#'+t.match(/b[12]\.[\w.~-]+/)[0];if(location.hash==h)open(h);else location.hash=h;return}}});
q.addEventListener('input',e=>{if(e.target.id=='note'){S.note=e.target.value;save()}});
/* ---- the signature PDF, drawn ahead of the tap so the phone's share sheet opens at once ---- */
const script=src=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>no(new Error('load'));document.head.append(e)});
let kit=null;const pdfKit=()=>kit||(kit=script('lib/jspdf-4.2.1.umd.min.js').then(()=>script('pdf.js?v=4')).catch(e=>{kit=null;throw e}));
const raster=(svg,w,h,k)=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>{const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext('2d');x.fillStyle='#EFE8DC';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.92))};m.onerror=()=>no(new Error('image'));m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
const sized=(svg,w,h)=>svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" '+(svg.includes('viewBox')?'':'viewBox="0 0 '+w+' '+h+'" '));
const roomSvg=()=>{const c=room.cloneNode(true),A=[...room.querySelectorAll('*')],Z=[...c.querySelectorAll('*')];A.forEach((e,i)=>{const o=getComputedStyle(e);if(e.closest('defs'))return;for(const k of['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-linejoin','stroke-linecap','opacity','mix-blend-mode'])Z[i].style.setProperty(k,o.getPropertyValue(k).replace(/url\("?[^#"]*(#[^")]+)"?\)/,'url($1)'));Z[i].style.transition='none'});c.querySelectorAll('.dim,.dimt').forEach(e=>e.remove());c.removeAttribute('style');c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('viewBox','0 0 900 600');c.setAttribute('width',900);c.setAttribute('height',600);return new XMLSerializer().serializeToString(c)};
const makePdf=async h=>{await pdfKit();const a=S.a,r=h.length-1,p=palOf(a),W=507.28,names=[...(a.wood!=null?[[WOODS[a.wood][0],grain(a.wood)]]:[]),...(a.tex||[]).filter(i=>TEX[i]).map(i=>[TEX[i][0],tex(i)])],w=(W-8*(names.length-1))/(names.length||1),mats=[],note=S.note.trim().replace(/\s+/g,' ');
 for(const[n,g]of names)mats.push([n,await raster(sized(g,Math.round(w),142),w,142,3)]);
 const revs=h.map((v,i)=>v.gap?null:['R'+i+', '+day(v.d),i&&!h[i-1].gap?X.vdiff(h[i-1],v).join('; '):i?'Changes are listed in the earlier PDFs':'First brief']).filter(Boolean).reverse();
 return window.makeBriefPdf({tag:B.STUDIO.tag,title:'Your '+X.place+' *brief*',doc:X.place[0].toUpperCase()+X.place.slice(1)+' brief',client:X.name,cells:[['Client',C.n||'\u2013'],['Project',C.job||B.SCOPES[C.sc]],['Property',X.props],['Version','R'+r+', '+day(h[r].d)]],job:C.job,foot:X.by+', '+B.STUDIO.firm+', '+X.ph,intro:'What '+X.name+' told us about '+(X.b?'the space they need':'how '+(C.who==0?'':'they want')+(C.who==0?'this home should feel':' to live'))+'. Every mood board, drawing and material starts from this sheet.',happy:X.happy,rev:r,changed:r&&!h[r-1].gap?X.vdiff(h[r-1],h[r]):[],date:day(h[r].d),room:await raster(roomSvg(),900,600,2),
  palette:words(['temp','pal'],a),materials:words(['wood','shine','tex'],a),lighting:X.find('light')?words(['light'],a):null,swatches:[['Walls',p[1]],['Panelling',p[2]],['Sofa',p[3]],['Accent',p[5]],['Cushions',p[6]]],mats,light:await raster(sized(lightSvg(a),W,142),W,142,3),talk:X.talk(a),
  chapters:[...new Set(X.Q.map(x=>x.ch))].map(c=>[c,[...X.Q.filter(x=>x.ch==c).flatMap(x=>X.rows(x,a)),...(c=='Working together'&&note?[['Note',note]]:[])]]),link:B.link(C,{...S,hist:h}),stages:X.stages.map(s=>[s.t,stageText(s),S.st[s.u]?day(S.st[s.u]):'']),revs})};
const stamp=()=>JSON.stringify([C.v,S.a,S.note,S.st,S.hist.length,today()]);
const prep=()=>{const k=stamp();if(ready&&ready.k==k)return ready.p;const x={k,h:bundle(),f:null};ready=x;x.p=makePdf(x.h).then(b=>{x.f=new File([b],pdfName(x.h),{type:'application/pdf'});return x});x.p.catch(()=>{if(ready==x)ready=null});return x.p};
const sharePdf=async b=>{const t=b.textContent,say=m=>{const e=$('#sendnote');if(e)e.textContent=m};let x=ready&&ready.k==stamp()&&ready.f?ready:null;
 if(!x){b.disabled=true;b.textContent='Making the PDF\u2026';try{x=await prep()}catch(e){say('The PDF could not be made. Check your connection and try again.');return}finally{b.disabled=false;b.textContent=t}}
 const sent=w=>{commit(x.h);flash=w;stay()},r=x.h.length-1;
 if(canFiles()){try{await navigator.share({files:[x.f],title:x.f.name})}catch(e){if(e.name=='AbortError')return say('Not shared yet. Tap again when you are ready.');if(e.name=='NotAllowedError'){b.textContent='PDF ready, tap to share';return}return keep()}return sent('PDF R'+r+' shared.')}
 keep();function keep(){const u=URL.createObjectURL(x.f),l=document.createElement('a');l.href=u;l.download=x.f.name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);sent('PDF R'+r+' saved. Drop it in our WhatsApp group.')}};
/* ---- opening a link ---- */
const open=t=>{const p=B.parse(t);if(!p||!p.c)return missing(/b[12]\./.test(t));const held=load(p.c.id),mine=held&&held.s;
 C=held&&held.c&&held.c.v>p.c.v?held.c:p.c;X=B.make(C);alt=null;edit=fill=false;ready=null;S=mine||fresh();document.title=(C.n?C.n+', ':'')+X.place+' brief';
 const o=p.state;if(o){o.at=X.N;const has=mine&&(mine.hist.length||Object.keys(mine.a).length),n=o.hist.length-1;
  if(has&&mine.hist[n]&&X.same(mine.hist[n],o.hist[n]))S.at=X.N;/* this device already has it, or something newer */
  else{const l=has&&last(),follows=l&&!changes().length&&o.hist.some(h=>X.same(h,l));alt=has&&!follows?mine:null;S=o}}
 if(S.at>X.N)S.at=X.N;show(true)};
if(PREVIEW){addEventListener('message',e=>{if(e.origin!=location.origin||!e.data||!e.data.brief)return;const c=B.expand(e.data.brief);if(!c)return;const id=X&&X.Q[S.at]&&X.Q[S.at].id,end=X&&S.at>=X.N,y=scrollY;C=c;X=B.make(C);edit=false;alt=null;
  if(e.data.go!=null){const i=X.Q.findIndex(x=>x.id==e.data.go);S.at=e.data.go=='start'?-1:e.data.go=='end'?X.N:i>=0?i:S.at;show(true)}else{const i=X.Q.findIndex(x=>x.id==id);S.at=end?X.N:id?(i>=0?i:Math.min(S.at,X.N)):-1;show();scrollTo(0,y)}});
 X=B.make(B.blank());parent.postMessage({briefReady:1},location.origin)}
else{addEventListener('hashchange',()=>open(location.hash));open(location.hash)}
}
