'use strict';
const $=id=>document.getElementById(id), C=DATA.catalog, grant=C.find(x=>x.slug.startsWith('sbir-'));
const repo='https://github.com/earino/', blob=repo+'factory-'+grant.slug+'/blob/'+grant.version+'/', study=repo+'factory-prospective-study/tree/9b184d98317cb697021fcb9d3776739a60b30f01/';
const sourceURL='https://data.www.sbir.gov/mod_awarddatapublic_no_abstract/award_data_no_abstract.csv';
const chapters=['The collection','One firm','At my laptop','Night Shift','Across the counter','The missing firm','The collection returns'];
const beats=[['First release','Print the collection','Three subjects','Follow the grants'],['Two award records','First Phase I','Four fiscal years','One prediction row'],['The fix','The revert','Scout makes the repair','Telegram'],['Replay'],['Full collection','Production window','Consumer cohort','Default reference','Tuned reference'],['The target','Later award','Selection filter','The missing row','The review'],['One row','One release','All 35 releases']];
const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(label,url)=>'<a target="_blank" rel="noopener" href="'+html(url)+'">'+html(label)+' ↗</a>';
const btn=(label,action)=>'<button data-action="'+html(action)+'">'+html(label)+'</button>';
const icon=x=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+glyph(x)+'"/></svg>';
const key='ceu-jamboree-fieldbook-v1';let s=0,b=0,night={},printN=1,timer,priorFocus,catalogQuery='',returnCatalog=false,restoreLens=null;
const clamp=(n,k)=>Math.min(k-1,Math.max(0,Number.isFinite(+n)?Math.floor(+n):0));
try{const v=JSON.parse(localStorage.getItem(key)||'{}');s=clamp(v.s,7);b=clamp(v.b,beats[s].length);night=v.night||{};catalogQuery=v.catalogQuery||'';returnCatalog=!!v.returnCatalog;printN=clamp(v.printN||1,C.length+1);restoreLens=v.lens||null}catch{}
const hash=location.hash.match(/^#(\d+)\.(\d+)$/);
if(hash){const ns=clamp(hash[1]-1,7),nb=clamp(hash[2]-1,beats[ns].length);if(ns!==s||nb!==b)restoreLens=null;s=ns;b=nb}
let activeLens=null;
function save(){try{localStorage.setItem(key,JSON.stringify({s,b,night,printN,catalogQuery,returnCatalog,lens:activeLens}));history.replaceState(null,'','#'+(s+1)+'.'+(b+1))}catch{}}
function nightMsg(op,more={}){$('floor').contentWindow?.postMessage({talk:'ceu-edition',op,...more},'*')}
function go(ns,nb=0){clearInterval(timer);if(s===3)nightMsg('suspend');s=clamp(ns,7);b=clamp(nb,beats[s].length);render();if(s===0&&b===1)printCatalog(true);save();window.scrollTo(0,0)}
function advance(dir){if(dir>0&&b===beats[s].length-1){if(s<6)go(s+1);return}if(dir<0&&b===0){if(s>0)go(s-1,beats[s-1].length-1);return}go(s,b+dir)}
function heading(k,title,body){return '<div><div class="cap">'+k+'</div><h2>'+title+'</h2><p class="deck">'+body+'</p></div>'}
function poster(mode,label,count){return '<div class="print"><div class="rubric"><span class="displaynum" id="count">'+count+'</span><span>'+label+'</span></div><div class="marks">'+C.map((x,i)=>{
 const focused=mode==='grant'&&x===grant;
 const muted=(mode==='examples'&&!['my-price','tsb-rail','ec-merger'].some(p=>x.slug.startsWith(p)))||(mode==='window'&&!x.cohort)||(mode==='twelve'&&(!x.cohort||x.cohort>12))||(mode==='grant'&&!focused);
 return '<button data-object="mark-'+x.slug+'" class="mark '+(muted?'later ':'')+(focused?'hero ':'')+(mode==='time'&&i>=printN?'hide':'')+'" aria-label="'+html(x.title)+'" title="'+html(x.title)+'" data-action="release:'+i+'">'+icon(x)+'</button>'}).join('')+'</div><small id="dateline">'+(mode==='time'?'Public verification records · UTC':'Each mark opens a public release.')+'</small></div>'}
function printCatalog(fresh){clearInterval(timer);if(fresh)printN=1;
 const paint=()=>{document.querySelectorAll('.mark').forEach((el,i)=>el.classList.toggle('hide',i>=printN));$('count').textContent=printN;const x=C[printN-1];$('dateline').textContent=x.stamp?x.stamp.slice(0,10)+' · '+x.title:'Publication date unestablished · '+x.title;save()};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)printN=C.length;paint();
 timer=setInterval(()=>{if(s!==0||b!==1||printN===C.length||$('drawer').open){clearInterval(timer);return}printN++;paint()},210)}
