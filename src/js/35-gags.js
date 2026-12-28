/* ===================== buttons that run away, and the cursors that catch them =====================
   runaway(btn, cfg): the button dodges twice, then four cursors grab its corners and hold it still until it is clicked.
   It never blocks anything: scrolling on leaves it behind, the top bar has a plain resume link, and a click from the
   keyboard works at once.
   cfg.on()     is its scene on screen and still
   cfg.say(t)   where its lines are shown
   cfg.lines    what it says at each dodge, when it is caught, and when it is clicked
   cfg.done()   what the click does (the resume button just follows its link) */
var TOAST=null; /* set in 40-extras.js */
function runaway(btn,cfg){
  var name=btn.textContent,b=cfg.beat,dodges=0,held=false,opened=false,busy=0,x=0,y=0,crew=[],timer=0;
  btn.innerHTML='<span class="rl"></span><i class="ck c0"></i><i class="ck c1"></i><i class="ck c2"></i><i class="ck c3"></i>';
  btn.classList.add('runb');
  var lab=btn.firstChild,CK=$$('.ck',btn),ROT=[180,-90,90,0];lab.textContent=name;
  function on(){return b.vis&&!CUT&&T>=b.start+900&&T<=b.e+250}
  function mid(){var r=R(btn);return{x:r.left+r.width/2,y:r.top+r.height/2}}
  function move(rot,ms,ez){A.remove(btn);A({targets:btn,translateX:x,translateY:y,rotate:rot,duration:ms,easing:ez})}
  /* the emptiest far away place on screen, clear of the words, the other buttons and the scroll cue */
  function away(){
    /* where the button would sit with no movement at all, even if it is still on its way somewhere */
    var q=mid(),m=new DOMMatrix(getComputedStyle(btn).transform),bw=btn.offsetWidth,bh=btn.offsetHeight,r={left:q.x-bw/2,top:q.y-bh/2,width:bw,height:bh},hx=r.left-m.m41,hy=r.top-m.m42,W=innerWidth,H=innerHeight,obs=$$('.pr,.aside,.l1,.l2,.lrow,.lh,.btn',b.el).filter(function(e){return e!==btn}).map(R),nav=R($('#nav')),low=nav.top>H/2?nav.top:H,best=null,bd=-1e9;
    var h=R(hintEl);obs.push({left:h.left-20,right:h.right+20,top:h.top-72,bottom:h.bottom}); /* the cue, and the message that shows above it */
    for(var i=0;i<=10;i++)for(var j=0;j<=14;j++){
      var px=14+i/10*(W-r.width-28),py=62+j/14*(low-r.height-74),hit=0;
      obs.forEach(function(o){var ox=Math.min(px+r.width+8,o.right)-Math.max(px-8,o.left),oy=Math.min(py+r.height+8,o.bottom)-Math.max(py-8,o.top);if(ox>0&&oy>0)hit+=ox*oy});
      var d=Math.hypot(px-r.left,py-r.top),sc=Math.min(d,Math.min(W,H)*.6)-hit*.12+Math.random()*50;
      if(d>70&&sc>bd){bd=sc;best=[px,py]}
    }
    if(best){x=best[0]-hx;y=best[1]-hy}
  }
  function give(k,label,fn,o){var a=AGS[k];a.ovr=Object.assign({on:on,fn:fn,sg:{label:label,clicks:[],grab:!!(o&&o.lock),shape:null,frame:null}},o||{})}
  function dodge(){
    var now=performance.now();if(now<busy||held)return;busy=now+420;
    var n=dodges++;lab.textContent=cfg.names[n];btn.classList.add('loose');away();move(n%2?-7:7,560,'easeOutBack');cfg.say(cfg.lines[n]);
    [n*2,n*2+1].forEach(function(k,j){give(k,j?'GET IT':'COME BACK',function(){var c=mid();return{x:c.x+(j?78:-84),y:c.y+(j?-34:36)}},{u:now+1500})});
    clearTimeout(timer);if(n===1)timer=setTimeout(grab,800);
  }
  function grab(){
    if(!on()){reset();return}
    held=true;btn.classList.remove('loose');btn.classList.add('held');lab.textContent=name;x=y=0;move(0,700,'easeInOutCubic');crew=[0,1,2,3];
    /* each tip sits exactly on a corner, pointing in */
    crew.forEach(function(k,j){give(k,j===3&&!cfg.quiet?'GOT IT. CLICK NOW':'',function(){var r=R(CK[j]);return{x:r.left-1.6,y:r.top-1.6}},{lock:1,rot:ROT[j]})});
    cfg.say(cfg.lines[2]);
  }
  function open(){
    opened=true;held=false;btn.classList.remove('held');var n=performance.now();
    CFB=CFB.filter(function(c){return c.k==='T'||n-c.t0<3000});CFB.push({k:'W',t0:n,n:90,v:.65,o:mid});
    crew.forEach(function(k,j){var a=AGS[k];if(a.ovr){a.ovr.sg={label:['FINALLY','WORTH IT','YAY','PHEW'][j],clicks:[],grab:false,shape:null,frame:null};a.ovr.u=n+1300;a.ovr.lock=0}a.spinT=n+j*80;a.spinDeg=360;a.spinDur=800});
    crew=[];cfg.say(cfg.lines[3]);if(cfg.done)cfg.done();
  }
  function reset(){clearTimeout(timer);dodges=0;held=false;crew=[];x=y=0;A.remove(btn);btn.style.transform='';btn.classList.remove('held','loose');if(!opened)lab.textContent=name;cfg.say('')}
  btn.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!opened&&!held&&dodges<2&&on())dodge()});
  btn.addEventListener('click',function(e){
    if(opened&&!cfg.done)return;                          /* a link that was caught stays a link */
    if(opened){e.preventDefault();return}
    if(e.detail!==0&&!held){e.preventDefault();if(dodges<2)dodge();return}
    open();
  });
  var was=false;
  HOOKS.push(function(){var o=b.vis;if(was&&!o&&(dodges||x||y))reset();was=o});
}
(function(){
  if(reduce)return;
  var hello=beatAt('hello'),lim=beatAt('limit'),rb=$('[data-run=resume]',hello.el);
  if(rb)runaway(rb,{beat:hello,names:['Nope','Too slow'],lines:['The film is better.','Almost.','Fine. They caught it. Click it now.','Opening the normal resume.'],say:function(t){if(t&&TOAST)TOAST(t,1700)}});

  /* the usage limit window */
  var w=$('.lim',lim.el),l1=$('.l1',w),l2=$('.l2',w),hint=$('.lh',w),ck=$('.lck',w),tag=$('.lt',w),pct=$('em',w),sw=false,t0=0,last='';
  function say(t){hint.textContent=t||(sw?'Now scroll on.':'Pick one. Or just scroll on.');hint.classList.remove('pop');void hint.offsetWidth;hint.classList.add('pop')}
  runaway($('[data-run=limit]',w),{beat:lim,quiet:true,names:['Nope','Too slow'],lines:['Too slow.','Almost.','They caught it. Click it now.','Switched. Do not tell the paid one.'],say:say,done:function(){
    sw=true;w.classList.add('done');l1.textContent='Switched to a free model.';l2.textContent='It is confident and sometimes wrong. So I check everything it writes.';tag.textContent='FREE MODEL';pct.textContent='Plenty';
  }});
  var W=['Bold choice.','Still 4 hours. Roughly.','You could make tea. Several teas.','Or just scroll on.'],wi=0;
  $('.lwait',w).addEventListener('click',function(){if(sw)return;w.classList.remove('shk');void w.offsetWidth;w.classList.add('shk');say(W[wi++%W.length])});
  /* the clock really counts down */
  HOOKS.push(function(dt,now){if(!lim.vis){t0=0;return}if(!t0)t0=now;var s=sw?0:Math.max(0,17520-Math.floor((now-t0)/1000)),t=pad(Math.floor(s/3600))+':'+mmss(s%3600);if(t!==last){last=t;ck.textContent=t}});
})();
