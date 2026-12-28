'use strict';
(()=>{
 const qs=new URLSearchParams(location.search),root=document.documentElement,screenEl=$('demonstration'),launcher=$('launchTour'),tools=$('talkTools'),menu=$('talkList'),play=$('talkPlay');
 const touch=matchMedia('(pointer:coarse)').matches,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let running=false,idx=0,automatic=false,started=0,pausedTime=0,eventIndex=0,token=0,animId=0,backup=null,saves=null,resetToken=0;
 const modal=()=>document.querySelector('dialog[open]');
 const pad=n=>('0'+n).slice(-2);
 const stops=[
 {id:'all',type:'全寺导览 · 观察点',title:'从空中看三重院落',line:'从画面下方的山门往上看，三进院落顺着山势抬升。拖动画面可以环绕，点地名就能换位置。',duration:16,
  actions:['全景','山门','文殊殿','东大殿'],scene:['all','gate','wen','front'],events:[[5,2],[10,3]]},
 {id:'gate',type:'视角 · 步行与飞行',title:'沿中轴走进山门',line:touch?'左手推摇杆行走，右手拖动画面转头。切到飞行，就能越过屋顶看院落。':'按 W、A、S、D 行走，拖动鼠标转头。切到飞行后，用 Q 下降、E 升高。',duration:17,
  actions:['穿过山门','飞到空中','回到门前'],events:[[1.6,0],[11,1]]},
 {id:'front',type:'四季光影 · 同一机位',title:'东大殿的四季',line:'镜头留在原地，点春、夏、秋、冬，比较屋顶的积雪、山林的颜色和院中的花木。',duration:18,
  actions:['春','夏','秋','冬'],events:[[4,1],[8,2],[12,3]]},
 {id:'front',type:'四季光影 · 北京时间',title:'看日影移过廊下',line:'拖动时间条，看看前檐的阴影落在哪里。入夜后，门内会亮起暖灯。这里的光照是模拟效果。',duration:17,
  actions:['清晨','正午','夕照','夜间'],events:[[4,1],[8.5,2],[13,3]]},
 {id:'split',type:'构造分层 · 剖面',title:'屋瓦下面藏着什么',line:'从室内的明栿往上看，天花上面还有一层草架。揭开屋面，就能看清屋脊下的两根斜木。',duration:17,
  actions:['横剖面','揭去屋面','近看叉手','线稿叠合'],events:[[5,1],[10,2]]},
 {id:'trusslab',type:'构件分解',title:'拆看梁架、板门与斗栱',line:'点上方的名称，换一组木构件。',duration:25,
  actions:['合拢','展开','四椽明栿'],events:[[1.6,1],[4,2],[7,'doorlab'],[9,2],[13,'gonglab'],[15,2],[19,'wenlab'],[22.5,0]]},
 {id:'inside',type:'实物对照 · 题记',title:'抬头找梁底的名字',line:'从佛坛前抬头，梁下写着“女弟子宁公遇”。点“看实拍”，可以放大对照原迹，区分实物和模型释文。',duration:16,
  actions:['殿内','看梁底','翻到梁上','看实拍'],events:[[3,1],[10,2]]},
 {id:'column',type:'断代对读 · 梁与经幢',title:'东大殿的 857 年从哪里来',line:'殿前经幢上也有宁公遇的名字，还刻着大中十一年。把梁底和幢上的题名放在一起，看看它们怎样互相印证。',duration:19,
  actions:['经幢全貌','题名与纪年','梁幢对读'],events:[[5,1],[12,2]]},
 {id:'wen',type:'对照观察 · 文殊殿',title:'换一座殿，看另一种梁架',line:'来到金代的文殊殿，抬头看不设天花的屋架。两座殿都有叉手，只凭这一处构造还不能判断年代。',duration:16,
  actions:['文殊殿','进殿仰望','看叉手','回东大殿'],scene:['wen','weninside','wentr','front'],events:[[4,1],[8,2],[12,3]]},
 {id:'all',type:'自由探索 · 全寺 109 个观察点',title:'把行走的路线交给大家',line:'结束导览后，打开“全寺导览”搜索建筑或题记。也可以从“四季光影”选好时刻，点“留影”保存这一景。',duration:13,
  actions:['春山','夏林','秋照','冬雪'],events:[[3,1],[6,2],[9,3]]}
 ];
 const peerShow=document.createElement('nav');
 peerShow.className='glass';peerShow.id='talkPeers';peerShow.hidden=true;
 peerShow.setAttribute('aria-label','切换讲解构件');
 screenEl.appendChild(peerShow);
 const objects={
   trusslab:['从天花找到上下两层梁','展开梁架，看看天花下方的明栿和上方的草架。点顶部的“板门”，可以接着拆看一扇门。','四椽明栿',2],
   doorlab:['一扇板门怎样装起来','把板门展开，转到门背，看五道横木怎样连住门板。顶部可以直接切回梁架或斗栱。','门背横木',2],
   gonglab:['把一组斗栱拆开看','拖动滑杆分开木件，再点一件把它高亮。把构件合拢，就能看清它和上下两层木件怎样搭接。','看华栱',1],
   wenlab:['文殊殿的柱头铺作','同样是柱头斗栱，文殊殿比东大殿少了一层出跳。在两个殿之间切换，看看外檐的区别。','看栌斗',0]
 };
 function setObject(id,amount=0){
   if(!objects[id])return;
   const [title,copy,name]=objects[id];
   if(current!==id||!exhibit)focusSite(id);
   if(selectedPart!==-1)selectPart(-1);
   setSpread(amount);$('talkSpread').value=Math.round(amount*100);
   $('talkTitle').textContent=title;$('talkCopy').textContent=copy;
   $('talkGroup').textContent='构件分解 · '+tourStudies.find(t=>t[0]===id)[3];
   $('talkSpread').setAttribute('aria-label',tourStudies.find(t=>t[0]===id)[1]+'分解程度');
   tools.querySelector('[data-demo-action="2"]').textContent=name;
   peerShow.innerHTML=studyButtons(id,true);peerShow.hidden=false;
   pick(amount===0?0:amount===1?1:-1);
   frameScene()
 }
 peerShow.addEventListener('click',e=>{
    const b=e.target.closest('[data-example]');if(!b||!running||idx!==5)return;
    setAuto(false);stopAnim();setObject(b.dataset.example,spread)
 });

 let prevRatio=innerWidth/innerHeight;
 function refit(id){
   if(!['all','front','gonglab','doorlab','trusslab','wenlab'].includes(id)||mode!=='orbit')return;
   const [x,y,z,tx,ty,tz,f]=places[id].view;
   const ratio=innerWidth/innerHeight,pull=clamp((.83-ratio)/.356,0,1);
   camera.fov=clamp(f+22*(1.36-ratio),f,95);
   radius=Math.hypot(x-tx,y-ty,z-tz)*(1+pull*(id==='all'?.394:id==='front'?.45:id==='trusslab'?.97:id==='gonglab'?.368:.24));
   if(['trusslab','doorlab','wenlab'].includes(id)){
     point.y=ty-.443*pull;if(id==='trusslab')point.z=tz-2.86*pull;
     if(running)radius*=innerHeight<550?1.49:innerWidth>innerHeight?1.27:1.18;
   }
   if(id==='gonglab'){
     point.y=ty-.443*pull;
     if(running&&ratio>=1)radius*=innerHeight<550?1.56:1.36;
   }
   if(id==='all'&&running&&ratio>=1)radius*=innerHeight<520?1.02:1.10;
   if(id==='front'&&ratio<.7)radius*=1.12;
   camera.updateProjectionMatrix();setCamera()
 }
 function reposition(){
   const compact=innerWidth<=620;
   const host=compact?document.querySelector('.modes'):$('hud');
   if(launcher.parentNode!==host)host.append(launcher);
   const ratio=innerWidth/innerHeight;
   if(window.tourReady&&(ratio>1)!==(prevRatio>1)&&!inMotion&&!soloPart&&!measuring&&!modal())refit(current);
   prevRatio=ratio;
   if(running)frameScene();
 }
 function frameScene(){
   if(!running)return;
   const W=innerWidth,H=innerHeight,rect=$('talkFooter').getBoundingClientRect();
   const off=Math.max(0,Math.min(H*.185,(H-rect.top-(idx===5&&W<=900?103:H<520?42:60))*.45));
   camera.setViewOffset(W,H,0,Math.round(off),W,H);dirty=true
 }
 function stopAnim(){token++;cancelAnimationFrame(animId);animId=0}
 function tween(ms,cb){
   stopAnim();const t0=performance.now(),own=token;
   if(reduce){cb(1);return}
   const fn=t=>{if(own!==token||!running||modal())return;let p=clamp((t-t0)/ms,0,1);cb(p*p*(3-2*p));if(p<1)animId=requestAnimationFrame(fn)};
   animId=requestAnimationFrame(fn)
 }
 function focusSite(id){
   stopAnim();closePane();closeSkyPanel();held.clear();joy=[0,0];go(id);
   refit(id);

   setMarks(false);frameScene()
 }
 function pick(k){
   tools.querySelectorAll('[data-demo-action]').forEach((b,i)=>b.setAttribute('aria-pressed',String(k===i)));
 }
 function sky(o){updateSky(o);if($('talkTime')){$('talkTime').value=climate.minutes;$('talkNow').textContent=displayTime(climate.minutes)}}
 function action(k,auto=false){
   const stop=stops[idx];if(!running||k==null)return;
   if(idx===5&&typeof k==='string'){stopAnim();setObject(k,1);return}
   stopAnim();pick(k);
   if(stop.scene){focusSite(stop.scene[k]);return}
   switch(idx){
    case 1:
      if(k===0){
        focusSite('gate');let last=0;
        tween(7100,p=>{let len=20.8*(p-last);last=p;if(len>.0001)moveCamera(0,1,0,len)});
      }else if(k===1){
        focusSite('all');setMode('fly',false);camera.position.set(11,38,94);toAngles(vec(-11,-32,-75).normalize());setCamera()
      }else focusSite('gate');
      break;
    case 2:case 9: sky({season:k,minutes:k===3?830:900,snow:.91});break;
    case 3:{
       const dest=lightTimes()[k];
       if(!auto)sky({minutes:dest});
       else{const m=climate.minutes;let last=-1;tween(2700,p=>{const t=Math.round(m+(dest-m)*p);if(Math.abs(t-last)>6||p===1){last=t;sky({minutes:t})}})}
       break
    }
    case 4:
      if(k===3){openAlignment('cut');return}
      focusSite(k===2?'truss':'split');
      if(k===1){layerState.roof=layerState.rafter=layerState.ceiling=false;layersApply();dirty=true}
      break;
    case 5:{
      if(!exhibit)focusSite('trusslab');
      if(k===2){const num=objects[current]?.[3]??0;selectPart(selectedPart===num?-1:num);pick(selectedPart===num?2:-1);return}
      if(selectedPart!==-1)selectPart(-1);
      const initial=spread;
      tween(780,p=>{setSpread(initial+(k-initial)*p);$('talkSpread').value=Math.round(spread*100);if(p<1)interactiveDraw()});
      break
    }
    case 6:
      if(k===3){showPhoto(0,0,'beam');return}
      focusSite(['inside','beam',places.beam.top||'beamback'][k]);break;
    case 7:
      if(k===2){openEvidence(0);return}
      focusSite(k?'columnink':'column');break
   }
 }
 function setMenu(v){
   $('talkChapters').setAttribute('aria-expanded',String(v));menu.hidden=!v;
   if(v){setAuto(false);menu.querySelector('[aria-current=step]')?.scrollIntoView({block:'nearest'})}
 }
 function setAuto(next){
   if(next===automatic)return;
   const now=performance.now();automatic=next;
   play.setAttribute('aria-pressed',String(next));play.querySelector('span').textContent=next?'暂停':'自动演示';
   play.querySelector('path').setAttribute('d',next?'M3 3H8V17H3ZM12 3H17V17H12Z':'M4 2L18 10 4 18Z');
   if(!next){pausedTime=now-started;cancelAnimationFrame(resetToken);stopAnim();return}
   started=now-pausedTime;resetToken=requestAnimationFrame(tick)
 }
 function tick(){
   if(!running||!automatic)return;
   const elapsed=(performance.now()-started)/1000,stop=stops[idx];
   $('talkProgress').style.setProperty('--pct',Math.min(100,100*elapsed/stop.duration)+'%');
   if(elapsed>=stop.duration){
      if(idx===stops.length-1){setAuto(false);pausedTime=0;return}
      jump(idx+1,true)
   }else if(eventIndex<stop.events.length&&elapsed>=stop.events[eventIndex][0]){
     const k=stop.events[eventIndex++][1];action(k,true)
   }
   if(automatic)resetToken=requestAnimationFrame(tick)
 }
 function closeOverlays(){
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   if(!$('refCard').hidden)removeReference();
   if(measuring)setMeasure(false);if($('hud').hidden)uiHide(false);
   closeSkyPanel();closePane();stopSkyPlayback();clearPick()
 }
 function jump(n,keep=false){
   if(!running||n<0)return;if(n>=stops.length){end();return}
   if(!keep)setAuto(false);
   stopAnim();setMenu(false);closeOverlays();idx=n;
   const s=stops[idx];
   root.dataset.presenting=String(n+1);
   $('talkStep').textContent=pad(n+1)+' / '+pad(stops.length);
   $('talkTitle').textContent=s.title;$('talkGroup').textContent=s.type;$('talkCopy').textContent=s.line;
   $('talkBack').disabled=n===0;$('talkNext').textContent=n===stops.length-1?'自由漫游':'下一站';
   const selector=n===5?'<input type="range" min="0" max="100" id="talkSpread" aria-label="斗栱分解程度" value="0">':'';
   tools.innerHTML=s.actions.map((a,i)=>'<button type="button" data-demo-action="'+i+'">'+a+'</button>'+(i===0?selector:'')).join('')+
    (n===3?'<input type="range" min="0" max="1439" id="talkTime" aria-label="演示时间"><output for="talkTime" id="talkNow"></output>':'');
   $('talkProgress').innerHTML=stops.map((v,i)=>'<i class="'+(i<n?'past':i===n?'now':'')+'"></i>').join('');
   $('talkProgress').style.setProperty('--pct',automatic?'0%':'100%');
   menu.querySelectorAll('[data-demo-step]').forEach((b,i)=>i===idx?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
   if(n===stops.length-1)tools.append(inviteButton('talkScan'));
   focusSite(s.id);
   sky({...skyDefaults,season:[2,9].includes(idx)?0:2,minutes:n===3?lightTimes()[0]:915});
   peerShow.hidden=n!==5;
   if(n===5){setObject(s.id,0);$('talkSpread').oninput=e=>{setAuto(false);stopAnim();setSpread(+e.target.value/100);interactiveDraw();pick(spread===1?1:spread===0?0:-1)}}
   if(n===3)$('talkTime').oninput=e=>{stopAnim();sky({minutes:+e.target.value});interactiveDraw();pick(-1)};
   pick(n===1?2:0);
   frameScene();dirty=true;started=performance.now();pausedTime=0;eventIndex=0;
 }
 function begin(n=0){
   if(!window.tourReady)return;
   if(running)return jump(n);
   backup={landscape:innerWidth>innerHeight,id:current,climate:{...climate},marked,mode,cam:camera.position.clone(),point:point.clone(),radius,pitch,yaw,fov:camera.fov,lit,doors:doorOpen,shift:doorShift,layers:{...layerState},section,spread,selectedPart,soloPart,projected};
   running=true;document.querySelectorAll("#hud button,#hud input").forEach(b=>{b.dataset.beforeTab=b.getAttribute("tabindex")??"";b.tabIndex=-1});root.dataset.presenting='1';screenEl.hidden=false;launcher.hidden=true;
   jump(n);$('talkNext').focus({preventScroll:true})
 }
 function end(){
   if(!running)return;
   setAuto(false);setMenu(false);stopAnim();closeOverlays();
   running=false;resetToken=0;delete root.dataset.presenting;screenEl.hidden=true;launcher.hidden=false;
   camera.clearViewOffset();const b=backup;go(b.id);updateSky(b.climate);setMarks(b.marked);
   setMode(b.mode,false);point.copy(b.point);radius=b.radius;yaw=b.yaw;pitch=b.pitch;camera.position.copy(b.cam);camera.fov=b.fov;
   setLit(b.lit);doorOpen=b.doors;doorShift=b.shift;setDoorGeometry(true);
   Object.assign(layerState,b.layers);setSection(b.section);layersApply();
   if(exhibit){setSpread(b.spread);selectPart(b.selectedPart);if(b.soloPart&&!soloPart)studyClick('solo')}
   if(projected!==b.projected)useProjection(b.projected);
   camera.updateProjectionMatrix();setCamera();resetTracker();if(b.landscape!==(innerWidth>innerHeight))refit(current);reflect();dirty=true;
   if(location.search.includes('guide=')){
     try{const u=new URL(location.href);u.searchParams.delete('guide');u.hash=current;history.replaceState(null,'',u.href)}catch{}
   }
   document.querySelectorAll("[data-before-tab]").forEach(b=>{if(b.dataset.beforeTab==="")b.removeAttribute("tabindex");else b.setAttribute("tabindex",b.dataset.beforeTab);delete b.dataset.beforeTab});launcher.focus({preventScroll:true})
 }
 launcher.onclick=()=>begin();
 $('talkChapters').onclick=()=>setMenu(menu.hidden);$('talkQuit').onclick=end;
 $('talkBack').onclick=()=>jump(idx-1);$('talkNext').onclick=()=>jump(idx+1);
 menu.innerHTML=stops.map((s,n)=>'<button data-demo-step="'+n+'"><span>'+pad(n+1)+'</span>'+s.title+'</button>').join('')+'<p>'+(touch?'点上下站切换。拖动三维场景可以改变视角。':'左右方向键或翻页笔换站，空格自动演示，Esc 退出。按 J 可重新开始。')+'</p>';
 menu.onclick=e=>{const b=e.target.closest('[data-demo-step]');if(b)jump(+b.dataset.demoStep)};
 const invite=$('talkShare'),field=$('shareURL'),copyButton=$('copyTour');
 function inviteButton(id){
   const b=document.createElement('button');b.id=id;b.type='button';b.className='showQR';b.setAttribute('aria-haspopup','dialog');
   b.innerHTML='<svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM11 12h4v3h3m-6 0v4m3-1h4m-1-7v2"/></svg>观众扫码';
   b.onclick=()=>{
     setAuto(false);stopAnim();setMenu(false);held.clear();joy=[0,0];
     field.hidden=true;copyButton.textContent='复制链接';invite.showModal()
   };return b
 }
 menu.prepend(inviteButton('menuScan'));
 $('backToTalk').onclick=()=>invite.close();
 invite.addEventListener('click',e=>{if(e.target===invite)invite.close()});
 invite.addEventListener('close',()=>{if(running&&document.activeElement===document.body)$('talkChapters').focus({preventScroll:true})});
 copyButton.onclick=async()=>{
   try{await navigator.clipboard.writeText(field.value);copyButton.textContent='已复制'}
   catch{field.hidden=false;field.focus();field.select();copyButton.textContent='手动复制'}
 };
 tools.onclick=e=>{const b=e.target.closest('[data-demo-action]');if(b){setAuto(false);action(+b.dataset.demoAction)}};
 play.onclick=()=>{setMenu(false);if(!automatic&&idx===stops.length-1)jump(0);setAuto(!automatic)};
 $('talkFull').hidden=!document.fullscreenEnabled;
 $('talkFull').onclick=()=>{const r=document.fullscreenElement?document.exitFullscreen():root.requestFullscreen();r?.catch(()=>{})};
 document.addEventListener('fullscreenchange',()=>{$('talkFull').title=document.fullscreenElement?'退出全屏':'全屏演示';frameScene()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)setAuto(false)});
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   if(invite.open){e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();invite.close()}return}
   if(modal()){
     if(running&&['PageDown','PageUp'].includes(e.code)){e.stopImmediatePropagation();e.preventDefault();jump(idx+(e.code==='PageDown'?1:-1))}
     return
   }
   if(!running){
      if(e.code==='KeyJ'&&!e.repeat&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&mode==='orbit'&&!sheet&&$('skyPanel').hidden&&!exhibit){e.preventDefault();e.stopImmediatePropagation();begin()}
      return
   }
   if(e.target.tagName==='INPUT'&&e.code.startsWith('Arrow')){e.stopImmediatePropagation();return}
   if(e.code==='Tab'||e.code==='F11')return;
   if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','Equal','Minus'].includes(e.code)&&!exhibit){
     setAuto(false);stopAnim();return
   }
   const el=e.target;
   if(e.code==='Enter'&&el.tagName==='BUTTON'&&screenEl.contains(el))return;
   e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
   if(e.code==='Escape'){if(menu.hidden)end();else setMenu(false)}
   else if(e.code==='ArrowLeft'||e.code==='PageUp')jump(idx-1);
   else if(['ArrowRight','PageDown','Enter'].includes(e.code))jump(idx+1);
   else if(e.code==='Space')play.click();
   else if(e.code==='Home')jump(0);else if(e.code==='End')jump(stops.length-1)
 },true);
 document.addEventListener('pointerdown',e=>{
   if(!running)return;
   if(!menu.hidden&&!e.target.closest('#talkList,#talkChapters'))setMenu(false);
   if(!e.target.closest('#talkHeader,#talkNav')){setAuto(false);stopAnim()}
 },true);
 world.addEventListener('wheel',()=>{if(running){setAuto(false);stopAnim()}},{passive:true});
 window.addEventListener('resize',reposition);
 if(window.ResizeObserver)new ResizeObserver(()=>{if(running)frameScene()}).observe($('talkFooter'));
 window.addEventListener('tour-ready',()=>{
   reposition();if(innerWidth/innerHeight<.7)refit(current);launcher.hidden=false;
   if(qs.has('guide')||location.hash==='#guide'||window.startGuided)begin(clamp((parseInt(qs.get('guide'),10)||1)-1,0,stops.length-1))
 });
})();