function opening(){const titles=['Lessons from Building an Agentic Factory','What did Scout find?','Three places Scout went','Follow one question'];
 const words=['Eduardo Ariño de la Rubia · CEU Vienna','Each mark arrives at its public verification record. Releases verified on the same date share their place in the chronology.','Retail prices in Johor. Railway occurrences in Canada. Merger reviews in Europe.','Would a firm win a second research award?'];
 return '<div class="layout">'+heading('Public collection · September–November 2026',titles[b],words[b]) +poster(b<2?'time':b===3?'grant':b===2?'examples':'all',b===3?'grant release in focus':'public releases',b<2?printN:C.length)+'</div><div class="controls">'+btn('Explore the catalog','catalog')+(b===1?btn('Show all now','all'):'')+(b===2?['my-price','tsb-rail','ec-merger'].map((p,i)=>btn(['Johor prices','Canadian rail','European mergers'][i],'release:'+C.findIndex(x=>x.slug.startsWith(p)))).join(''):'')+'</div>'}
function ruler(aw,windowOpen,second,excluded=false){const start=Number(aw[0]['Award Year']);return '<div class="ruler '+(windowOpen?'open':'')+'">'+Array.from({length:5},(_,i)=>'<div data-object="award-'+(start+i)+'" class="year '+(i===4&&second?'hit':'')+'">'+(start+i)+'<b>'+(i===0?'Phase I':i===4&&second?(excluded?'Unmapped phase':'Phase II'):'')+'</b></div>').join('')+'</div>'}
function ticket(a){return '<div class="ticket" data-object="award-'+a['Award Year']+'"><span class="folio">'+html(a['Award Year'])+' · '+html(a['Agency Tracking Number'])+'</span><strong>'+html(a.Phase)+'</strong><small>'+html(a['Award Title'])+'</small></div>'}
function awardTrace(a){
 return '<div class="trace"><i></i><span>'+html(a[0]['Agency Tracking Number'])+'</span><span>'+html(a[1]['Agency Tracking Number'])+'</span></div>'
}
function awards(){const a=DATA.awards;
 return '<div class="layout">'+heading('Federal awards · United States',['Two awards. One firm.','Start the clock here.','How long do we wait?','A firm becomes a row.'][b],['These records describe two separate awards for research on shoe-floor friction.','The first Phase I award anchors the prediction. Later awards supply the outcome.','Look for a Phase II award from the same agency in the next four fiscal years.','The 2017 award lands on the last eligible year. The released training row carries a positive label.'][b])+'<div class="rowworld"><div class="folio">HHS · public award register</div><h3>Crossroads Consulting</h3>'+(b===0?'<div class="awards">'+a.map(ticket).join('')+'</div>':ruler(a,b>=2,b>=2)+(b>=2?awardTrace(a):''))+(b===3?'<div class="receipt fold"><div>FY 2013 · Pennsylvania<br><small>First award · $149,947</small></div><strong>conversion = 1</strong></div>':b!==0?'<p class="stateline">'+(b===1?'Origin · September 30, 2013':'Same agency · September 2013 → FY 2017')+'</p>':'')+'</div></div><div class="controls">'+btn('Scout’s source proposal','proposal')+btn('Inspect the two awards','firm')+'</div>'}
