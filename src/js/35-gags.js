/* ===================== the two gags: the usage limit window, and the resume button that plays hard to get =====================
   Both are the original ones, word for word, because Raghav asked for exactly that. The usage limit window blocks the
   scroll until the free model button is caught and clicked (it stays open for the rest of the visit). The section
   buttons in the bar may still jump past it, so nobody is locked out of the contact page. */
var TOAST=null; /* set in 40-extras.js */

/* ---- usage limit reached. The free model button runs away three times, then the interns hold it still ---- */
var LIM=null;
(function(){
  var ps=null;BEATS.forEach(function(b){if(b.id==='limit')ps=b});if(!ps)return;
  var el=$('#limit'),btn=$('#limBtn'),wt=$('#limWait'),l1=$('#limL1'),l2=$('#limL2'),hint=$('#limHint'),clk=$('#limClock'),tag=$('#limTag'),pct=$('#limPct');
  LIM={t0:ps.start+300,gate:ps.start+680,y:0,open:false,w0:null,ct:-1e9,el:el,state:-1,dodges:0,held:false,lastD:0,skip:false};
  LIM.i=SC.indexOf(ps);LIM.passed=false;
  try{LIM.open=sessionStorage.getItem('limOpen')==='1'}catch(e){}
  var slp=-1;for(var k=0;k<6&&slp<0;k++)if(segFree(k,LIM.t0+200,LIM.gate+1300))slp=k;if(slp<0)slp=0;
  seg(slp,LIM.t0+200,LIM.gate+1300,function(){var r=R(el);return innerWidth<860||innerHeight<500?{x:r.left+r.width*.3,y:r.top-49}:{x:r.right-270,y:r.top+48}},{label:'!USAGE FULL. SLEEPING'});
  var asg=AGS[slp].segs[AGS[slp].segs.length-1];LIM.ag=slp;
  Object.defineProperty(asg,'label',{get:function(){return LIM.open&&T>=LIM.gate-5?'SWITCHING MODEL':'!USAGE FULL. SLEEPING'}});
  function live(){return !LIM.open&&T>=LIM.gate-5&&el.style.visibility==='visible'}
  function vis(){return el.style.visibility==='visible'}
  function say(t){hint.textContent=t;hint.classList.remove('pop');void hint.offsetWidth;hint.classList.add('pop')}
  var TAUNT=['Nope. Too slow.','Almost. Not really.','Fine. The interns will hold it still.'],SPOT=[[.92,.04],[.02,.62],[.62,.9]],LBL=['[ NOPE ]','[ TOO SLOW ]','[ USE A FREE MODEL ]'],bx=0,by=0;
  function moveBtn(r,dur,ez){A.remove(btn);A({targets:btn,translateX:bx,translateY:by,rotate:r,duration:dur,easing:ez||'easeOutElastic(1, .55)'})}
  var HL=['!','!','!','!'],HP=[[0,0],[1,0],[0,1],[1,1]],ESC=['!NOOO','!IT ESCAPED','!COME BACK','!WHY'],SPOT2=[[.92,.62],[.06,.86],[.55,.86],[.92,.86]];
  function hold(){
    if(LIM.open)return;
    LIM.held=true;btn.classList.add('held');el.classList.add('holding');bx=0;by=0;moveBtn(0,650,'easeOutBack');
    var ids=[];for(var i=0;i<6&&ids.length<4;i++)if(i!==LIM.ag)ids.push(i);LIM.holders=ids;
    /* each cursor's tip sits exactly on a corner, pointing in, with its body outside the button */
    var ROT=[180,-90,90,0];
    ids.forEach(function(ai,j){var h=HP[j];AGS[ai].ovr={lock:1,rot:ROT[j],fn:function(){var r=R(btn);return{x:r.left+r.width*h[0]-2,y:r.top+r.height*h[1]-2}},sg:{label:HL[j],clicks:[],grab:true,shape:null,frame:null},on:vis}});
    say(LIM.round?'They dragged it back. Quick.':'Fine. The interns are holding it still. Click it.');
    clearTimeout(LIM.bt);LIM.bt=setTimeout(breakFree,3000);
  }
  function breakFree(){
    if(LIM.open||!LIM.held||!vis())return;
    LIM.held=false;btn.classList.remove('held');el.classList.remove('holding');var rd=LIM.round=(LIM.round||0)+1,n=performance.now(),r=R(btn);
    LIM.holders.forEach(function(ai,j){var a=AGS[ai],h=HP[j],x0=r.left+r.width*h[0],y0=r.top+r.height*h[1],dx=h[0]?1:-1,dy=h[1]?1:-1;
      a.ovr={fn:function(){return{x:x0+dx*110,y:y0+dy*80}},sg:{label:ESC[j],clicks:[],grab:false,shape:null,frame:null},on:vis,u:n+900};a.spinT=n;a.spinDeg=-720;a.spinDur=850});
    var D=R(el),sp=SPOT2[(rd-1)%SPOT2.length],baseL=r.left-bx,baseT=r.top-by;
    bx=D.left+16+sp[0]*(D.width-r.width-32)-baseL;by=D.top+16+sp[1]*(D.height-r.height-32)-baseT;
    moveBtn((rd%2?-1:1)*10,640);
    say('It broke free. Typical.');
    setTimeout(function(){if(!LIM.open&&vis())hold()},1400);
  }
  function dodge(){
    var now=performance.now();if(now-LIM.lastD<380||LIM.dodges>=3)return;LIM.lastD=now;
    var n=LIM.dodges++,sp=SPOT[n];
    btn.textContent=LBL[n];
    var D=R(el),B=R(btn),baseL=B.left-bx,baseT=B.top-by;
    bx=D.left+16+sp[0]*(D.width-B.width-32)-baseL;by=D.top+16+sp[1]*(D.height-B.height-32)-baseT;
    moveBtn((n%2?-1:1)*(8+n*4),640);
    say(TAUNT[n]);
    var a=AGS[LIM.ag];a.spinT=now;a.spinDeg=360;a.spinDur=700;
    if(n===2)setTimeout(hold,560);
  }
  function openGate(){
    LIM.open=true;LIM.ct=performance.now();try{sessionStorage.setItem('limOpen','1')}catch(e){}
    if(LIM.setTrack)LIM.setTrack();
    btn.classList.remove('held');el.classList.remove('holding');clearTimeout(LIM.bt);
    var n=performance.now();
    CFB.push({k:'W',t0:n,n:110,v:.75,o:function(){var r=R(btn);return{x:r.left+r.width/2,y:r.top+r.height/2}}});
    var YAY=['!WE DID IT','!FREEDOM','!WORTH IT','!YAY'];
    (LIM.holders||[]).forEach(function(ai,j){var a=AGS[ai];if(a.ovr){a.ovr.sg={label:YAY[j],clicks:[],grab:false,shape:null,frame:null};a.ovr.u=n+1500}a.spinT=n+j*90;a.spinDeg=360;a.spinDur=800;a.pulseT=n});
    var a=AGS[LIM.ag];a.spinT=n;a.spinDeg=360;a.spinDur=750;a.pulseT=n;
    say('Switched. Do not tell the paid one.');
  }
  function tryOpen(){if(!live())return;if(!LIM.held){if(LIM.dodges<3)dodge();else say('Hold on. The interns are on it.');return}openGate()}
  btn.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&live()&&!LIM.held)dodge()});
  btn.addEventListener('pointerdown',function(e){if(!live()||LIM.held)return;e.preventDefault();LIM.skip=true;dodge()});
  btn.addEventListener('click',function(){if(LIM.skip){LIM.skip=false;return}tryOpen()});
  btn.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '||e.key==='Spacebar'){e.preventDefault();e.stopPropagation();tryOpen()}});
  var WAITS=['Bold strategy.','Still 4 hours. Roughly.','You could make tea. Several teas.','The agents are snoring.','Okay. Respect the commitment.'],wi=0,ni=0;
  function shake(){el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk')}
  function waitIt(){if(!live())return;shake();say(WAITS[wi++%WAITS.length])}
  wt.addEventListener('click',waitIt);wt.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();waitIt()}});
  var lastS=0,ty=0;
  function nudge(){var n=performance.now();if(!live()||n-lastS<500||LIM.passed)return;lastS=n;shake();if(++ni%3===1)say('Scrolling will not fix this.')}
  addEventListener('wheel',function(e){if(e.deltaY>0)nudge()},{passive:true});
  addEventListener('touchstart',function(e){ty=e.touches[0].clientY},{passive:true});
  addEventListener('touchmove',function(e){if(e.touches[0].clientY<ty-6)nudge()},{passive:true});
  addEventListener('keydown',function(e){if(e.target===btn||e.target===wt)return;if(e.key===' '&&!e.shiftKey||e.key==='PageDown'||e.key==='ArrowDown'||e.key==='End')nudge()});
  function hms(s){return pad(Math.floor(s/3600))+':'+pad(Math.floor(s/60)%60)+':'+pad(s%60)}
  LIM.nudge=nudge;
  LIM.frame=function(){
    var u=clamp((T-LIM.t0)/380,0,1),v=Math.max(clamp((T-LIM.gate-900)/450,0,1),0),op=Math.min(eo(u),1-v);
    if(op<=0.001){if(LIM.state!==-1){el.style.visibility='hidden';el.style.opacity=0;el.style.pointerEvents='none';el.classList.remove('gate');el.setAttribute('aria-hidden','true');LIM.state=-1}return}
    if(LIM.state===-1)el.setAttribute('aria-hidden','false');
    el.style.visibility='visible';el.style.opacity=op.toFixed(3);
    el.style.transform='translate(-50%,-50%) scale('+(.9+.1*eo(u)).toFixed(3)+')';
    var done=LIM.open&&T>=LIM.gate-5,st=done?1:0,lv=live();
    el.style.pointerEvents=lv?'auto':'none';el.classList.toggle('gate',lv);
    if(st!==LIM.state){LIM.state=st;el.classList.toggle('done',done);
      l1.textContent=done?'Switched to a free model.':'Usage limit reached.';
      l2.textContent=done?'It is very confident and sometimes wrong. So everything it writes gets checked against the source.':'The agents thought so hard they ran out of thoughts.';
      tag.textContent=done?'FREE MODEL // ONLINE':'USAGE // 100%';pct.textContent=done?'PLENTY':'0%';
      if(!done&&!LIM.dodges)hint.textContent='Pick one. Choose wisely.';
    }
    var tx;
    if(done)tx='00:00:00';
    else{var ex=0;if(!LIM.open&&T>=LIM.gate-5){if(LIM.w0===null)LIM.w0=performance.now();ex=performance.now()-LIM.w0}else LIM.w0=null;tx=hms(Math.max(0,4*3600+52*60-Math.floor(ex/1000)))}
    if(clk.textContent!==tx)clk.textContent=tx;
  };
})();
AGS.forEach(function(a){a.segs.sort(function(x,y){return x.t0-y.t0})});
if(LIM&&!reduce){LIM.setTrack=setTrack;setTrack()}

