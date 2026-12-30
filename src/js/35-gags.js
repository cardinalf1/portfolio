/* ===================== the usage limit window =====================
   It is the original one, word for word, because Raghav asked for exactly that. The usage limit window blocks the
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