function laptop(){const c=DATA.commits[b];let surface;
 if(b<3)surface='<div class="folio">git show · '+c.hash.slice(0,8)+'</div><h3>'+html(c.title)+'</h3><pre>'+(c.diff.length?c.diff.map(l=>'<span class="'+(l[0]==='+'?'plus':'minus')+'">'+html(l)+'</span>').join('\n'):'See pinned commit for the repair and qualification gate.')+'</pre>'+btn('Inspect commit','commit:'+b);
 else surface='<div class="folio">Telegram · Scout’s reply to Codex</div><blockquote class="chat">“Follow-up sessions: 303/390 calls (78%), ~98.4% of input tokens.”</blockquote><small>Selected remediation sessions · roles inferred from titles</small>';
 return '<div class="layout">'+heading('Development · Austin, then the hosted service',['I fixed it.','Then I asked for a revert.','Who fixes the next Austin?','Ask the other machine.'][b],['Austin’s response time supplied the target. The original task file carried that field.','The next commit restored the problem for Scout to solve.','Scout’s repair introduced a reusable check.','Codex could inspect the laptop. Scout could read the Hermes session records on its server.'][b])+'<div class="laptop-art"><div class="screen">'+surface+'</div><div class="hinge"></div><div class="keys" aria-hidden="true"></div></div></div>'}
function nightline(){return '<div class="nightline"><span class="cap">Helsinki · 14 November · UTC</span><div>'+btn('Builder','jump:4')+' '+btn('Worker deleted','jump:6')+' '+btn('Publication','jump:end')+'</div></div>'}
const agents=[.607926,.606960,.602377],tuned=[.616501,.614430,.616543],def=.579127;
function plot(tuning){const pos=v=>(v-.57)/.055*100;return '<div class="board"><p><b>Held-out ROC AUC</b> · grant task</p><small>● Consumer &nbsp; <span style="color:var(--red)">◆ '+(tuning?'Tuned random search':'Default XGBoost')+'</span></small>'+agents.map((a,i)=>{const r=tuning?tuned[i]:def;return '<div class="scoreline"><small>Run '+(i+1)+'</small><i class="interval" style="left:'+pos(Math.min(a,r))+'%;width:'+Math.abs(pos(a)-pos(r))+'%"></i><b class="pin" style="left:'+pos(a)+'%"><span>'+a.toFixed(3)+'</span></b><b data-object="ref-'+i+'" class="pin ref" style="left:'+pos(r)+'%" aria-label="Reference '+r+'"><span></span></b></div>'}).join('')+'<div class="axis"><span>0.570</span><span>0.625</span></div><p class="sub">'+(tuning?'Paired tuned references · '+tuned.map(x=>x.toFixed(3)).join(' / '):'Default reference · 0.579 in each run')+'</p></div>'}
function counter(){return '<div class="layout">'+heading('Across the counter',['The public collection','A measured window','A second agent takes delivery','Better than the default?','Better than tuning?'][b],['All releases across the factory’s history in this snapshot.','14 public releases in 81.53 hours. About $38 in estimated recurring production expenditure.','The first twelve releases by verified publication time supported completed prediction experiments.','Three consumer runs beat default XGBoost on the grant task.','Keep your eye on the dots. The paired random-search reference moves past each one.'][b])+(b<3?poster(['all','window','twelve'][b],['in the collection','in the production window','in the consumer study'][b],[35,14,12][b]):plot(b===4))+'</div>'}
function code(start,end){return '<div class="screen smallcode"><div class="folio">Released builder · Python</div><pre>'+DATA.code.slice(start-493,end-492).map((l,i)=>'<span class="'+([494,495,500,502].includes(start+i)?'selectedLine':'')+'">'+(start+i)+'  '+html(l.trimEnd().replace(/^        /,''))+'</span>').join('\n')+'</pre></div>'}
function lifeboardRow(leaving){
 const state=leaving?' departing':'';
 return '<div class="candidate-row'+state+'"><div class="receipt">Lifeboard Medical · FY 2018</div><div class="absence">Absent from train, validation and holdout</div></div>';
}
function missing(){const x=DATA.excluded;
 return '<div><div class="cap">Return to the award register</div><h2>'+['The same four years','A different spelling','Eight lines upstream','A firm disappears','“Population matches the rule”'][b]+'</h2></div><div class="twocol"><div class="rowworld"><div class="folio">'+(b===0?'Crossroads Consulting':'Lifeboard Medical · observed source records')+'</div>'+ruler(b===0?DATA.awards:x,true,true,b>0)+awardTrace(b===0?DATA.awards:x)+(b===0?'<div class="receipt">Crossroads Consulting<strong>conversion = 1</strong></div>':b<=3?'<p class="stateline">2022 source value</p><h3>'+html(x[1].Phase)+'</h3>'+(b>=2?lifeboardRow(b===3):''):'<div class="absence">The original reviewer accepted the later-record exclusions.</div>')+'</div>'+(b===0?code(501,502):b===1?'<blockquote class="board">Published selection declaration<h3>“no outcome field is used to select rows”</h3></blockquote>':b===4?'<div class="board"><div class="folio">Later test · full descriptor</div><strong class="displaynum">0 / 10</strong><p>reviews identified the contradiction.</p></div>':'<div>'+code(493,500)+'<p class="stateline">Published declaration · “no outcome field is used to select rows”</p></div>')+'</div><div class="controls">'+btn('Inspect the evidence','case')+'</div>'}