/* ---- runaway(a, cfg) makes a link flee three times, get chased by interns, get pinned by its real corners (measured from
   markers inside it, since the film's camera can tilt it), break free after 3 seconds, and work when clicked while pinned.
   cfg.vis() is it on screen, cfg.obstacles() rects it must not land on, cfg.labels the three labels it shows (the last is
   its real one), cfg.onOpen() extra things to do once it is clicked ---- */
function runaway(a,cfg){
  a.innerHTML='<span class="rl">'+esc(a.textContent)+'</span><i class="ck a1"></i><i class="ck a2"></i><i class="ck a3"></i><i class="ck a4"></i>';
  a.classList.add('runaway');
  var lab=a.querySelector('.rl'),CK=$$('.ck',a);
  var dodges=0,held=false,round=0,lastD=0,skip=false,bx=0,by=0,bt=0,holders=[],chasers=[],opened=false;
  var LBL=cfg.labels;
  var TAUNT=['Nope. Too slow.','It is a good film. Promise.','Fine. The interns are on it.'];
  var ROT=[180,-90,90,0],ESC=['!NOOO','!IT ESCAPED','!COME BACK','!WHY'];
  var CH=[['!AFTER IT','!THERE IT GOES'],['!LEFT. NO, RIGHT','!I GOT THIS'],['!CORNER IT','!GET IT','!NOW WE HAVE IT']];
  function say(t,ms){TOAST&&TOAST(t,ms||1500)}
  function vis(){return cfg.vis()&&a.getBoundingClientRect().width>0}
  function corner(j){var r=CK[j].getBoundingClientRect();return{x:r.left-2,y:r.top-2}}
  function center(){var r=a.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}
  function move(ez,dur,rot){A.remove(a);A({targets:a,translateX:bx,translateY:by,rotate:rot||0,duration:dur||640,easing:ez||'easeOutElastic(1, .55)'})}
  /* the emptiest place far away: clear of the words, the other buttons, the bars and the scroll cue */
  function jump(){
    var W=innerWidth,H=innerHeight,q=center(),m=new DOMMatrix(getComputedStyle(a).transform),w=a.offsetWidth,h=a.offsetHeight,cx=q.x-w/2,cy=q.y-h/2,hx=cx-m.m41,hy=cy-m.m42,nav=R($('#nav')),low=nav.top>H/2?nav.top:H,obs=cfg.obstacles().slice(),best=null,bd=-1e9,hr=R(hintEl);
    obs.push({left:hr.left-20,right:hr.right+20,top:hr.top-72,bottom:hr.bottom});
    for(var i=0;i<=10;i++)for(var j=0;j<=14;j++){
      var px=14+i/10*(W-w-28),py=62+j/14*(low-h-74),hit=0;
      obs.forEach(function(o){var ox=Math.min(px+w+8,o.right)-Math.max(px-8,o.left),oy=Math.min(py+h+8,o.bottom)-Math.max(py-8,o.top);if(ox>0&&oy>0)hit+=ox*oy});
      var d=Math.hypot(px-cx,py-cy),sc=Math.min(d,Math.min(W,H)*.75)-hit*.12+Math.random()*50;
      if(d>70&&sc>bd){bd=sc;best=[px,py]}
    }
    if(best){bx=best[0]-hx;by=best[1]-hy}
  }
  function freeIds(n){var ids=[];for(var i=0;i<6&&ids.length<n;i++)if(!AGS[i].ovr||AGS[i].ovr.res)ids.push(i);return ids}
  function chase(n){
    var lines=CH[Math.min(n,CH.length-1)],now=performance.now(),ids=freeIds(n===2?3:2);chasers=ids;
    ids.forEach(function(ai,j){var off=[[-70,34],[80,-30],[-24,64]][j];
      AGS[ai].ovr={res:1,fn:function(){var c=center();return{x:c.x+off[0],y:c.y+off[1]}},sg:{label:lines[j%lines.length],clicks:[],grab:false,shape:null,frame:null},on:vis,u:n===2?0:now+1500}});
  }
  function letGo(list){list.forEach(function(ai){var g=AGS[ai];if(g.ovr&&g.ovr.res)g.ovr=null})}
  function hold(){
    if(opened||!vis())return;held=true;a.classList.add('held');bx=0;by=0;move('easeOutBack',650);
    letGo(chasers);chasers=[];holders=freeIds(4);
    holders.forEach(function(ai,j){AGS[ai].ovr={res:1,lock:1,rot:ROT[j],fn:function(){return corner(j)},sg:{label:j===3?'!NOW. CLICK IT':'!',clicks:[],grab:true,shape:null,frame:null},on:vis}});
    say(round?'They dragged it back. Click it.':'Got it. Click it now.',2200);
    clearTimeout(bt);bt=setTimeout(breakFree,3000);
  }
  function breakFree(){
    if(opened||!held)return;
    if(!vis()){held=false;a.classList.remove('held');letGo(holders);holders=[];return}
    held=false;a.classList.remove('held');round++;var n=performance.now();
    holders.forEach(function(ai,j){var g=AGS[ai],c=corner(j),dx=j%2?1:-1,dy=j>1?1:-1;
      g.ovr={res:1,fn:function(){return{x:c.x+dx*110,y:c.y+dy*80}},sg:{label:ESC[j],clicks:[],grab:false,shape:null,frame:null},on:vis,u:n+900};g.spinT=n;g.spinDeg=-720;g.spinDur=850});
    holders=[];jump();move(null,640,(round%2?-1:1)*10);
    say('It broke free. Typical.');
    setTimeout(function(){if(!opened&&vis()){chase(2);setTimeout(function(){if(!opened&&vis())hold()},700)}},700);
  }
  function dodge(){
    var now=performance.now();if(held||opened||dodges>=3||now-lastD<380)return;lastD=now;
    var n=dodges++;lab.textContent=LBL[n];jump();move(null,640,(n%2?-1:1)*(8+n*4));say(TAUNT[n]);chase(n);
    if(n===2)setTimeout(hold,900);
  }
  function opening(){
    opened=true;held=false;clearTimeout(bt);a.classList.remove('held');var n=performance.now();
    CFB.push({k:'W',t0:n,n:90,v:.65,o:center});
    var YAY=['!FINALLY','!READ IT ALL','!WORTH IT','!YAY'];
    holders.forEach(function(ai,j){var g=AGS[ai];if(g.ovr){g.ovr.sg={label:YAY[j],clicks:[],grab:false,shape:null,frame:null};g.ovr.lock=0;g.ovr.u=n+1500}g.spinT=n+j*90;g.spinDeg=360;g.spinDur=800});
    holders=[];say('Fair enough. Opening the resume.',1800);
    setTimeout(function(){bx=0;by=0;move('easeOutExpo',600)},900);
    if(cfg.onOpen)cfg.onOpen();
  }
  function blocked(){return !opened&&!held&&vis()}
  function nope(){if(dodges<3)dodge();else say('Wait for it. The interns are on it.')}
  a.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&blocked())dodge()});
  a.addEventListener('pointerdown',function(e){if(blocked()){e.preventDefault();skip=true;nope()}});
  a.addEventListener('click',function(e){if(skip){skip=false;e.preventDefault();return}if(blocked()){e.preventDefault();nope();return}if(held)opening()});
  a.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&blocked()){e.preventDefault();e.stopPropagation();nope()}});
  HOOKS.push(function(){if((held||holders.length||chasers.length)&&!vis()){held=false;clearTimeout(bt);a.classList.remove('held');letGo(holders.concat(chasers));holders=[];chasers=[]}});
  /* scrolled away: next time it starts over */
  var was=false;HOOKS.push(function(){var v=BEATS[0].vis;if(was&&!v){clearTimeout(bt);held=false;opened=false;dodges=0;round=0;lab.textContent=LBL[2];bx=0;by=0;A.remove(a);a.style.transform='';a.classList.remove('held')}was=v});
  return {reset:function(){opened=false;dodges=0;round=0;lab.textContent=LBL[2];bx=0;by=0;move('easeOutExpo',300)}};
}

/* the first slide's resume button */
(function(){
  if(reduce)return;
  var a=document.querySelector('.rsm a');if(!a)return;
  runaway(a,{
    labels:['[ NOPE ]','[ WATCH THE FILM FIRST ]','[ JUST GIVE ME THE RESUME ]'],
    vis:function(){var b=BEATS[0];return b&&b.vis&&!CUT&&getComputedStyle(a.parentNode).visibility!=='hidden'},
    obstacles:function(){return $$('.pr,.pxn,.aside',BEATS[0].el).map(R)}
  });
})();
