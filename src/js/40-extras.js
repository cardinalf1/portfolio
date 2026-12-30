/* ===================== around the film: loading slate, toast, buttons, links to a scene, printing ===================== */
(function(){
  /* printing: the whole film laid out as a plain page, every element in its final state */
  function resetCaches(){BEATS.forEach(function(b){b.dk=null;b.items.forEach(function(it){it.key='';it.ck=null;it.el._v=null;it.el._ty=null;
    if(it.fx==='chars')it.lines.forEach(function(l){l.nc=-1;l.nw=-1;l.cs.forEach(function(c){c.v=-1;c.y=null})});if(it.fx==='type')it.ws.forEach(function(w){w.u=-1})})})}
  var html=document.documentElement,wasStatic=false;
  addEventListener('beforeprint',function(){if(html.classList.contains('printing'))return;wasStatic=html.classList.contains('static');html.classList.add('static','printing');BEATS.forEach(function(b){b.el.classList.add('on');beatFinal(b)})});
  addEventListener('afterprint',function(){if(!html.classList.contains('printing'))return;html.classList.remove('printing');if(!wasStatic){html.classList.remove('static');BEATS.forEach(function(b){b.vis=null});resetCaches()}});

  var rs=$('#hRs');if(SITE.resume)rs.href=SITE.resume;else rs.style.display='none';

  /* toast */
  var toastEl=$('#toast'),tAn=null,tOff=0;
  function toast(msg,ms){
    toastEl.textContent=msg;if(tAn)tAn.pause();
    /* it takes the place of the scroll cue for a moment, so it covers no words */
    clearTimeout(tOff);hintEl.classList.add('away');tOff=setTimeout(function(){hintEl.classList.remove('away')},(ms||2200)+500);
    tAn=A.timeline({easing:'easeOutExpo'})
      .add({targets:toastEl,opacity:[0,1],translateY:[14,0],translateX:['-50%','-50%'],duration:450})
      .add({targets:toastEl,opacity:[1,0],translateY:[0,-8],translateX:['-50%','-50%'],duration:420,easing:'easeInQuad'},(ms||2200));
  }
  /* copy the email. It happens by itself on the contact scene. Some browsers (iPhone above all) only allow it
     after a tap, so then it waits for the next tap anywhere. The button says Copied only when it really was. */
  var waiting=null,TAPS=['pointerup','touchend','keydown'];
  TOAST=toast;COPYWAIT=function(){return !!waiting};
  function copy(btn,auto){
    var em=SITE.email;
    function ok(){waiting=null;btn.textContent='Email copied';toast('My email is copied. Just paste it.',3200);CFB.push({k:'W',t0:performance.now(),n:90,v:.6,o:function(){var r=R(btn);return{x:r.left+r.width/2,y:r.top}}})}
    function no(){if(auto){waiting=btn;toast('Tap anywhere to copy my email.',3500)}else toast(em,4000)}
    function old(){try{var ta=document.createElement('textarea');ta.value=em;ta.readOnly=true;ta.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.appendChild(ta);ta.select();var r=document.execCommand('copy');document.body.removeChild(ta);if(r)ok();else no()}catch(e){no()}}
    try{navigator.clipboard.writeText(em).then(ok,old)}catch(e){old()}
  }
  TAPS.forEach(function(n){addEventListener(n,function(e){var b=waiting;if(!b||(e.target.closest&&e.target.closest('[data-end=copy]')))return;waiting=null;copy(b,true)},{passive:true})});
  AUTOCOPY=function(on,btn){if(on)copy(btn,true);else{waiting=null;btn.textContent='Copy email'}};
  stage.addEventListener('click',function(e){var b=e.target.closest('[data-end]');if(!b)return;if(b.getAttribute('data-end')==='copy')copy(b);else if(reduce)window.scrollTo(0,0);else goScene(0)});
  if(reduce){
    /* no film: the email copies itself when its button scrolls into view */
    var cb=$('[data-end=copy]');if(cb&&window.IntersectionObserver){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();copy(cb,true)}},{threshold:1});io.observe(cb)}
    return}


  /* ---- small jokes. None of them change the film ---- */
  var TITLE=document.title,endT2=false;
  try{
    console.log('%cRAGHAV BAHADUR // PORTFOLIO FILM','font:700 12px monospace;letter-spacing:.2em;color:#fff;background:#000;padding:6px 10px;border:1px solid #fff');
    console.log('%cYou opened the console. The agents noticed.\nEmail: '+SITE.email,'font:12px/1.6 monospace;color:#8B8B93');
  }catch(e){}
  if(new Date().getHours()<5)$('#slL').textContent='It is late. This takes about two minutes.';
  /* a paused film says so in the tab */
  document.addEventListener('visibilitychange',function(){document.title=document.hidden?'Paused. The agents are waiting.':TITLE});
  HOOKS.push(function(){var e=T>=total-50;if(e!==endT2&&!document.hidden){endT2=e;document.title=e?'Thanks for scrolling.':TITLE}});
  /* copying anything but the email gets a note */
  document.addEventListener('copy',function(){var sel=String(window.getSelection&&getSelection()||'');if(sel&&sel.indexOf(SITE.email)<0)toast('Copying is fine. Hiring is better.')});
  /* nobody scrolling? an intern comes to check */
  var lastIn=performance.now(),idleOn=false,IDL=['!STILL THERE?','!HELLO?','!SCROLL. PLEASE.','!WE GET PAID PER SCROLL','!(WE DO NOT GET PAID)','!FINE. I WILL WAIT.'];
  ['wheel','pointerdown','keydown','touchstart','scroll'].forEach(function(n){addEventListener(n,function(){lastIn=performance.now();if(idleOn){idleOn=false;var a=AGS[5];if(a.ovr&&a.ovr.idle)a.ovr.u=performance.now()}},{passive:true})});
  HOOKS.push(function(dt,now){
    if(!started||idleOn||now-lastIn<9000||T>=total-50||(gated()&&T>=LIM.gate-5)||SWARM.u>now)return;
    idleOn=true;var t0=now;
    AGS[5].ovr={idle:1,fn:function(){var n2=performance.now(),k=Math.min(1,(n2-t0)/900);return{x:innerWidth*(1.05-.2*k)+Math.sin(n2*.0011)*30,y:innerHeight*.14+Math.cos(n2*.0013)*14}},on:function(){return true},
      sg:{get label(){return IDL[Math.min(IDL.length-1,Math.floor((performance.now()-t0)/2200))]},clicks:[],grab:false,shape:null,frame:null}};
  });
  /* hidden: the Konami code, a few typed words */
  var KON=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'],kon=0,typed='';
  function swarm(mode,ms,labels){
    var now=performance.now();SWARM.mode=mode;SWARM.t0=now;SWARM.u=now+ms;
    SWARM.sg=AGS.map(function(a,i){a.bw=0;return{label:labels[i],clicks:[],shape:null,frame:null,grab:false}});
  }
  var WORDS={
    sudo:function(){toast('Permission denied. Nice try.')},
    hire:function(){toast('Rolling to contact.');goChap('Contact')},
    opus:function(){toast('At your service. Within usage limits.')}
  };
  addEventListener('keydown',function(e){
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    var tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA')return;
    var k=e.key;
    var kk=k.length===1?k.toLowerCase():k;
    kon=kk===KON[kon]?kon+1:(kk===KON[0]?1:0);
    if(kon===KON.length){kon=0;swarm('mouse',8000,AGS.map(function(a,i){return i?'!0'+(i+1):'!FOLLOWING YOU'}));toast('Swarm mode. They like you.');}
    if(k.length===1&&/[a-z]/i.test(k)){typed=(typed+k.toLowerCase()).slice(-8);for(var w in WORDS){if(typed.slice(-w.length)===w){typed='';WORDS[w]();break}}}
  });

  /* hidden: poke a cursor and it answers back */
  var QUIPS=['I am working here','That tickles','Hands off the cursor','No, you click it','Still within limits','I saw that','Ask the other one','Back to work'],qi=0;
  addEventListener('pointerdown',function(e){
    var now=performance.now();
    for(var i=0;i<AGS.length;i++){var a=AGS[i];if(a.op<.5)continue;
      if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<30){a.quip={t:QUIPS[qi++%QUIPS.length].toUpperCase(),u:now+1800};a.spinT=now;a.spinDeg=-360;a.spinDur=700;a.pulseT=now;break}}
  },{passive:true});

  /* hidden: keep scrolling after the end for a post-credits scene */
  var endHits=0,endT=0,ty0=0;
  function endPush(){
    if(T<total-60)return;var now=performance.now();if(now-endT>2600)endHits=0;endT=now;
    if(++endHits>=3&&now>SWARM.u+600){endHits=0;swarm('line',6500,['!THANKS','!FOR','!SCROLLING.','!SEE','!YOU','!SOON.']);setTimeout(function(){toast('No cursors were harmed in the making of this film.',3200)},1800)}
  }
  addEventListener('wheel',function(e){if(e.deltaY>0)endPush()},{passive:true});
  addEventListener('touchstart',function(e){ty0=e.touches[0].clientY},{passive:true});
  addEventListener('touchend',function(e){var t=e.changedTouches[0];if(t&&t.clientY<ty0-30)endPush()},{passive:true});
  addEventListener('keydown',function(e){if(e.key==='PageDown'||e.key==='ArrowDown'||e.key==='End'||(e.key===' '&&!e.shiftKey))endPush()});


  /* section buttons, and the name goes back to the start */
  $$('#nav button').forEach(function(a){a.addEventListener('click',function(){goChap(a.getAttribute('data-c'))})});
  var nm=$('#hName');nm.addEventListener('click',function(){goScene(0)});nm.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();goScene(0)}});

  /* links to a scene: #projects, #contact and so on */
  function slug(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-')}
  var want=location.hash.slice(1),first=-1;if(want==='my-team')want='cardinal';
  if(want)SC.forEach(function(b,i){if(first<0&&(slug(b.chap)===want||slug(b.nm)===want))first=i});
  var slate=$('#slate'),vhs=$('#vhs'),sp=0;
  HOOKS.push(function(dt,now,dT){
    if(first>=0&&started){introCur=INTRO;goScene(first,true);T=TT=lastT=SC[first].s-1500;TV=0;first=-1}
    /* slate: holds while the page loads, then fades as the film starts */
    var so=!started?1:1-clamp((T-350)/550,0,1);
    if(so<=0){if(slate.style.display!=='none')slate.style.display='none'}
    else{if(slate.style.display==='none')slate.style.display='';slate.style.opacity=so.toFixed(3)}
    /* tape lines while rewinding */
    sp+=(dT/Math.max(dt,.001)-sp)*(1-Math.exp(-dt*6));
    var vo=clamp((-sp-1500)/6000,0,.5);
    if(vo>.005){vhs.style.opacity=vo.toFixed(3);vhs.style.backgroundPosition='0 '+((now*.9)%400).toFixed(0)+'px'}else if(vhs.style.opacity!=='0')vhs.style.opacity=0;
  });
})();