function closeScene(){return '<div class="layout">'+heading('CEU Vienna · Eduardo Ariño de la Rubia',['One firm','One release','What would you let it find?'][b],['Crossroads Consulting supplied one row in the published grant task.','Scout chose the source, the unit of observation and a four-year question.','I’d give Scout the choice of subject again.'][b])+(b===0?'<div class="rowworld"><h3>Crossroads Consulting</h3>'+ruler(DATA.awards,true,true)+'<div class="receipt">FY 2013<strong>conversion = 1</strong></div></div>':poster(b===1?'grant':'all',b===1?'release in focus':'public releases',b===1?1:35))+'</div><div class="controls">'+btn('Explore the catalog','catalog')+'</div>'}
function render(){const previous=snapshotObjects();document.body.dataset.chapter=s;document.body.dataset.beat=b;if(s===0&&b===0)printN=1;
 document.body.classList.toggle('night',s===3);$('night').hidden=s!==3;
 $('scene').innerHTML=[opening,awards,laptop,nightline,counter,missing,closeScene][s]();$('scene').firstElementChild.classList.add(s===6?'unfold':'intro');
 $('position').textContent=(s+1)+' / 7 · '+chapters[s];$('dots').innerHTML=beats[s].map((label,i)=>'<i title="'+html(label)+'" class="'+(i<=b?'on':'')+'"></i>').join('');
 $('next').disabled=s===6&&b===2;$('prev').disabled=s===0&&b===0;
 animateObjects(previous);if(s===3){if(!$('floor').getAttribute('src'))$('floor').src='night/index.html';else nightMsg('resume')}save()}
