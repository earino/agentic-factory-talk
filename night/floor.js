const $=id=>document.getElementById(id), view=$('view'), E=RECORDS.events;
function seconds(t){const [h,m,s]=t.split(':').map(Number);return h*3600+m*60+s}
const start=seconds(E[0].t), end=seconds(E.at(-1).t), times=E.map(e=>seconds(e.t));
const workers=E.map((e,i)=>e.label==='Worker created'?[times[i],times[i+1]]:null).filter(Boolean);
for(const [a,b] of workers){const bar=document.createElement('i');bar.style.left=(100*(a-start)/(end-start))+'%';bar.style.width=(100*(b-a)/(end-start))+'%';$('bars').append(bar)}
let t=start,playing=false,follow=false,index=-1,draw=()=>{};
const released=RECORDS.catalog.find(x=>x.slug==='sbir-phase1-to-phase2-conversion');
$('destGit').href=released.links.github;$('destHub').href=released.links.huggingface;
const names=['Scout · Hermes','Builder','Controller · SQLite','Review','Publication','Worker bay'];
$('scrub').min=start;$('scrub').max=end;
function update(force=false){
 const i=times.findLastIndex(s=>s<=t);$('clock').textContent=new Date(Math.round(t)*1000).toISOString().slice(11,19);$('scrub').value=t;
 if(index!==i||force){index=i;const e=E[i];$('release').hidden=e.label!=='Done · Publication';$('event').textContent=e.label;$('detail').textContent=e.detail;const w=workers.findIndex(([a,b])=>a<=t&&t<b);
 $('life').textContent=w<0?'No temporary worker allocated.':(w===3?'Publication worker':'Build worker '+(w+1))+' · 4 CPUs';}
 $('play').textContent=playing?'Pause':'Play';draw();
}
function step(n){playing=false;t=times[Math.max(0,Math.min(E.length-1,index+n))];update(true)}
$('play').onclick=()=>{if(t>=end)t=start;playing=!playing;update(true)};$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('scrub').oninput=e=>{playing=false;t=Number(e.target.value);update(true)};
$('zoom').onclick=()=>{follow=!follow;$('zoom').textContent=follow?'Whole floor':'Follow station';update(true)};
let inside=false;
const lens=document.querySelector('dialog');
const cells=words=>'<div class="cells">'+words.map(x=>'<b>'+x+'</b>').join('')+'</div>';
function openStation(){
 playing=false;inside=true;update();
 const e=E[index], n=e.node;
 $('stationName').textContent=names[n];$('stamp').textContent=$('clock').textContent+' UTC';
 let title,html;
 if(n===0){
  title=index===0?'A slot opens for research':'A second search begins';
  html='<p>'+ (index===0?'Scout has a search slot. A dataset has yet to be chosen.':'The first invocation ended in a retry. This attempt eventually returned the grant proposal.')+'</p>'+cells(['Find a source','Define a row','Propose a target'])+'<p>Recorded outcome of this search: '+E[index+1].label+'.</p>';
 }else if(n===1){
  title='Four years become a label';
  html='<p>From the released builder. For a firm and its awarding agency, the model asks which later fiscal years contain a Phase II award.</p>'+cells(['y + 1','y + 2','y + 3','y + 4'])+'<pre>any(future in phase2_years\n    for future in range(year + 1, year + 5))</pre><a target="_blank" rel="noopener" href="https://github.com/earino/factory-sbir-phase1-to-phase2-conversion/blob/v-0d2e623e604ecf78/reproduction/build.py#L501-L502">Inspect the released code</a>';
 }else if(n===2){
  title='The decision survives the session';
  const saved=E.slice(0,index+1).filter(v=>v.label.startsWith('Done')||v.label.startsWith('Retry'));
  html='<p>Recorded outcomes through this instant</p><pre>'+saved.slice(-4).map(v=>v.t+'   '+v.label).join('\n')+'</pre><p>'+e.detail+'</p>';
 }else if(n===3){
  title='What did the reviewer see?';
  html=cells(['Builder','Population','Check reports'])+'<p>The packet included the full construction code and selected descriptor fields. The published selection declaration was missing.</p><details><summary>Reveal the recorded verdict</summary><blockquote>“Population matches the rule”</blockquote><p>The reviewer accepted the later-record exclusions as label handling.</p></details>';
 }else if(n===4){
  title=e.label.startsWith('Done')?'A stranger can fetch the files':'One release, two destinations';
  html=cells(['GitHub','Hugging Face'])+'<p>'+e.detail+'</p><p>Anonymous verification recorded at 04:36:15 UTC.</p>';
 }else{
  const k=workers.findIndex(([a,b])=>a<=t&&t<b),j=k>=0?k:workers.findLastIndex(([a,b])=>b<=t),[a,b]=workers[j];
  title=k>=0?(j===3?'The transfer worker is allocated':'A temporary machine appears'):'The machine has been deleted';
  const life=Math.floor((k>=0?t:b)-a);
  html=cells(['Helsinki','4 CPUs',Math.floor(life/60)+'m '+Math.floor(life%60)+'s'])+'<p>'+(k>=0?'Elapsed allocation at the paused clock.':'Recorded allocation from creation to deletion, to the nearest whole event second.')+'</p><pre>'+E[index].detail+'</pre><p>'+ (j===3?'This worker transfers the accepted release to both public destinations.':'The controller retains the attempt when the machine goes away.')+'</p>';
 }
 $('lensTitle').textContent=title;$('exhibit').innerHTML=html;lens.showModal();$('back').focus();
}
$('inspect').onclick=openStation;$('back').onclick=()=>lens.close();$('continue').onclick=()=>lens.close('play');
lens.onclose=()=>{inside=false;playing=lens.returnValue==='play'&&t<end;lens.returnValue='';update(true)};
function advance(dt){
 const old=index;t=Math.min(end,t+dt*90);
 const stop=$('guided').checked?[1,2,4,5,16].find(k=>k>old&&times[k]<=t):undefined;
 if(stop!==undefined)t=times[stop];if(t>=end){playing=false;follow=false;$('zoom').textContent='Follow station'}update();
 if(stop!==undefined){
   // Each guided close-up returns to the overview, even after manual follow.
   follow=false;
   $('zoom').textContent='Follow station';
   openStation();
 }
}
document.onkeydown=e=>{if(document.querySelector('dialog').open||e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function model(){
 const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-13,13,10,-10,.1,150),renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0x172d33);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;view.prepend(renderer.domElement);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.8});const cream=mat(0xf7deb2),teal=mat(0x397c78),brick=mat(0xa84a36),ink=mat(0x233d40),gold=mat(0xf1b65e),steel=mat(0x95b5aa);
 const box=new T.BoxGeometry(1,1,1);
 function block(g,x,y,z,w,h,d,m){const o=new T.Mesh(box,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
 scene.add(new T.HemisphereLight(0xffedd4,0x86aeaa,2.2));const sun=new T.DirectionalLight(0xffdeb1,3);sun.position.set(-8,17,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);for(const k of ['left','bottom'])sun.shadow.camera[k]=-17;for(const k of ['right','top'])sun.shadow.camera[k]=17;sun.shadow.normalBias=.03;scene.add(sun);
 block(scene,0,-.55,0,20,.8,12,ink);block(scene,0,-.1,0,19.8,.12,11.8,steel);
 for(let x=-9;x<10;x++)block(scene,x,0,0,.018,.025,11.8,teal);
 for(let z=-5;z<6;z++)block(scene,0,0,z,19.8,.025,.018,teal);
 const pos=[[-6,-3],[0,-3],[-5,3],[5,-3],[6,3],[0,3]],groups=[],lights=[],tags=[],ledger=[];
 pos.forEach(([x,z],i)=>{const g=new T.Group();g.position.set(x,0,z);scene.add(g);groups.push(g);
 block(g,0,.13,0,3.6,.25,2.8,ink);const lamp=mat(0xdca453);lights.push(lamp);block(g,0,.28,0,3.35,.06,2.56,lamp);
 if(i===5){
   // The loading frame is permanent. Only the allocated machines leave.
   for(const side of [-1,1]){
     block(g,side*1.49,1.33,-.83,.16,2.08,.18,teal);
     block(g,side*1.49,.41,0,.24,.2,2.18,steel);
   }
   block(g,0,2.33,-.83,3.14,.22,.23,cream);
   for(let k=0;k<4;k++)block(g,-1.15+k*.74,.38,0,.12,.12,1.85,ink);
 } else if(i===2){
   // An open archive lets the audience see each new outcome settle on top.
   block(g,0,.68,0,2.95,.76,2.14,teal);
   block(g,0,.68,1.086,2.55,.47,.05,ink);
   block(g,0,.68,1.13,.72,.12,.10,gold);
   block(g,0,1.09,0,3.04,.15,2.22,cream);
   block(g,-1.36,1.39,-.57,.12,.55,.82,teal);
   block(g,1.36,1.39,-.57,.12,.55,.82,teal);
   E.forEach((event,eventIndex)=>{
     if(!/^(Retry|Done) ·/.test(event.label))return;
     const sheet=new T.Group();g.add(sheet);
     sheet.position.y=1.26+ledger.length*.22;
     block(sheet,0,0,0,2.57,.17,1.84,cream);
     block(sheet,0,-.035,.94,2.43,.065,.04,ink);
     block(sheet,-.84+(ledger.length%3)*.8,.015,.99,.55,.12,.19,event.label.startsWith('Retry')?brick:teal);
     ledger.push({sheet,eventIndex});
   });
 }
 else{block(g,0,.87,0,2.8,1.12,1.95,i===4?brick:teal);for(let k=0;k<4;k++)block(g,-1+k*.65,.96,1,.37,.46,.08,cream);
 for(let k=0;k<3;k++){const roof=block(g,-.9+k*.9,1.55,0,.92,.2,2.08,cream);roof.rotation.z=.18}
 if(i===1||i===0){block(g,.83,2.05,-.55,.35,1.45,.38,brick);block(g,.83,2.8,-.55,.45,.13,.48,cream)}}

 // Station silhouettes remain legible in the wide view.
 if(i===0){
   block(g,-.65,2.03,0,.1,.85,.1,ink);
   const dish=new T.Mesh(new T.SphereGeometry(.77,28,12,0,Math.PI*2,0,.38*Math.PI),new T.MeshStandardMaterial({color:0xf3d39c,side:T.DoubleSide}));
   dish.rotation.z=2.6;dish.position.set(-.65,2.63,0);g.add(dish);
 }
 if(i===3){
   const ring=new T.Mesh(new T.TorusGeometry(.68,.13,10,40),gold);
   ring.position.set(-.2,2.51,.22);g.add(ring);
   const handle=block(g,.39,1.91,.22,.18,.74,.18,ink);handle.rotation.z=.72;
 }
 if(i===4){
   for(let j=0;j<3;j++)block(g,-.94+j*.81,1.85,0,.71,.63,.83,j===1?gold:cream);
   for(let j=0;j<3;j++)block(g,-.94+j*.81,1.85,.425,.11,.63,.025,brick);
 }
 const tag=document.createElement('span');tag.className='tag';tag.textContent=names[i];tag.onclick=()=>{if(E[index].node===i)openStation()};view.append(tag);tags.push(tag)});
 // The release standard rises only when both anonymous download checks finish.
 const standard=new T.Group();groups[4].add(standard);
 block(standard,-1.18,1.92,-.77,.12,3.2,.12,cream);
 block(standard,-.27,3.19,-.77,1.76,.73,.1,brick);
 block(standard,-.27,3.19,-.70,1.76,.23,.04,cream);
 const vm=new T.Group();groups[5].add(vm);for(let k=0;k<3;k++){block(vm,-.9+k*.92,1.12,0,.78,1.55,1.45,ink);for(let j=0;j<4;j++)block(vm,-.9+k*.92,.62+j*.28,.74,.58,.095,.06,gold)}
 // The central aisle connects the physical stations in this explanatory model.
 block(scene,0,.03,0,16,.05,.74,ink);for(let x=-8;x<8;x+=.8)block(scene,x,.07,0,.40,.04,.06,cream);
 const packet=new T.Mesh(new T.OctahedronGeometry(.42),gold);scene.add(packet);
 let focus=new T.Vector3(),anchor=new T.Vector3();let last=0,lastIndex=-1,arrivalTime=0;
 function paint(now){if(document.body.dataset.suspended==='yes'){last=0;requestAnimationFrame(paint);return}const dt=last?(now-last)/1000:0;last=now;
 if(playing)advance(dt)
 const i=E[Math.max(0,index)].node, [x,z]=pos[i], w=view.clientWidth,h=view.clientHeight;
 if(renderer.domElement.clientWidth!==w||renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
 const speed=reduced?1:1-Math.exp(-dt*5);anchor.set(inside?x-2.2:follow?x*.82:0,0,inside?z+1.6:follow?z*.8:0);focus.lerp(anchor,speed);
 cam.zoom+=( (inside?2.35:follow?1.65:1)-cam.zoom)*speed;const span=Math.max(7.7,12.4*h/w);cam.left=-span*w/h;cam.right=span*w/h;cam.top=span;cam.bottom=-span;cam.position.copy(focus).add(new T.Vector3(10,16,22));cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 vm.visible=workers.some(([a,b])=>a<=t&&t<b);
 groups.forEach((g,n)=>{lights[n].color.setHex(n===i?0xffc444:0x627c76);const v=new T.Vector3(pos[n][0],0,pos[n][1]+1.6).project(cam);tags[n].style.left=((v.x+1)*50)+'%';tags[n].style.top=((1-v.y)*50)+'%';tags[n].classList.toggle('on',n===i)});
 if(index!==lastIndex){
   arrivalTime=index===lastIndex+1 && lastIndex>=0 ? now : -Infinity;
   lastIndex=index;
 }
 standard.visible=E[index].label==='Done · Publication';
 const rise=reduced?1:Math.min(1,(now-arrivalTime)/850);
 standard.scale.y=1-(1-rise)**3;
 let count=0;
 ledger.forEach(({sheet,eventIndex})=>{
   sheet.visible=eventIndex<=index;
   if(sheet.visible)count++;
   const u=reduced||index!==eventIndex?1:Math.min(1,(now-arrivalTime)/620);
   sheet.position.z=1.45*(1-u)**3;
 });
 const caption=names[2]+' · '+count+(count===1?' record':' records');
 if(tags[2].textContent!==caption)tags[2].textContent=caption;
 const prev=pos[E[Math.max(0,index-1)].node],arrival=reduced||!playing?1:Math.min(1,(t-times[Math.max(0,index)])/30);
 const blend=arrival*arrival*(3-2*arrival);
 packet.position.set(prev[0]+(x-prev[0])*blend,3.1+(playing&&!reduced?Math.sin(now/300)*.12:0),prev[1]+(z-prev[1])*blend);renderer.render(scene,cam);requestAnimationFrame(paint)}
 requestAnimationFrame(paint)
}
try{model()}catch(err){const p=document.createElement('p');p.style.padding='70px 24px';p.textContent='3D rendering unavailable. Use the event clock and worker timeline below.';view.append(p);setInterval(()=>{if(playing)advance(.1)},100)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){playing=false;update()}});update(true);
// Edition bridge. The parent owns chapter navigation; the floor owns its clock and camera.
if(parent!==window){
 const send=(op,extra={})=>parent.postMessage({talk:'ceu-floor',op,...extra},'*');
 let lastState='';
 function remember(){
  const state={t:Math.round(t*10)/10,follow,inside,guided:$('guided').checked};
  const next=JSON.stringify(state);if(next!==lastState){lastState=next;send('state',{state})}
 }
 window.addEventListener('message',e=>{
  if(e.source!==parent||e.data?.talk!=='ceu-edition')return;
  const {op,state,target}=e.data;
  if(op==='restore'){playing=false;t=Number.isFinite(state?.t)?Math.max(start,Math.min(end,state.t)):start;follow=!!state?.follow;$('guided').checked=state?.guided??true;update(true);
   if(state?.inside&&!lens.open)openStation()}
  if(op==='pause'||op==='suspend'){playing=false;update()}if(op==='suspend')document.body.dataset.suspended='yes';if(op==='resume')delete document.body.dataset.suspended;
  if(op==='jump'){if(lens.open)lens.close();playing=false;follow=false;t=target==='end'?end:times[Number(target)];update(true);if(target!=='end')openStation()}
  remember()
 });
 document.addEventListener('keydown',e=>{if(!lens.open&&['PageUp','PageDown'].includes(e.key)){e.preventDefault();send('scene',{dir:e.key==='PageDown'?1:-1})}});
 document.addEventListener('click',()=>setTimeout(remember,0));$('scrub').addEventListener('input',remember);
 setInterval(remember,150);window.addEventListener('pagehide',remember);send('ready');
}