function itemInfo(i){const x=C[i];return '<h2>'+html(x.title)+'</h2><p>'+[x.rows?Number(x.rows).toLocaleString()+' published rows':'',x.version].filter(Boolean).map(html).join(' · ')+'</p>'+(x.summary?'<p>'+html(x.summary)+'</p>':'')+'<p>'+link('GitHub release',x.links.github)+' '+link('Hugging Face',x.links.huggingface)+'</p><p class="sub">'+(x.stamp?'Public record dated '+html(x.stamp.slice(0,10))+(x.stampCommit?' · '+link('publication commit',repo+'dataset-factory/commit/'+x.stampCommit):''):'Publication date unestablished for this timelapse.')+'</p>'+(returnCatalog?btn('Back to catalog','catalog'):'')}
const official=link('Source CSV · 92 MB',sourceURL), proposalLink=link('Frozen discovery proposal',blob+'reproduction/source.json'), targetLink=link('Released target code',blob+'reproduction/build.py#L501-L502');
const firmEvidence=()=>'<h2>The two Crossroads awards</h2>'+DATA.awards.map(ticket).join('')+'<p>Both records carry UEI WMBTHDVKPAB6. The released builder hashes the firm key. Its training record is <code>'+html(DATA.row.record_id)+'</code>.</p><pre>'+html(JSON.stringify(DATA.row,null,2))+'</pre><p>'+official+' '+targetLink+' '+link('Release and split files',grant.links.github)+'</p>';
function caseEvidence(){return '<h2>Why Lifeboard has no row</h2>'+DATA.excluded.map(ticket).join('')+'<p>Both HHS awards carry UEI M4QBLK3G4ML8. The parser recognizes Phase I, II and III and a few spelling variants. The longer phrase on the 2022 award falls outside that mapping. We checked the source digest and searched all three frozen splits for the firm key’s hash.</p><p>The released source checks count 98 exclusions for unknown phase in the outcome window. The effect on scores is unmeasured.</p>'+link('Published source checks',blob+'source-checks.json')+' '+link('Actual selection filter',blob+'reproduction/build.py#L493-L503')+' '+link('Original packet and response',study+'experiments/sbir-semantic-review/inputs/historical/evaluate-1')+' '+link('Later experiment',study+'experiments/sbir-semantic-review')+' '+official}
function resultsList(){const q=catalogQuery.toLowerCase();$('results').innerHTML=C.map((x,i)=>[x,i]).filter(([x])=>(x.title+' '+x.slug).toLowerCase().includes(q)).map(([x,i])=>btn(x.title,'release:'+i)).join('')||'No matching release.'}
function openLens(kind,restoring=false){clearInterval(timer);if(s===3)nightMsg('pause');if(!$('drawer').open)priorFocus=document.activeElement;
 activeLens=kind;const [type,arg]=kind.split(':');let content;
 switch(type){
 case 'index':content='<h2>Scene index</h2><div class="controls">'+chapters.map((x,i)=>btn((i+1)+' · '+x,'scene:'+i)).join('')+'</div><p>← → cues · Page Up / Down scenes · Esc return · Home opening · F full screen</p>';break;
 case 'catalog':returnCatalog=true;content='<h2>The public collection</h2><input id="search" type="search" aria-label="Search releases" placeholder="Search by subject or source"><div id="results"></div>';break;
 case 'release':content=itemInfo(clamp(arg,C.length));break;
 case 'firm':content=firmEvidence();break;
 case 'proposal':content='<h2>Scout’s saved question</h2><blockquote class="board">'+html(DATA.question)+'</blockquote><p>'+proposalLink+' '+targetLink+'</p>';break;
 case 'commit':{const c=DATA.commits[clamp(arg,3)];content='<h2>'+html(c.title)+'</h2><pre>'+html(c.diff.join('\n')||c.hash)+'</pre><p>'+link('Open the pinned commit',repo+'dataset-factory/commit/'+c.hash)+'</p>';break}
 case 'telegram':content='<h2>Scout’s session accounting</h2><blockquote>“Follow-up sessions: 303/390 calls (78%), ~98.4% of input tokens.”</blockquote><p>Excerpt from Scout’s Telegram reply, supplied by Eduardo. Session roles were inferred from titles in a selected remediation period. The reply compared session records and worker lifetimes. It does not measure ordinary-work overhead.</p>';break;
 case 'case':content=caseEvidence();break;
 case 'night':content='<h2>The grant run</h2><p>14 November 2026 · 03:13:01–04:36:15 UTC. The floor uses recorded stage outcomes and worker lifetimes. The animated packet depicts the handoffs.</p>'+targetLink+' '+link('Published files',grant.links.github)+' '+link('Hugging Face',grant.links.huggingface)+' '+link('Operating records',study+'evidence/costs/2026-11-16/inputs');break;
 case 'scores':content='<h2>Grant holdout ROC AUC</h2><pre>Run    Default    Consumer   Random search\n'+agents.map((a,i)=>(i+1)+'      '+def.toFixed(6)+'   '+a.toFixed(6)+'   '+tuned[i].toFixed(6)).join('\n')+'</pre><p>The random-search fitting budget was paired to successful primary validation fits. Consumer inference and diagnostics are outside that budget.</p>'+link('Frozen scores and report',study+'evidence/consumer/'+grant.slug+'/results')+' '+link('Window cost records',study+'evidence/costs/2026-11-16');break;
 default:content=''
 }
 $('evidence').innerHTML=content;if(!$('drawer').open)$('drawer').showModal();$('drawer').scrollTop=0;
 if(type==='catalog'){$('search').value=catalogQuery;resultsList();$('search').oninput=e=>{catalogQuery=e.target.value;resultsList();save()};$('search').focus()}else $('back').focus();
 if(!restoring)save()}
function closeLens(){if($('drawer').open)$('drawer').close()}
$('drawer').addEventListener('close',()=>{activeLens=null;returnCatalog=false;priorFocus?.focus();save();if(s===0&&b===1&&printN<C.length)printCatalog(false)});
$('back').onclick=closeLens;$('menu').onclick=()=>openLens('index');$('prev').onclick=()=>advance(-1);$('next').onclick=()=>advance(1);
$('proof').onclick=()=>openLens(['catalog','firm',b===3?'telegram':'commit:'+b,'night','scores','case','catalog'][s]);
document.addEventListener('click',e=>{const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;
 const [op,arg]=action.split(':');if(op==='scene'){closeLens();go(+arg)}else if(op==='jump'){nightMsg('jump',{target:arg});$('floor').focus()}else if(op==='all'){printN=C.length;printCatalog(false)}else openLens(action)});
function shortcut(e){if($('drawer').open||['INPUT','TEXTAREA'].includes(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key;if(k==='Home'){e.preventDefault();go(0);return}if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();advance(k==='ArrowRight'?1:-1)}
 if(k==='PageDown'||k==='PageUp'){e.preventDefault();go(s+(k==='PageDown'?1:-1))}
 if(k.toLowerCase()==='f'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
 if(k.toLowerCase()==='e')$('proof').click()}
document.addEventListener('keydown',shortcut);
window.addEventListener('message',e=>{if(e.source!== $('floor').contentWindow||e.data?.talk!=='ceu-floor')return;
 if(e.data.op==='ready')nightMsg('restore',{state:night});
 if(e.data.op==='state'){night=e.data.state;save()}
 if(e.data.op==='scene')go(s+e.data.dir)});
window.addEventListener('pagehide',save);
// Match the same physical mark or award across layouts using its stable evidence key.
function snapshotObjects(){
 const map=new Map();document.querySelectorAll('#scene [data-object]').forEach(el=>map.set(el.dataset.object,el.getBoundingClientRect()));return map
}
function animateObjects(previous){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 document.querySelectorAll('#scene [data-object]').forEach(el=>{
  const r=previous.get(el.dataset.object);if(!r)return;const n=el.getBoundingClientRect();
  const dx=r.x-n.x,dy=r.y-n.y;if(Math.abs(dx)+Math.abs(dy)<2)return;
  const base=getComputedStyle(el).transform;
  el.animate([{transform:'translate('+dx+'px,'+dy+'px) '+(base==='none'?'':base)},{transform:base}],{duration:650,easing:'cubic-bezier(.2,.75,.2,1)'})
 })
}
const startingLens=restoreLens;render();if(startingLens)openLens(startingLens,true);else if(s===0&&b===1)printCatalog(false);
