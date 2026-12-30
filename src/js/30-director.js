/* ===================== director: scroll is the playhead, agents do the work =====================
   There are no pages. The film is one stream of "beats". A beat is a small composition of elements.
   Each element enters on its own, holds, and leaves on its own, and the next beat starts arriving
   while the last one is still leaving. Every style here is a pure function of the playhead T. */
var OUT=650,OVB=0,GAP=180,T=0,total=0,started=false,INTRO=3600,introCur=0,lenis=null,lastT=0;
var TV=0,HOOKS=[],SWARM={u:0,t0:0,mode:'',sg:null},PMX=-999,PMY=-999;
var NZ=null;try{if(window.SimplexNoise)NZ=new SimplexNoise('raghav')}catch(e){NZ=null}
var stage=$('#stage'),fadeEl=$('#fade'),hudTc=$('#hTc'),progI=$('#progI'),trackEl=$('#track'),hintEl=$('#hint'),agLayer=$('#agents');
function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function ease4(x){return x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2}
function eo(x){return 1-Math.pow(1-x,3)}
function eo4(x){return 1-Math.pow(1-x,4)}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function sqi(c){return '<i class="sq '+c+'"></i>'}
function R(el){return el.getBoundingClientRect()}

/* ===================== the agents ===================== */
function shapeOf(l){return /^(SELECTING|WRITING|TYPING|READING|DICTATING|HIGHLIGHTING)$/.test(l)?'ib':/^(RESIZING|STAMPING|PLACING)$/.test(l)?'cr':l==='DRAWING'?'pn':'ar'}
var AGS=[0,1,2,3,4,5].map(function(i){
  var gh=[];
  for(var g=0;g<6;g++){var ge=document.createElement('div');ge.className='gh';ge.innerHTML=ARROW;agLayer.appendChild(ge);gh.push({el:ge,x:-300,y:-300})}
  var el=document.createElement('div');el.className='ag a'+(i+1);
  el.innerHTML='<i class="rg"></i><div class="cu">'+ARROW.replace('<svg ','<svg class="s ar on" ')+SHP+'</div><b class="tg"></b><i class="rp"></i>';
  var fr=document.createElement('div');fr.className='fr';fr.innerHTML='<i></i><i></i><i></i><i></i><b></b>';agLayer.appendChild(fr);
  agLayer.appendChild(el);
  return {fr:fr,frb:fr.lastChild,frOn:false,shp:'ar',el:el,cu:$('.cu',el),rg:$('.rg',el),tag:$('.tg',el),rp:$('.rp',el),gh:gh,segs:[],x:-300,y:-300,vx:0,vy:0,op:0,lab:'',grab:false,lean:0,spinT:-1e9,spinDeg:0,spinDur:800,pulseT:-1e9,pT:null};
});
function seg(a,t0,t1,fn,o){o=o||{};AGS[a].segs.push({t0:t0,t1:t1,fn:fn,label:o.label||'WORKING',grab:!!o.grab,clicks:o.clicks||[],shape:o.shape||null,frame:o.frame||null,fbadge:!!o.fbadge})}
function segFree(a,t0,t1){return AGS[a].segs.every(function(s){return s.t1<t0-120||s.t0>t1+120})}
var agRR=0;
function pickAg(t0,t1){for(var k=0;k<6;k++){var a=(agRR+k)%6;if(segFree(a,t0,t1)){agRR=a+1;return a}}return -1}
var EXD=[[1,-1],[-1,-1],[1,1],[-1,1],[0,-1],[0,1]];
function swarmPos(ai,now,W,H){
  if(SWARM.mode==='line'){var gap=Math.min(150,W/7);return{x:W/2+(ai-2.5)*gap-30,y:H*.7+Math.sin(now*.003+ai*.9)*5}}
  var cx=PMX>-900?PMX:W/2,cy=PMY>-900?PMY:H/2,an=now*.0013*(ai%2?1:-1.2)+ai*1.047,r=58+ai*16+Math.sin(now*.002+ai)*10;
  return{x:cx+Math.cos(an)*r,y:cy+Math.sin(an)*r*.8}
}
function agentsFrame(dt,now){
  var W=innerWidth,H=innerHeight;
  /* where every cursor wants to be is worked out first, and only then is anything moved, so the browser lays out the page once a frame */
  AGS.forEach(function(a,ai){
    var act=null,prev=null,next=null,segs=a.segs;
    for(var i=0;i<segs.length;i++){
      var s=segs[i];
      if(T>=s.t0&&T<=s.t1)act=s;
      else if(s.t1<T)prev=s;
      else if(!next)next=s;
    }
    var tgt=null,op=0,sg=null;
    if(act){tgt=act.fn(T);op=1;sg=act}
    else{
      var gp=prev?T-prev.t1:1e9,gn=next?next.t0-T:1e9;
      if(prev&&next&&gp+gn<1400){tgt=next.fn(next.t0);op=1;sg=next}
      else if(next&&gn<700){tgt=next.fn(next.t0);op=1-gn/700;sg=next}
      else if(prev&&gp<420){var q=prev.fn(prev.t1),f=gp/420;tgt={x:q.x+EXD[ai][0]*420*f*f,y:q.y+EXD[ai][1]*300*f*f};op=1-f;sg=prev}
    }
    /* an override (a.ovr) takes a cursor out of the script for a while: see 35-gags.js */
    var lock=null;if(a.ovr){var oo=a.ovr;if(oo.u&&now>oo.u+450)a.ovr=null;else if(!oo.on||oo.on()){tgt=oo.fn();op=oo.u&&now>oo.u?1-(now-oo.u)/450:1;sg=oo.sg;act=oo.sg.grab?oo.sg:null;if(oo.lock&&!oo.u)lock=oo}}
    if(SWARM.u&&now<SWARM.u+450){
      tgt=swarmPos(ai,now,W,H);op=now<SWARM.u?clamp((now-SWARM.t0)/300,0,1):1-clamp((now-SWARM.u)/450,0,1);sg=SWARM.sg[ai];act=null;lock=null;
      if(SWARM.mode==='line'&&!a.bw&&now>SWARM.t0+700+ai*150){a.bw=1;a.spinT=now;a.spinDeg=360;a.spinDur=800;a.pulseT=now}}
    a.w={tgt:tgt,op:op,sg:sg,act:act,lock:lock};
  });
  AGS.forEach(function(a,ai){
    var tgt=a.w.tgt,op=a.w.op,sg=a.w.sg,act=a.w.act,lock=a.w.lock;
    if(!tgt||op<=0){if(a.frOn){a.fr.style.opacity=0;a.frOn=false}if(a.op>0){a.el.style.opacity=0;a.gh.forEach(function(g){g.el.style.opacity=0});a.op=0}return}
    if(a.op<=0.001){a.x=tgt.x+EXD[ai][0]*520;a.y=tgt.y+EXD[ai][1]*380;a.vx=-EXD[ai][0]*600;a.vy=-EXD[ai][1]*400;a.spinT=now;a.spinDeg=720;a.spinDur=1100;a.gh.forEach(function(g){g.x=a.x;g.y=a.y})}
    /* cursors lean away from the viewer's real pointer */
    if(PMX>-900&&!a.ovr){var fx=tgt.x-PMX,fy=tgt.y-PMY,fd=Math.hypot(fx,fy);if(fd<90&&fd>.1){var fp=(90-fd)/90*46;tgt={x:tgt.x+fx/fd*fp,y:tgt.y+fy/fd*fp}}}
    var h=Math.min(dt,.04)/2;
    for(var st=0;st<2;st++){
      a.vx+=(210*(tgt.x-a.x)-15*a.vx)*h;a.vy+=(210*(tgt.y-a.y)-15*a.vy)*h;a.x+=a.vx*h;a.y+=a.vy*h;
    }
    if(lock){var lk=1-Math.exp(-dt*16);a.x+=(tgt.x-a.x)*lk;a.y+=(tgt.y-a.y)*lk}
    a.op=op;
    var sp=Math.hypot(a.vx,a.vy);
    var wob=sp<80&&!lock?1-sp/80:0,ox,oy;
    if(NZ){ox=NZ.noise2D(now*.0009,ai*3.1)*4.2*wob;oy=NZ.noise2D(now*.0009,ai*3.1+40)*4.2*wob}
    else{ox=Math.cos(now*.004+ai*1.7)*3.5*wob;oy=Math.sin(now*.005+ai)*3.5*wob}
    var px=a.x+ox,py=a.y+oy;
    if(sg){
      for(var c=0;c<sg.clicks.length;c++){var ct=sg.clicks[c];if(a.pT!==null&&(a.pT-ct)*(T-ct)<=0&&a.pT!==T){a.spinT=now;a.spinDeg=360;a.spinDur=750;a.pulseT=now}}
    }
    a.pT=T;
    var lt=clamp(a.vx*.032,-42,42);a.lean+=(lt-a.lean)*(1-Math.exp(-dt*10));
    var su=clamp((now-a.spinT)/a.spinDur,0,1),spin=su>=1?0:a.spinDeg*(1-Math.pow(1-su,3));
    var pu=clamp((now-a.pulseT)/420,0,1),pf=pu<.16?-.28*(pu/.16):-.28*Math.exp(-(pu-.16)*6.5)*Math.cos((pu-.16)*13),sc=(1+pf)*(a.grab?.9:1);
    a.lk=(a.lk||0)+((lock?1:0)-(a.lk||0))*(1-Math.exp(-dt*12));if(lock)a.lrot=lock.rot;
    /* cursors are sprites: they turn in quarter turns, so their pixels stay square */
    var rot=Math.round(((a.lean)*(1-a.lk)+spin+(a.lrot||0)*a.lk)/90)*90;
    a.el.style.opacity=op.toFixed(3);
    a.el.style.transform='translate3d('+px.toFixed(2)+'px,'+py.toFixed(2)+'px,0)';
    a.cu.style.transform='rotate('+rot.toFixed(1)+'deg) scale('+sc.toFixed(3)+')';
    var fl=px>W-200,fv=py>H-40;if(fl!==a.fl){a.fl=fl;a.el.classList.toggle('fl',fl)}if(fv!==a.fv){a.fv=fv;a.el.classList.toggle('fv',fv)}
    var gb=!!(sg&&sg.grab&&act);if(gb!==a.grab){a.grab=gb;a.el.classList.toggle('grab',gb)}
    a.rg.style.opacity=gb?(.85*op).toFixed(2):0;a.rg.style.transform='translate(-50%,-50%) scale('+(gb?1:.4)+')';
    if(sg){
      var lab=a.quip&&now<a.quip.u?a.quip.t:sg.label.replace(/^!/,'');if(a.lab!==lab){a.lab=lab;a.tag.textContent=lab;a.tag.classList.toggle('big',lab==='Beat you to it :)');a.tag.classList.remove('pop');void a.tag.offsetWidth;a.tag.classList.add('pop')}
      var shp=sg.shape||shapeOf(sg.label);
      if(shp!==a.shp){a.shp=shp;var ss=a.cu.children;for(var si=0;si<ss.length;si++)ss[si].classList.toggle('on',ss[si].classList.contains(shp))}
      var cu=0;
      for(var c2=0;c2<sg.clicks.length;c2++){var u=(T-sg.clicks[c2])/620;if(u>=0&&u<=1)cu=u}
      if(cu>0){a.rp.style.opacity=(1-cu).toFixed(3);a.rp.style.transform='translate(-50%,-50%) scale('+(.3+cu*3.2).toFixed(3)+')'}else{a.rp.style.opacity=0}
    }
    var fo=sg&&sg.frame&&sg===act&&op>.02?sg.frame:null;
    if(fo){var fq=R(fo),fw=Math.round(fq.width),fh=Math.round(fq.height);
      a.fr.style.cssText='opacity:'+op.toFixed(3)+';transform:translate3d('+fq.left.toFixed(1)+'px,'+fq.top.toFixed(1)+'px,0);width:'+fq.width.toFixed(1)+'px;height:'+fq.height.toFixed(1)+'px';
      a.frb.style.display=sg.fbadge?'block':'none';if(sg.fbadge){var bt=fw+' × '+fh;if(a.frb.textContent!==bt)a.frb.textContent=bt}
      a.frOn=true}
    else if(a.frOn){a.fr.style.opacity=0;a.frOn=false}
    var lx=px,ly=py;
    for(var g=0;g<a.gh.length;g++){
      var gg=a.gh[g],k=1-Math.exp(-dt*(24-g*2.6));gg.x+=(lx-gg.x)*k;gg.y+=(ly-gg.y)*k;lx=gg.x;ly=gg.y;
      var go=clamp(sp/650,0,1)*(.5-g*.075)*op;
      gg.el.style.opacity=go.toFixed(3);
      gg.el.style.transform='translate3d('+gg.x.toFixed(2)+'px,'+gg.y.toFixed(2)+'px,0) rotate('+rot.toFixed(1)+'deg) scale('+(1-g*.06).toFixed(3)+')';
    }
  });
}
/* typing rhythm: a fixed, seeded pace per character (pure in time), slower on spaces and the odd hesitation */
function typeCurve(N,seed){
  var q=seed||11,cum=[0],sum=0;function rnd(){q=(q*16807)%2147483647;return q/2147483647}
  for(var i=0;i<N;i++){var d=12+rnd()*28;if(i%5===4)d+=rnd()*26;if(rnd()<.06)d+=80+rnd()*120;sum+=d;cum.push(sum)}
  return function(u){if(u<=0)return 0;if(u>=1)return 1;var x=u*sum,lo=0,hi=N;while(hi-lo>1){var m=(lo+hi)>>1;if(cum[m]<=x)lo=m;else hi=m}return (lo+(x-cum[lo])/(cum[lo+1]-cum[lo]))/N}
}
function atEl(el,ax,ay,dx,dy){return function(){var r=R(el);return{x:r.left+r.width*ax+(dx||0),y:r.top+r.height*ay+(dy||0)}}}

/* ---- confetti ---- */
var cfc=document.getElementById('cf'),cfx=cfc.getContext('2d'),CFP=[],CFB=[],cfW=0,cfH=0,cfD=1,cfOn=false;
(function(){var s=7;function r(){s=(s*16807)%2147483647;return s/2147483647}for(var i=0;i<150;i++)CFP.push({vx:(r()*2-1)*620,vy:-(280+r()*900),w:5+r()*8,h:3+r()*4,rs:(r()*2-1)*16,r0:r()*6.28,c:i%3?'#ffffff':'#8B8B93'})})();
function cfSize(){cfD=Math.min(2,devicePixelRatio||1);cfW=innerWidth;cfH=innerHeight;cfc.width=Math.round(cfW*cfD);cfc.height=Math.round(cfH*cfD)}
cfSize();addEventListener('resize',cfSize);
function drawCF(now){
  var busy=CFB.some(function(bu){var t=((bu.k==='T'?T:now)-bu.t0)/1000;return t>=0&&t<=3});
  if(!busy){if(cfOn){cfOn=false;cfx.setTransform(1,0,0,1,0,0);cfx.clearRect(0,0,cfc.width,cfc.height)}return}
  cfOn=true;cfx.setTransform(cfD,0,0,cfD,0,0);cfx.clearRect(0,0,cfW,cfH);
  for(var b=0;b<CFB.length;b++){
    var bu=CFB[b],t=bu.k==='T'?(T-bu.t0)/1000:(now-bu.t0)/1000;if(t<0||t>3)continue;
    var o=bu.o(),al=Math.ceil((1-clamp((t-2)/1,0,1))*4)/4;cfx.globalAlpha=al;
    var cn=bu.n||CFP.length,cv=bu.v||1;
    for(var i=0;i<cn;i++){
      var c=CFP[i],q=PX*(i%4?2:3),x=o.x+c.vx*cv*t,y=o.y+c.vy*cv*t+.5*1500*t*t;if(Math.cos(c.rs*t*1.7+c.r0)<-.6)continue;
      cfx.fillStyle=c.c;cfx.fillRect(Math.round(x/PX)*PX,Math.round(y/PX)*PX,q,q);
    }
  }
  cfx.globalAlpha=1;
}

/* ===================== the beats ===================== */
var BEATS=[];
function bt(o){BEATS.push(o);return o}
/* markup helpers. data-fx: how it enters. data-x: how it leaves. data-ag: what an agent does with it. data-d: delay */
/* headlines are typed by an agent. "[[wrong]]" marks a typo the agent types, notices and deletes */
function hd(s,cls){return '<h2 class="big '+(cls||'')+'" data-fx="chars">'+s.split('|').map(function(l){var g=l.charAt(0)==='~';if(g)l=l.slice(1);var m=/\[\[(.*?)\]\]/.exec(l),tp='';if(m){tp=' data-tp="'+m.index+'|'+esc(m[1])+'"';l=l.replace(m[0],'')}return '<span class="ln'+(g?' g':'')+'"><span class="pr"'+tp+'>'+esc(l)+'</span></span>'}).join('')+'<i class="tcar"></i></h2>'}
/* keystrokes for one line, seeded so it is the same every time: [{t, nc (correct chars shown), nw (typo chars shown)}] */
function kbSched(txt,pos,wrong,seed){
  var q=seed||9,out=[{t:0,nc:0,nw:0}],t=0,nc=0,nw=0;function r(){q=(q*16807)%2147483647;return q/2147483647}
  function step(dt){t+=dt;out.push({t:t,nc:nc,nw:nw})}
  for(var i=0;i<=txt.length;i++){
    if(i===pos&&wrong){for(var k=0;k<wrong.length;k++){nw++;step(20+r()*24)}t+=420;for(k=0;k<wrong.length;k++){nw--;step(26)}t+=90}
    if(i<txt.length){nc++;step((txt.charAt(i)===' '?30:13)+r()*18+(r()<.05?90:0))}
  }
  return{s:out,d:t};
}
function kbAt(k,e){var a=k.s;if(e<=0)return a[0];if(e>=k.d)return a[a.length-1];var lo=0,hi=a.length-1;while(hi-lo>1){var m=(lo+hi)>>1;if(a[m].t<=e)lo=m;else hi=m}return a[lo]}
function kk(s){return '<p class="kick" data-fx="wipe">'+esc(s)+'</p>'}
function sy(s,x){return '<p class="say" data-fx="rise"'+(x||'')+'>'+esc(s)+'</p>'}
function as(s,x){return '<p class="aside" data-fx="type"'+(x||'')+'>'+s.split(' ').map(function(w){return '<span class="w">'+esc(w)+'</span>'}).join(' ')+'</p>'}
function nm(n,suf){return '<b class="num" data-fx="count" data-n="'+n+'" data-s="'+(suf||'')+'">'+n+(suf||'')+'</b>'}
function ghb(p){return p.repo||p.live?'<div class="endb pg" data-fx="rise">'+(p.live?'<a class="btn pri" href="'+esc(p.live)+'" target="_blank" rel="noopener">Open '+esc(p.name)+'</a>':'')+(p.repo?'<a class="btn ghl" href="'+esc(p.repo)+'" target="_blank" rel="noopener" aria-label="'+esc(p.name)+' on GitHub">'+GHI+'GitHub</a>':'')+'</div>':''}
function sta(p){return '<p class="st" data-fx="left">'+sqi(p.sq)+esc(p.status)+'</p>'}
/* big 3D boxes wait until the previous beat has fully left, so they never sit on top of words still being read */
function vz(name,cls){return '<div class="vz '+(cls||'')+'" data-viz="'+name+'" data-fx="scale" data-ag="frame" data-d="'+(GAP+120)+'"></div>'}
function D(ms){return ' data-d="'+ms+'"'}
var SCR='#%&*+=/<>?01ABCDEFGHKXYZ';
function prj(id){var all=P1.concat(P2);for(var i=0;i<all.length;i++)if(all[i].id===id)return all[i]}
function fixed(a,t0,t1,fn,o){if(segFree(a,t0,t1))seg(a,t0,t1,fn,o);else{var k=pickAg(t0,t1);if(k>=0)seg(k,t0,t1,fn,o)}}

/* Every beat has a name (nm): the scroll cue shows it as "Next: ...". Keep one idea per beat, and keep the film short. */
/* ---------------- Intro ---------------- */
bt({id:'hello',nm:'Hello',chap:'Intro',dur:4600,cls:'pl',
  html:'<canvas class="pxc"></canvas>'+hd('Hi. I am','xl')+'<div class="pxn" data-fx="pix"></div>'+as('Student. Bengaluru. Makes things. One of them is not built yet. This is a short film. Your scroll plays it.')+(SITE.resume?'<div class="endb rsm" data-fx="rise"><a class="btn" href="'+esc(SITE.resume)+'" target="_blank" rel="noopener">[ JUST GIVE ME THE RESUME ]</a></div>':''),
  /* the name is built from pixels, comes out misspelled, and a cursor swaps the two letters */
  setup:function(b){b.name=pixName(b)},
  ag:function(b){var n=b.name,t0=n.t0+n.SW-900,t1=n.t0+n.SW+n.SD+500,k=pickAg(t0,t1);if(k>=0)seg(k,t0,t1,function(){return n.grip()},{label:'!FIXING A TYPO',grab:true,clicks:[n.t0+n.SW]})}});
/* every pixel flies in from somewhere on the screen, and flies off again when the scene ends. All from T, so it runs backwards too */
function pixName(b){
  var cv=$('.pxc',b.el),box=$('.pxn',b.el),x=cv.getContext('2d'),P=[],s=5,W=0,H=0,ox=0,oy=0,c=PX,key='';
  function rn(){s=(s*16807)%2147483647;return s/2147483647}
  'Raghav.'.split('').forEach(function(ch,i){
    /* the g and the first a trade places */
    var typo=i===1?8:i===2?-8:0;
    GLY[ch].forEach(function(r,y){for(var k=0;k<r.length;k++)if(r[k]==='#')P.push({x:i*8+k,y:y,ty:typo,rx:rn(),ry:rn(),d:i*110+rn()*420,a:rn()*6.283,v:.35+rn(),q:rn()})});
  });
  var n={t0:0,SW:2050,SD:420,din:2900,cols:50,rows:12};
  n.fit=function(){
    var bi=b.bi,w=bi.clientWidth,h=innerHeight;if(!w)return;
    c=Math.max(PX,Math.floor(Math.min(w/n.cols,h*(w<700||h<500?.26:.4)/n.rows)/PX)*PX);
    box.style.width=c*n.cols+'px';box.style.height=c*n.rows+'px';key='';
  };
  n.place=function(){
    /* the canvas covers the whole window, measured in the scene's own layout */
    var px=b.el.offsetLeft+b.bi.offsetLeft,py=b.el.offsetTop+b.bi.offsetTop;W=Math.ceil(innerWidth/PX);H=Math.ceil(innerHeight/PX);
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    cv.style.cssText='left:'+-px+'px;top:'+-py+'px;width:'+W*PX+'px;height:'+H*PX+'px';
    ox=Math.round((box.offsetLeft+px)/PX);oy=Math.round((box.offsetTop+py)/PX);
  };
  n.grip=function(){var r=R(box),k=r.width/n.cols,u=ease(clamp((T-n.t0-n.SW)/n.SD,0,1));return{x:r.left+(19.5-8*u)*k,y:r.top+(6-Math.sin(u*Math.PI)*4)*k}};
  n.draw=function(ein,eout){
    var t=T-n.t0,k2=ein<=0?'h':t.toFixed(0)+'|'+eout.toFixed(3)+'|'+LAY+'|'+c;if(k2===key)return;key=k2;
    n.place();x.clearRect(0,0,W,H);if(ein<=0||eout>=1)return;
    var q=c/PX,u=ease(clamp((t-n.SW)/n.SD,0,1)),hop=Math.sin(u*Math.PI)*4;x.fillStyle='#fff';
    for(var i=0;i<P.length;i++){var p=P[i],f=clamp((t-p.d)/950,0,1);if(f<=0)continue;
      var e=eo(f),hx=ox+(p.x+p.ty*(1-u))*q,hy=oy+(p.y+(p.ty?(p.ty>0?-hop:hop):0))*q,sx=p.rx*W,sy=p.ry*H,X=sx+(hx-sx)*e,Y=sy+(hy-sy)*e,z=f<1?Math.max(1,Math.round(q*(.35+.65*f))):q;
      if(eout>0){var o=clamp(eout*1.25-p.q*.25,0,1),g=o*o*Math.max(W,H)*.9*p.v;X+=Math.cos(p.a)*g;Y+=Math.sin(p.a)*g;z=Math.max(1,Math.round(q*(1-o*.8)))}
      x.fillRect(Math.round(X),Math.round(Y),z,z)}
  };
  n.fit();return n;
}

/* ---------------- How I work ---------------- */
bt({nm:'How I work',chap:'How I work',dur:4400,cls:'pl',obj:'system',html:hd('~I design the system.|Then AI builds it[[ (mostly)]].','md')+as('My ideas come faster than I can type. So the cursors type now. Like that one.')});
bt({nm:'Who does what',chap:'How I work',dur:5000,cls:'split',viz:'orch',html:vz('orch')+'<div class="tx">'+hd('~One AI plans.|Others build.','md')+as('A small company. Everyone is a model except me.')+'</div>',
  ag:function(b){holdIn(b,2600,b.dur-OUT-100,function(a){var q=null;a.pk.forEach(function(m){if(m.visible)q=m});return q?[q,[0,0,0]]:[a.man,[0,0,0]]},'CARRYING TASK')}});
/* the usage limit window takes over this whole beat, see LIM in 35-gags.js */
bt({id:'limit',nm:'Usage limit reached',chap:'How I work',dur:2300,settle:260,cls:'pc',html:''});
bt({nm:'The check',chap:'How I work',dur:4600,cls:'pl',html:kk('The check')+hd('Everything gets checked|against the source.','md')+as('Once a model got a chip pin layout wrong. The datasheet snitched. I make the final call. Management material, apparently.')});
bt({nm:'Plan, direct, test',chap:'How I work',dur:3800,cls:'pc',html:'<div class="pdt"><b data-fx="rise">Plan.</b><b data-fx="rise">Direct.</b><b data-fx="rise">Test.</b></div>'+as('Then find what broke, and go round again.'),
  ag:function(b){var L=['PLANNING','DIRECTING','TESTING'];$$('.pdt b',b.el).forEach(function(w,i){var t0=b.start+GAP+i*300+500;fixed(i+1,t0,b.start+b.dur-OUT-80,innerWidth<860&&innerHeight>innerWidth?atEl(w,1.03,.3):atEl(w,.3,-.34),{label:L[i],clicks:[t0+200]})})}});

/* ---------------- Projects ---------------- */
function proj(id,label,line,note,rv,chap){
  var p=prj(id);
  bt({nm:p.name,chap:chap||'Projects',dur:5000,cls:'split'+(rv?' rv':''),viz:id,html:vz(id)+'<div class="tx">'+kk(label)+hd(p.name+'.')+sy(line)+as(note)+'<div class="meta">'+sta(p)+'</div>'+ghb(p)+'</div>'});
}
proj('zerobloat','Project 1 of 5, the newest','A study app. My school uses it for teaching.','Lessons, curves you can drag and practice questions. It works with no internet.');
proj('blackbook','Project 2 of 5','Digital SAT practice, offline.','Your laptop is now an exam hall. You double-click, it opens. Revolutionary. Not affiliated with the College Board.',true);
proj('takt','Project 3 of 5','Hold a key. Talk. Text appears.','It works in any app and deletes your "um"s. Most of them. It is not a miracle worker.');
proj('ironcurtain','Project 4 of 5','A Cold War game for a history class.','Each team runs a country. It is built on Open Historia, a simulation I did not make.',true);
proj('scrub','Project 5 of 5','A music player with a wheel that clicks back.','Designed. Not built. Not powered on. Please do not ask it to play music.');

/* ---------------- Cardinal, the F1 in Schools team. This scene is its own title card ---------------- */
bt({nm:'Cardinal, F1 in Schools',chap:'Cardinal',nocard:true,dur:4600,cls:'pl',obj:'car',html:kk('My team')+hd('Cardinal.|~F1 in Schools.')+as('Students design and race small model F1 cars (also called STEM Racing). My team built the car. I do brand, sponsors, budget and two websites. I just make the cars look famous.')});
bt({nm:'The national final',chap:'Cardinal',dur:5200,cls:'pn rv',html:nm(2,'nd')+'<div class="cap">'+hd('at the F1 in Schools|national final.','md')+sy('In a country of almost 1.5 billion people.')+as('That is a joke. Most of them did not enter. You can laugh.')+'</div>'});
proj('cardsite','For Cardinal, 1 of 2','The team\'s public site.','For visitors and sponsors. You can turn each car around in 3D.',false,'Cardinal');
proj('overture','For Cardinal, 2 of 2','Where the team plans parts, budget and sponsors.','It has a chat assistant. It is switched off. The screen says so. Honesty is a feature.',true,'Cardinal');

/* ---------------- About me ---------------- */
bt({id:'gantt',nm:'What I have done',chap:'About me',dur:5200,settle:3600,cls:'pg',html:'<div class="gt">'+hd('What I have done|~since 2022.','md')+'<div class="wide">'+as('Eight things, in order. Two bodies of work. One tired guy.')+'</div><div class="g-wrap" data-fx="rise"><div class="g-rows"></div><div class="g-ax"><div></div><div class="gAx"></div></div></div></div>',
  setup:function(b){
    var el=b.el,D0=new Date(2022,5,1),D1=new Date(2026,11,31),now=new Date(),floor=new Date(2026,10,6),today=now>floor?now:floor;
    function pos(d){return clamp((d-D0)/(D1-D0)*100,0,100)}
    var h='';
    TL.forEach(function(r){var a=pos(new Date(r.a[0],r.a[1],r.a[2])),z=r.b?pos(new Date(r.b[0],r.b[1],r.b[2])):pos(today);
      h+='<div class="g-r"><div class="g-n"><b>'+esc(r.n)+'</b><span>'+esc(r.l)+'</span></div><div class="g-t"><i class="g-b'+(r.b?'':' run')+'" style="left:'+a.toFixed(2)+'%;width:'+Math.max(.8,z-a).toFixed(2)+'%"></i></div></div>'});
    var rows=$('.g-rows',el);rows.innerHTML=h;
    var ticks=[[new Date(2022,5,1),'2022'],[new Date(2024,0,1),'2024'],[new Date(2025,0,1),'2025'],[new Date(2026,0,1),'2026']];
    $('.gAx',el).innerHTML=ticks.map(function(t){return '<span style="left:'+pos(t[0]).toFixed(2)+'%">'+t[1]+'</span>'}).join('');
    var td=document.createElement('i');td.className='g-today';td.style.left=pos(today).toFixed(2)+'%';td.innerHTML='<em>TODAY</em>';
    var wr=document.createElement('div');wr.className='g-tw';wr.appendChild(td);rows.appendChild(wr);
    b.bars=$$('.g-b',el);b.rows=$$('.g-r',el);b.td=td;
  },
  each:function(b,local){
    b.rows.forEach(function(r,i){var u=clamp((local-900-i*170)/400,0,1);r.style.opacity=u.toFixed(3)});
    b.bars.forEach(function(x,i){var u=eo4(clamp((local-950-i*170)/700,0,1));x.style.transform='scaleX('+u.toFixed(4)+')'});
    b.td.style.opacity=clamp((local-2700)/400,0,1).toFixed(3);
  },
  ag:function(b){b.bars.forEach(function(x,i){if(i%2)return;var t0=b.start+950+i*170,a=pickAg(t0-200,t0+1000);if(a<0)return;seg(a,t0-200,t0+1000,function(){var r=R(x);return{x:r.right,y:r.top+r.height/2}},{label:'DRAWING',grab:true,clicks:[t0]})})}});

bt({nm:'What next',chap:'About me',dur:4400,cls:'pc',obj:'cap',html:hd('~Applying for design and|technology degrees.','md')+as('I am at Isha Home School, Coimbatore: Maths, AI, History, Economics and English for the ISC. Admissions officers: hi. Please keep scrolling.')});
bt({nm:'Work with me',chap:'About me',dur:4200,cls:'pc',html:hd('I will work for [[money]]free.','xl')+as('Not a typo. Unpaid work and internships, yes please.')});

/* ---------------- Contact ---------------- */
var COPYWAIT=function(){return false},AUTOCOPY=null; /* set in 40-extras.js */
bt({id:'contact',nm:'Contact',chap:'Contact',dur:5600,settle:4000,cls:'pl end',last:true,html:hd('~Got a real [[probelm]]problem?|Email me.')+as('Email is the best way to reach me. Carrier pigeons keep getting lost.')+'<div class="mail" data-fx="rise"'+D(1500)+'><code class="mailTxt"></code></div><div class="endb pg" data-fx="rise"'+D(1900)+'><button type="button" class="btn pri" data-end="copy">Copy email</button><a class="btn" href="mailto:'+esc(SITE.email)+'">Write to me</a>'+(SITE.resume?'<a class="btn" href="'+esc(SITE.resume)+'" target="_blank" rel="noopener">Normal resume</a>':'')+'<button type="button" class="btn" data-end="again">Back to the start</button></div>',
  setup:function(b){
    var code=$('.mailTxt',b.el),em=SITE.email;b.code=code;b.tcv=typeCurve(em.length);b.TS=b.start+2000;b.TD=em.length*55;b.clickT=b.TS+b.TD+500;b.btn=$('[data-end=copy]',b.el);b.done=false;code.style.minWidth=em.length+'ch';
    b.upd=function(){
      code.classList.toggle('car',T>=b.TS-200);code.classList.toggle('typing',T>=b.TS&&T<b.TS+b.TD);
      var n=Math.floor(b.tcv(clamp((T-b.TS)/b.TD,0,1))*em.length+1e-6);if(code._n!==n){code._n=n;code.textContent=em.slice(0,n)}
      /* the email copies itself when the cursor clicks the button; going back resets it */
      var on=T>=b.clickT;if(on!==b.done){b.done=on;if(AUTOCOPY)AUTOCOPY(on,b.btn)}
    };
  },
  ag:function(b){
    var t3=b.clickT-800,t4=b.start+b.dur+10,k=segFree(3,t3,t4)?3:pickAg(t3,t4);if(k<0)k=3;
    seg(k,t3,t4,atEl(b.btn,innerWidth<860?.12:.84,.62),{label:'CLICKING',clicks:[b.clickT]});
    Object.defineProperty(AGS[k].segs[AGS[k].segs.length-1],'label',{get:function(){return T<b.clickT?'CLICKING':COPYWAIT()?'TAP ANYWHERE':'!Beat you to it :)'}});
    fixed(2,b.TS-300,b.TS+b.TD+300,function(){var r=R(b.code);return{x:r.left+r.width*b.tcv(clamp((T-b.TS)/b.TD,0,1)),y:r.top+r.height*.5}},{label:'TYPING',clicks:[b.TS]})}});

/* ---------------- chapter cards: a title card between chapters. The title decodes from noise, a cursor draws the rule,
   and the chapter name drifts huge and hollow behind it ---------------- */
(function(){
  var out=[],n=1,chs=[];BEATS.forEach(function(b,k){if(k===0||b.chap!==BEATS[k-1].chap)chs.push(b.chap)});
  BEATS.forEach(function(b,k){
    if(k>0&&b.chap!==BEATS[k-1].chap){n++;
      if(!b.nocard)out.push({card:true,chap:b.chap,dur:2000,cls:'pc card',html:'<div class="ghost" data-fx="ghost" aria-hidden="true">'+esc(b.chap)+' '+esc(b.chap)+'</div><p class="cno" data-fx="fade">Part '+n+' of '+chs.length+'</p><h2 class="ctl" data-fx="scram">'+esc(b.chap)+'</h2><i class="cln" data-fx="line"></i>'})}
    out.push(b);
  });
  BEATS=out;
})();

/* ===================== build the beats ===================== */
var VZ={zerobloat:{m:1.3,fn:sceneZB,zoom:1.4,scrub:1,k:1.3},ironcurtain:{m:1.15,fn:sceneIC,zoom:1.25,scrub:1,k:1.3},blackbook:{m:1.22,fn:sceneBB,zoom:1.3,scrub:1,k:1.3,dx:-.03},takt:{m:1.2,fn:sceneTK,zoom:1.34,scrub:1,k:1.4},scrub:{fn:sceneSC,zoom:.86,scrub:1,k:1.6,dx:.06},cardsite:{m:1.2,fn:sceneCS,zoom:1.5,scrub:1,k:1.4},overture:{fn:sceneOV,zoom:1.55,scrub:1,k:1.6},orch:{m:1.12,fn:sceneOrch,fov:28,zoom:1.12,scrub:1,ref:2.5,k:1.35},car:{k:.94,fitBox:1,fn:objCar,fov:30,live:1,ref:1},system:{k:.94,fitBox:1,fn:objSystem,fov:30,live:1,ref:1},cap:{k:.94,fitBox:1,fn:objCap,fov:30,live:1,ref:1}};
var DIN={scram:1000,line:900,ghost:900,stamp:520,rise:760,fade:600,left:850,right:850,scale:950,drop:800,wipe:800,count:1150};
var GL_OK=!!(T3&&glr());
BEATS.forEach(function(b,i){
  var html=b.html;b.cls=b.cls||'pl';
  if(b.obj){var ob='<div class="ob" data-viz="'+b.obj+'" data-fx="scale" data-ag="carry" data-d="'+(GAP+150)+'"></div>';b.cls+=' obj';html=/\bpc\b/.test(b.cls)?ob+'<div class="tx">'+html+'</div>':'<div class="tx">'+html+'</div>'+ob}
  var el=document.createElement('section');el.className='bt '+b.cls;el.setAttribute('aria-label',b.chap);
  el.innerHTML='<div class="bi">'+html+'</div>';stage.appendChild(el);
  b.el=el;b.bi=el.firstChild;b.vis=false;b.vw=[];b.viewsMade=false;b.k=i;
  b.start=i===0?0:BEATS[i-1].start+BEATS[i-1].dur-OVB;
  b.items=$$('[data-fx]',el).map(function(e,k){
    var it={el:e,b:b,fx:e.getAttribute('data-fx'),xs:e.getAttribute('data-x')||(b.last?'none':'past'),ag:(e.getAttribute('data-ag')||'').split(' ').filter(Boolean),rot:+(e.getAttribute('data-r')||0),k:k,key:''};
    if(it.fx==='chars'){
      var lt=0;it.caret=$('.tcar',e);
      it.lines=$$('.ln',e).map(function(ln,L){
        var host=$('.pr',ln),txt=host.textContent,tp=host.getAttribute('data-tp'),pos=-1,wrong='';
        if(tp){var q2=tp.indexOf('|');pos=+tp.slice(0,q2);wrong=tp.slice(q2+1)}
        host.textContent='';var cs=[],tw=null,wd=null;
        for(var j=0;j<=txt.length;j++){
          if(j===pos){tw=document.createElement('span');tw.className='tw';(wd||host).appendChild(tw)}
          if(j===txt.length)break;
          var ch=txt.charAt(j);
          if(ch===' '){host.appendChild(document.createTextNode(' '));wd=null;cs.push({el:null,y:0});continue}
          if(!wd){wd=document.createElement('span');wd.className='wd';host.appendChild(wd)}
          var c=document.createElement('span');c.className='chr';c.textContent=ch;c.style.visibility='hidden';wd.appendChild(c);cs.push({el:c,y:0,v:0});
        }
        var sch=kbSched(txt,pos,wrong,13+L*7+k*3+i*11);sch.s.forEach(function(q,qi){if(qi&&q.nc>sch.s[qi-1].nc&&cs[q.nc-1])cs[q.nc-1].at=q.t});var o={ln:ln,pr:host,cs:cs,tw:tw,wrong:wrong,sch:sch,off:lt,nc:0,nw:0};lt+=sch.d+150;return o;
      });
      it.n=it.lines.reduce(function(s2,l){return s2+l.cs.length},0);
      it.din=lt+300;

    }else if(it.fx==='type'){
      it.ws=$$('.w',e).map(function(w){return{el:w,u:-1}});it.wst=Math.min(34,900/Math.max(1,it.ws.length));it.din=it.ws.length*it.wst+520;
    }else if(it.fx==='scram'){it.full=e.textContent;it.din=Math.max(900,it.full.length*55+500);e.textContent=''
    }else if(it.fx==='count'){it.n=+e.getAttribute('data-n');it.suf=e.getAttribute('data-s')||'';it.din=DIN.count}
    else if(it.fx==='pix'){it.din=2900}
    else it.din=DIN[it.fx]||700;
    if(e.hasAttribute('data-viz'))it.ag=[];
    if(it.fx!=='chars')e.style.visibility='hidden';
    return it;
  });
  /* delays: in reading order, each element waits a little after the one before */
  var t=b.k===0?250:GAP;
  b.items.forEach(function(it,k){
    var dd=it.el.getAttribute('data-d');
    it.d=dd!=null?+dd:t;
    var step=it.fx==='chars'?Math.min(it.din*.7,2000):it.fx==='type'?Math.min(it.din*.6,700):it.fx==='pix'?700:it.fx==='scale'||it.fx==='count'?380:300;
    t=it.d+step;
    it.xd=k*45;
    if(it.fx==='chars')it.xst=Math.min(9,(OUT-460)/Math.max(1,it.n));
  });
  /* everything in a beat has finished leaving by the beat's last frame */
  b.xmax=b.items.length?b.items[b.items.length-1].xd:0;
  if(b.setup)b.setup(b);
  if(b.name)b.items.forEach(function(it){if(it.fx==='pix')b.name.t0=b.start+it.d});
  /* s: everything has arrived. e: the last moment before anything leaves. Between them the scene can be read, so the scroll rests there */
  var need=0;b.items.forEach(function(it){need=Math.max(need,it.d+it.din)});need=Math.max(need,b.settle||0)+(b.card?0:420);
  if(!b.card)b.dur=Math.max(b.dur,need+900+OUT+b.xmax+60);
  b.s=b.start+need;b.e=b.last?b.start+b.dur:b.start+b.dur-OUT-b.xmax-60;
  if(b.id==='limit')b.e=b.s+1; /* the film waits at this exact moment until the window is dealt with */
});
total=BEATS[BEATS.length-1].start+BEATS[BEATS.length-1].dur;

/* ---- scroll to film time. Each scene owns one stretch of scroll (STEP). Most of it is the readable part of the scene, the last
   bit is the move to the next one. If the viewer stops in the middle of a move, the scene finishes itself, so nobody is left on a
   half empty screen. The page itself never scrolls on its own ---- */
var SC=BEATS.filter(function(b){return !b.card}),STEP=520,HOLDU=.76,LW=0,VH=0,fin=null,sDir=1,lastSY=0,lastST=-1e9;
INTRO=SC[0].s;
function layout(){if(innerWidth===LW&&Math.abs(innerHeight-VH)<160)return false;LW=innerWidth;VH=innerHeight;STEP=clamp(Math.round(VH*.62),380,600);return true}
layout();
function filmAt(y){
  var n=SC.length-1,i=clamp(Math.floor(y/STEP),0,n),u=clamp(y/STEP-i,0,1),b=SC[i];
  if(i===n)return{i:i,t:b.s+(b.e-b.s)*clamp(u/.25,0,1),mv:0,b:b};
  if(u<=HOLDU)return{i:i,t:b.s+(b.e-b.s)*u/HOLDU,mv:0,b:b};
  var m=(u-HOLDU)/(1-HOLDU);return{i:i,t:b.e+(SC[i+1].s-b.e)*m,mv:m,b:b};
}
function scrollFor(ms){for(var i=0;i<SC.length;i++)if(ms<=SC[i].e||i===SC.length-1)return (i+HOLDU*clamp((ms-SC[i].s)/(SC[i].e-SC[i].s),0,1)*(i===SC.length-1?.25/HOLDU:1))*STEP}
function sceneAt(){var k=0;for(var i=0;i<SC.length;i++)if(T>=SC[i].start-200)k=i;return k}
addEventListener('scroll',function(){var y=window.scrollY;if(y!==lastSY)sDir=y>lastSY?1:-1;lastSY=y;lastST=performance.now()},{passive:true});
/* the usage limit window (LIM, 35-gags.js) holds the scroll here */
function gated(){return !!LIM&&!LIM.open&&!LIM.passed}
function gateY(){return Math.round((LIM.i+HOLDU*.5)*STEP)}
function target(now){
  if(gated()&&window.scrollY>gateY()+2){if(lenis)lenis.scrollTo(gateY(),{immediate:true,force:true});else window.scrollTo(0,gateY())}
  var f=filmAt(Math.max(0,window.scrollY)),idle=now-lastST>150;
  if(f.mv>0&&idle){if(!fin||fin.i!==f.i)fin={i:f.i,t:f.mv>(sDir>0?.3:.7)?SC[f.i+1].s:f.b.e};return fin.t}
  if(fin){var t=sDir>0?Math.max(f.t,fin.t):Math.min(f.t,fin.t);if(t===f.t)fin=null;return t}
  return f.t;
}

/* ---- fit: every beat must sit fully inside the window. Type is sized to the window first (CSS), and if a beat
   still needs more room than it has, the whole composition is scaled down until it fits ---- */
function fitBeat(b){
  if(b.name)b.name.fit();
  var bi=b.bi,H=bi.clientHeight,W=bi.clientWidth,top=1e9,bot=-1e9,lf=1e9,rt=-1e9;
  Array.prototype.forEach.call(bi.children,function(c){
    if(c.classList.contains('stk')||c.classList.contains('pxc')||c.classList.contains('gll')||c.classList.contains('ghost'))return;
    var t=c.offsetTop,h=Math.max(c.offsetHeight,c.scrollHeight),l=c.offsetLeft,w=Math.max(c.offsetWidth,c.scrollWidth);
    if(t<top)top=t;if(t+h>bot)bot=t+h;if(l<lf)lf=l;if(l+w>rt)rt=l+w;
  });
  var nh=bot-top,nw=rt-lf,s=1;
  if(nh>0&&nh>H)s=Math.min(s,H/nh);
  if(nw>0&&nw>W)s=Math.min(s,W/nw);
  b.fitS=s<1?Math.max(.4,s*.97):1;
}
var LAY=0; /* goes up when the layout changes, so measured letter positions are read again */
function fitAll(){LAY++;BEATS.forEach(fitBeat)}
BEATS.forEach(function(b){b.fitS=1});
var fitT=0;addEventListener('resize',function(){clearTimeout(fitT);fitT=setTimeout(fitAll,120)});
fitAll();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitAll);setTimeout(fitAll,1600);

/* ---- views: three.js scenes inside beats ---- */
/* frameless 3D: every model is drawn on a transparent layer covering the whole beat, so nothing can clip it.
   Its spot in the layout (the empty cell it came from) only says where the model sits and how big it is:
   the camera is shifted so the model is centered on that spot, and pulled in so it fills it (VZ k = how much bigger) */
function makeBeatViews(b){
  if(b.viewsMade)return;b.viewsMade=true;
  $$('[data-viz]',b.el).forEach(function(box){
    var d=VZ[box.getAttribute('data-viz')];if(!d)return;
    if(!GL_OK){box.classList.add('nogl');return}
    var host=document.createElement('div');host.className='gll';b.bi.insertBefore(host,b.bi.firstChild);box._layer=host;host.style.opacity=0;
    var v=null;try{v=makeView(host,d.fn,{zoom:d.zoom,fov:d.fov,noDrag:true,scrub:!!d.scrub,fit:d.fit,ref:d.ref})}catch(e){try{console.error(e)}catch(_){}}
    if(!v)return;v.keep=!!d.live;box._view=v;
    v.noFit=true;v.aim=function(){
      var cw=box.offsetWidth,ch=box.offsetHeight,lw=host.clientWidth,lh=host.clientHeight;if(!cw||!ch||!lw||!lh)return;
      var cx=box.offsetLeft-host.offsetLeft+cw/2+cw*(d.dx||0),cy=box.offsetTop-host.offsetTop+ch/2,key=cw+'|'+ch+'|'+lw+'|'+lh+'|'+cx+'|'+cy;if(key===v.ak)return;v.ak=key;
      var kk=d.k||1.2;if(cw>lw*.6)kk=Math.min(kk,d.m||1);
      v.cam.aspect=lw/lh;
      if(d.fitBox){
        /* pose the model at a typical moment, measure its outline on screen, then scale and shift until it fills the spot */
        if(v.tick)v.tick(3,0);v.root.updateMatrixWorld(true);
        var bb=new T3.Box3().setFromObject(v.root),P=[],q=new T3.Vector3(),f=1;
        for(var i=0;i<8;i++)P.push(new T3.Vector3(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,i&4?bb.max.z:bb.min.z));
        function ext(){v.cam.clearViewOffset();v.cam.updateProjectionMatrix();v.cam.updateMatrixWorld();var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P.forEach(function(p){q.copy(p).project(v.cam);var sx=(q.x*.5+.5)*lw,sy=(.5-q.y*.5)*lh;if(sx<x0)x0=sx;if(sx>x1)x1=sx;if(sy<y0)y0=sy;if(sy>y1)y1=sy});return[x0,x1,y0,y1]}
        for(var it2=0;it2<4;it2++){v.cam.position.copy(v.base).multiplyScalar(f);var e=ext(),s2=Math.min(cw*kk/(e[1]-e[0]),ch*kk/(e[3]-e[2]));f/=s2}
        v.cam.position.copy(v.base).multiplyScalar(f);var e2=ext();
        v.cam.setViewOffset(lw,lh,(e2[0]+e2[1])/2-cx,(e2[2]+e2[3])/2-cy,lw,lh);v.cam.updateProjectionMatrix();
      }else{
        var f0=Math.max(1,(d.ref||1.55)/(cw/ch))*(lh/ch)/kk;
        v.cam.position.copy(v.base).multiplyScalar(f0);v.cam.setViewOffset(lw,lh,lw/2-cx,lh/2-cy,lw,lh);v.cam.updateProjectionMatrix();
      }
    };
    v.span=b.dur-500;v.prog=function(){return clamp((T-b.start-300)/(b.dur-500),0,1)};
    b.vw.push(v);
  });
}
function setLive(v,on){
  if(!v||v.live===on)return;v.live=on;v.last=0;
  if(!v.scrub)v.anims.forEach(function(a){if(on){a.restart?a.restart():a.play()}else a.pause()});
}
function renderViews(dt){
  for(var i=0;i<VIEWS.length;i++){
    var v=VIEWS[i];if(!v.live)continue;
    v.t+=dt;
    if(v.prog)v.pp=v.prog();
    if(v.scrub){var k=Math.min(.999,v.pp);for(var j=0;j<v.anims.length;j++){var a=v.anims[j];a.seek(a.duration*k)}if(v.post)v.post()}
    if(v.tick)v.tick(v.t,dt);
    if(v.aim)v.aim();
    v.render();
  }
}
/* ---- element motion: enter, hold, leave. All from T ---- */
function itemFx(it){
  var b=it.b,a=b.start+it.d,xb=b.start+b.dur-OUT-b.xmax+it.xd,ein=clamp((T-a)/it.din,0,1),eout=it.xs==='none'?0:clamp((T-xb)/OUT,0,1);
  if(it.fx==='chars'){charsFx(it,a,xb);return}
  if(it.fx==='pix'){b.name.draw(ein,eout);return}
  var e=eo4(ein),tx=0,ty=0,sc=1,rot=it.rot,op=1,clip='';
  switch(it.fx){
    case 'rise':ty=(1-e)*44;op=e;break;
    case 'fade':op=e;break;
    case 'left':tx=-(1-e)*180;op=e;break;
    case 'right':tx=(1-e)*180;op=e;break;
    case 'scale':sc=.72+.28*e;op=e;break;
    case 'scram':op=ein>0?1:0;var full=it.full,o2='',st0=a+300;for(var ci2=0;ci2<full.length;ci2++){var ch=full.charAt(ci2),set=st0+ci2*55;if(ch===' '){o2+=' ';continue}if(T>=set)o2+=ch;else if(T>=a+ci2*18)o2+=SCR.charAt((Math.floor(T/55)*7+ci2*13)%SCR.length);else o2+='\u00a0'}if(it.el._s!==o2){it.el._s=o2;it.el.textContent=o2}break;
    case 'line':var lu=eo4(ein);op=ein>0?1:0;it.el.style.transformOrigin='0 50%';sc=1;tx=0;if(it.el._lu!==lu){it.el._lu=lu;it.el.firstChild||0}clip='inset(0 '+((1-lu)*100).toFixed(2)+'% 0 0)';break;
    case 'ghost':op=e*.95;tx=-(T-b.start)*.09+40;break;
    case 'stamp':var su=clamp(ein/.55,0,1),sb=clamp((ein-.55)/.45,0,1);sc=su<1?1.9-.9*su*su:1-.05*Math.sin(sb*Math.PI);op=clamp(ein*2.4,0,1);tx=sb>0?Math.sin(sb*30)*(1-sb)*3:0;break;
    case 'drop':var f=ein<1?1-Math.pow(1-ein,3)*Math.cos(ein*9):1;ty=-(1-f)*170;rot=it.rot+(1-e)*-14;op=clamp(ein*3,0,1);break;
    case 'wipe':clip='inset(-10% '+((1-e)*100).toFixed(2)+'% -10% 0)';op=ein>0?1:0;break;
    case 'type':op=ein>0?1:0;for(var wi=0;wi<it.ws.length;wi++){var w=it.ws[wi],wu=eo(clamp((T-a-wi*it.wst)/520,0,1));if(w.u!==wu){w.u=wu;w.el.style.opacity=wu>=1?'':wu.toFixed(3);w.el.style.transform=wu>=1?'':'translate3d(0,'+((1-wu)*.7).toFixed(3)+'em,0)'}}break;
    case 'count':sc=.8+.2*e;op=e;var cv=Math.round(it.n*eo(ein))+it.suf;if(it.el._v!==cv){it.el._v=cv;it.el.textContent=cv}break;
  }
  var x=eout,xi=x*x;
  if(x>0)switch(it.xs){
    case 'past':if(it.fx==='ghost'){op*=1-x;break}sc*=1+.12*xi;op*=1-ease(x);ty-=xi*26;break;
    case 'up':ty-=xi*90;op*=1-x;break;
    case 'yeet':tx+=xi*innerWidth*.8;ty-=Math.sin(x*Math.PI)*60;rot+=xi*28;op*=1-clamp((x-.6)/.4,0,1);break;
    case 'drop':ty+=xi*innerHeight*.7;rot+=xi*12;op*=1-clamp((x-.5)/.5,0,1);break;
    default:op*=1-x;
  }
  var key;
  if(op<=.002)key='h';
  else key=tx.toFixed(2)+'|'+ty.toFixed(2)+'|'+sc.toFixed(4)+'|'+rot.toFixed(2)+'|'+op.toFixed(3)+'|'+clip;
  if(key===it.key)return;it.key=key;var s=it.el.style,ly=it.el._layer;
  /* a 3D scene does not fade: it resolves out of big blocks, and falls back into them */
  if(ly){ly.style.opacity=key==='h'?0:clamp(Math.ceil(op*5)/5,0,1);if(it.el._view&&key!=='h'){var bl=Math.max(1-ein,x);it.el._view.mosaic(bl>.75?10:bl>.55?7:bl>.38?5:bl>.24?3:bl>.12?2:1)}}
  if(key==='h'){s.visibility='hidden';return}
  s.visibility='';s.opacity=op>=.999?'':op.toFixed(3);
  s.transform=(tx||ty||sc!==1||rot)?'translate3d('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px,0) rotate('+rot.toFixed(2)+'deg) scale('+sc.toFixed(4)+')':'';
  s.clipPath=clip;
}
/* typed headlines: characters appear keystroke by keystroke (typos included), and leave by sliding up out of their lines */
function charsFx(it,a,xb){
  var ci=0,cur=null;
  for(var L=0;L<it.lines.length;L++){
    var ln=it.lines[L],e2=T-(a+ln.off),st=kbAt(ln.sch,e2);
    ln.nc=st.nc;
    if(ln.tw&&st.nw!==ln.nw){ln.nw=st.nw;ln.tw.textContent=ln.wrong.slice(0,st.nw)}
    if(e2>=0)cur=ln;
    for(var j2=0;j2<ln.cs.length;j2++){var c2=ln.cs[j2];if(!c2.el)continue;var xo=it.xs==='none'?0:ease(clamp((T-xb-ci*it.xst)/460,0,1)),ti=clamp((e2-c2.at)/440,0,1),v=ti>0?1:0,yk=Math.round((xo>0?-xo:1-eo4(ti))*11200);
      if(c2.v!==v){c2.v=v;c2.el.style.visibility=v?'':'hidden'}
      if(yk!==c2.y){c2.y=yk;c2.el.style.transform=yk?'translate3d(0,'+(yk/100)+'%,0)':''}ci++}
  }
  var ce=it.caret;if(!ce)return;
  var tEnd=a+it.din,key='h';
  if(cur&&T>=a-60&&T<tEnd+380&&T<xb){
    var tg2=null,after=true;
    if(cur.tw&&cur.nw>0)tg2=cur.tw;
    else{for(var k=cur.nc-1;k>=0;k--)if(cur.cs[k].el){tg2=cur.cs[k].el;break}
      if(!tg2){for(var k2=0;k2<cur.cs.length;k2++)if(cur.cs[k2].el){tg2=cur.cs[k2].el;after=false;break}}}
    if(tg2){if(tg2._l!==LAY||cur.tw&&cur.nw>0){tg2._l=LAY;tg2._p=[cur.pr.offsetLeft+tg2.offsetLeft,tg2.offsetWidth,cur.pr.offsetTop+tg2.offsetTop]}var _p=tg2._p,x=_p[0]+(after?_p[1]:0),y=_p[2];key=x+'|'+y+'|'+(T>tEnd?1:0)}
  }
  if(key===it.ck)return;it.ck=key;
  if(key==='h'){ce.style.opacity=0;return}
  var pp=key.split('|');ce.style.opacity=1;ce.style.transform='translate3d('+pp[0]+'px,'+pp[1]+'px,0)';ce.classList.toggle('blink',pp[2]==='1');
}

/* ---- agents for the beats ---- */
function projObj(v,obj,pp){v.cam.updateMatrixWorld();obj.updateWorldMatrix(true,false);var q=new T3.Vector3(pp[0],pp[1],pp[2]);obj.localToWorld(q);q.project(v.cam);var r=R(v.box);return{x:r.left+(q.x*.5+.5)*r.width,y:r.top+(.5-q.y*.5)*r.height}}
function holdIn(b,t0,t1,get,label){
  var a=pickAg(b.start+t0,b.start+t1);if(a<0)return;
  seg(a,b.start+t0,b.start+t1,function(){var v=b.vw[0];if(!v||!v.api){var r=R($('.vz',b.el));return{x:r.left+r.width*.5,y:r.top+r.height*.5}}var o=get(v.api,v);return projObj(v,o[0],o[1])},{label:label,grab:true,clicks:[b.start+t0+40]});
}
var FX={
 zerobloat:function(b,E){holdIn(b,1000,E,function(a){return[a.grip,[0,0,0]]},'DRAGGING THE CURVE')},
 ironcurtain:function(b,E){holdIn(b,1500,E,function(a){return[a.tap,[0,0,0]]},'LISTENING IN')},
 blackbook:function(b,E){holdIn(b,1500,E,function(a){return[a.slab,[.2,.4,.05]]},'SOLVING 3x + 7 = 22');holdIn(b,1700,E,function(a){return[a.cards[2],[.5,0,.03]]},'PICKING C. OBVIOUSLY')},
 takt:function(b,E){holdIn(b,1500,E,function(a){return[a.cap,[0,.2,0]]},'PRESSING KEY');holdIn(b,1800,E,function(a){return[a.ws[16],[0,.2,0]]},'SAYING UM')},
 scrub:function(b,E){holdIn(b,1500,E,function(a){return[a.plates[1],[.58,0,.5]]},'LIFTING LAYER_02');holdIn(b,1800,E,function(a){return[a.wheel,[0,0,0]]},'SPINNING WHEEL')},
 cardsite:function(b,E){holdIn(b,1500,E,function(a){return[a.panels[0],[-1.1,.78,.06]]},'DRAGGING PANEL_01');holdIn(b,1800,E,function(a){return[a.panels[2],[0,.78,.06]]},'DRAGGING PANEL_03')},
 overture:function(b,E){holdIn(b,1500,E,function(a){return[a.today,[0,.6,0]]},'DRAGGING TODAY');holdIn(b,1800,E,function(a){return[a.ac[2],[a.rows[2][2],.08,0]]},'STRETCHING BAR')}
};
BEATS.forEach(function(b){
  if(b.card){var h=$('.ctl',b.el),ln=$('.cln',b.el),t0=b.start+GAP+250;
    var a1=pickAg(t0-300,t0+1300);if(a1>=0)seg(a1,t0-300,t0+1300,function(t){var r=R(h),u=clamp((t-t0)/1000,0,1);return{x:r.left+r.width*u,y:r.top+r.height*.55}},{label:'DECRYPTING',clicks:[t0]});
    var t2=b.start+GAP+500,a2=pickAg(t2-250,t2+1100);if(a2>=0)seg(a2,t2-250,t2+1100,function(t){var r=R(ln),u=eo4(clamp((t-t2)/900,0,1));return{x:r.left+r.width*u,y:r.top}},{label:'DRAWING',shape:'pn',clicks:[t2]})}
  if(b.ag)b.ag(b);
  if(b.viz&&FX[b.viz])FX[b.viz](b,b.dur-OUT-100);
  b.items.forEach(function(it){
    var a0=b.start+it.d,a1=a0+it.din,xb=b.start+b.dur-OUT-b.xmax+it.xd;
    it.ag.forEach(function(kind){
      var t0,t1,fn,o,ag;
      if(kind==='carry'){t0=a0-350;t1=a1+250;fn=atEl(it.el,.06,.5);o={label:'DRAGGING',grab:true,clicks:[a0]}}
      else if(kind==='stamp'){(function(el,hit){t0=hit-700;t1=hit+420;fn=function(t){var r=R(el),u=ease(clamp((t-(hit-700))/700,0,1));return{x:r.left+r.width*.5,y:r.top+r.height*.5-(1-u)*120}};o={label:'STAMPING',grab:true,clicks:[hit]}})(it.el,a0+it.din*.55)}
      else if(kind==='frame'){t0=a0-60;t1=a1+350;fn=atEl(it.el,1,1);o={label:'PLACING',grab:true,clicks:[a0],frame:it.el,fbadge:true,shape:'cr'}}
      else return;
      ag=pickAg(t0,t1);if(ag<0)return;seg(ag,t0,t1,fn,o);
    });
    /* headlines: an agent rides the caret while it types */
    if(it.fx==='chars'&&it.caret){(function(ce){var t0=a0-300,t1=a0+it.din+200,ag=pickAg(t0,t1);if(ag>=0)seg(ag,t0,t1,function(){var r=R(ce);return{x:r.left+3,y:r.top+r.height*.72}},{label:'TYPING',clicks:[a0]})})(it.caret)}
    /* stickers get thrown out */
    if(it.fx==='drop'&&it.xs==='past'){it.xs='yeet';var y0=xb-450,y1=xb+OUT*.55,ya=pickAg(y0,y1);if(ya>=0)seg(ya,y0,y1,atEl(it.el,.5,.5),{label:'YEETING',grab:true,clicks:[xb]})}
  });
});

AGS.forEach(function(a){a.segs.sort(function(x,y){return x.t0-y.t0})});

/* pixel stars (fixed, behind everything). Scrolling flies through them, fast scrolling stretches them into lines */
var TR=null;
(function(){
  var cv=document.getElementById('bg3d'),x=cv.getContext('2d');if(!x)return;
  var N=innerWidth<860?70:130,W=0,H=0,q=9,S=[],travel=0;function r(){q=(q*16807)%2147483647;return q/2147483647}
  for(var i=0;i<N;i++){var an=r()*6.283,ra=.16+r()*1.1;S.push({x:Math.cos(an)*ra,y:Math.sin(an)*ra,z:r(),b:i%9===0})}
  function size(){pxSize();W=cv.width=Math.ceil(innerWidth/PX);H=cv.height=Math.ceil(innerHeight/PX);cv.style.width=W*PX+'px';cv.style.height=H*PX+'px'}
  size();addEventListener('resize',size);
  TR=function(dT,dt,burst){
    travel+=dT*.00011+dt*.012;x.clearRect(0,0,W,H);
    var m=Math.max(W,H)*.32;
    for(var i=0;i<N;i++){var s=S[i],z=(((s.z-travel)%1)+1)%1*.96+.04,k=m/z*.42,X=W/2+s.x*k,Y=H/2+s.y*k;if(X<-4||Y<-4||X>W+4||Y>H+4)continue;
      var w=z<.22&&s.b?2:1;x.fillStyle=z<.3?(s.b?'#8B8B93':'#52525B'):z<.6?'#3F3F46':'#27272A';
      x.fillRect(Math.round(X),Math.round(Y),w,w);
      if(burst>.12){var L=Math.round(burst*9/z*.3),d=Math.hypot(s.x,s.y);for(var j=1;j<=L&&j<14;j++)x.fillRect(Math.round(X-s.x/d*j),Math.round(Y-s.y/d*j),1,1)}}
  };
})();

/* ---- keeping it smooth ---- */
/* 3D scenes are built one at a time while nothing moves, so a scene never stutters because it is being made */
var warmT=0;
function warm(now){
  if(!started||Math.abs(TV)>5||CUT||now-warmT<350)return;warmT=now;
  var k=SC.indexOf(SC[sceneAt()]);
  for(var i=k+1;i<SC.length+k;i++){var b=SC[i%SC.length];if(b.viewsMade)continue;
    makeBeatViews(b);b.vw.forEach(function(v){v.pp=.5;if(v.scrub)v.anims.forEach(function(a){a.seek(a.duration*.5)});if(v.tick)v.tick(1,.016);if(v.aim)v.aim();v.render()});
    if(b.vw.length)return}
}
/* the scene change: the screen breaks into black blocks, in a dither pattern, and comes back the same way */
var fdx=fadeEl.getContext('2d'),fdK='';
function dissolve(o){
  var q=PX*8,w=Math.ceil(innerWidth/q),h=Math.ceil(innerHeight/q),n=Math.round(clamp(o,0,1)*16),k=n+'|'+w+'|'+h;if(k===fdK)return;fdK=k;
  if(fadeEl.width!==w||fadeEl.height!==h){fadeEl.width=w;fadeEl.height=h;fadeEl.style.width=w*q+'px';fadeEl.style.height=h*q+'px'}
  fdx.clearRect(0,0,w,h);fdx.fillStyle='#000';if(n>=16){fdx.fillRect(0,0,w,h);return}
  if(n)for(var y=0;y<h;y++)for(var x=0;x<w;x++)if(BAYER[y%4*4+x%4]<n)fdx.fillRect(x,y,1,1);
}

/* ---- main loop ---- */
var pmx=0,pmy=0,mx=0,my=0;
addEventListener('pointermove',function(e){PMX=e.clientX;PMY=e.clientY;pmx=(e.clientX/innerWidth-.5)*2;pmy=(e.clientY/innerHeight-.5)*2},{passive:true});
var lastNow=0,burstS=0,TT=0,goal=0;
function frame(now){
  requestAnimationFrame(frame);
  var rdt=Math.min(.25,(now-(lastNow||now))/1000),dt=Math.min(.05,rdt);lastNow=now;mx+=(pmx-mx)*(1-Math.exp(-dt*4));my+=(pmy-my)*(1-Math.exp(-dt*4));
  if(lenis)lenis.raf(now);
  if(started&&!document.hidden)introCur=Math.min(INTRO,introCur+dt*1000);
  /* the film follows the scroll at a pace that can be watched: a scene plays, it never flashes past */
  var tgt=!started?0:introCur<INTRO&&window.scrollY<2?introCur:target(now),gap2=tgt-TT,mv=(2300+Math.abs(gap2)*.55)*dt;
  goal=tgt;TT+=clamp(gap2,-mv,mv);
  var wN=11,nS=Math.max(1,Math.ceil(dt/.008)),hS=dt/nS;
  for(var si=0;si<nS;si++){TV+=(wN*wN*(TT-T)-2*wN*TV)*hS;T+=TV*hS}
  if(Math.abs(tgt-T)<.4&&Math.abs(TV)<6){T=tgt;TV=0}
  if(gated()&&T>LIM.gate){T=LIM.gate;TV=0}
  if(T<0){T=0;TV=0}if(T>total){T=total;TV=0}
  var cutO=cutFrame(now);if(CUT&&!CUT.done){T=TT=lastT;TV=0}
  var dT=T-lastT;lastT=T;
  for(var k=0;k<BEATS.length;k++){
    var b=BEATS[k],local=T-b.start,vis=local>-8&&local<b.dur+8;
    if(vis!==b.vis){
      b.vis=vis;b.el.classList.toggle('on',vis);
      if(vis)makeBeatViews(b);
      b.vw.forEach(function(v){setLive(v,vis)});
    }
    if(vis){
      if(b.each)b.each(b,local);
      for(var q=0;q<b.items.length;q++)itemFx(b.items[q]);
      /* each beat drifts a little while it is on screen, in whole pixels, so the film keeps moving */
      var du=clamp(local/b.dur,0,1),dd=k%2?1:-1,dk=du;
      if(b.dk!==dk||b.fk!==b.fitS){b.dk=dk;b.fk=b.fitS;var bt2='translate3d('+Math.round(dd*18*(du-.5)/PX)*PX+'px,'+Math.round(-12*(du-.5)/PX)*PX+'px,0)'+(b.fitS<1?' scale('+b.fitS.toFixed(4)+')':'');if(b.btf!==bt2)b.bi.style.transform=b.btf=bt2}
    }
  }
  for(var q2=0;q2<BEATS.length;q2++){if(BEATS[q2].upd)BEATS[q2].upd()}
  var sv=clamp(Math.abs(dT)/Math.max(dt,.001)/7000,0,1);
  burstS+=(sv*.85-burstS)*(1-Math.exp(-dt*10));
  var fo=0;if(T<900)fo=1-eo(T/900);if(!started)fo=1;fo=Math.max(fo,cutO);
  dissolve(fo);
  /* the camera sways in whole art pixels. Never tilt or zoom the stage: it would smear the pixel grid */
  var camX=Math.round((Math.sin(T*.00043)*5-mx*6)/PX)*PX,camY=Math.round((Math.cos(T*.00037)*3-my*4)/PX)*PX,cam='translate3d('+camX+'px,'+camY+'px,0)';
  if(stage._c!==cam)stage.style.transform=stage._c=cam;
  warm(now);
  renderViews(dt);
  if(LIM)LIM.frame();
  agentsFrame(dt,now);
  for(var hk2=0;hk2<HOOKS.length;hk2++)HOOKS[hk2](dt,now,dT);
  drawCF(now);
  if(TR)TR(dT,dt,burstS);
  progI.style.transform='scaleX('+(T/total).toFixed(5)+')';
  guide(tgt);
}
/* the way finding: where am I, how much is left, and what do I do now */
var navA=$$('#nav button'),cueB=$('b',hintEl),cueS=$('span',hintEl),gk=-1,gon=null,glk=false;
function guide(tgt){
  var k=sceneAt(),b=SC[k],on=started&&!CUT&&Math.abs(tgt-T)<160&&k<SC.length-1;
  if(k!==gk){gk=k;
    hudTc.textContent=(k+1)+' of '+SC.length;
    navA.forEach(function(a){if(a.getAttribute('data-c')===b.chap)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    if(k<SC.length-1){cueB.textContent=k?'Scroll down':'Scroll down to play';cueS.textContent='Next: '+SC[k+1].nm}}
  var lk=k===(LIM?LIM.i:-1)&&gated();if(lk!==glk){glk=lk;hintEl.classList.toggle('lock',lk);if(k<SC.length-1)cueB.textContent=lk?'Pick a button to go on':'Scroll down'}
  if(on!==gon){gon=on;hintEl.classList.toggle('on',on)}
}
/* only ever called from a click or a key */
/* A jump further than the next scene is a cut: a short fade to black, then the new scene plays from its start.
   Rolling through everything in between would be a long blur. */
var CUT=null;
function goScene(i,now){i=clamp(i,0,SC.length-1);if(gated()&&i>LIM.i){LIM.passed=true;setTrack()}if(!now&&started&&!reduce&&Math.abs(i-sceneAt())>1)CUT={t0:performance.now(),i:i,done:false};else scrollToScene(i)}
function cutFrame(now){
  if(!CUT)return 0;var u=now-CUT.t0;
  if(u>=200&&!CUT.done){CUT.done=true;CUT.t1=now;introCur=INTRO;scrollToScene(CUT.i);T=TT=lastT=SC[CUT.i].start;TV=0}
  if(!CUT.done)return eo(u/200);
  var w=now-CUT.t1;if(w>=320){CUT=null;return 0}
  return 1-ease(w/320);
}
/* while the window blocks the scroll, the page simply ends there */
function setTrack(){trackEl.style.height=(gated()?gateY()+VH+1:Math.round((SC.length-1+.3)*STEP+VH))+'px';if(lenis&&lenis.resize)lenis.resize()}
function scrollToScene(i){var y=(clamp(i,0,SC.length-1)+(i?.06:0))*STEP;fin=null;if(lenis)lenis.scrollTo(y,{immediate:true,force:true});else window.scrollTo(0,y)}
function goChap(c){for(var i=0;i<SC.length;i++)if(SC[i].chap===c)return goScene(i)}
function beatAt(id){for(var i=0;i<BEATS.length;i++)if(BEATS[i].id===id)return BEATS[i];return null}
function jump(dir){var i=sceneAt()+dir;if(gated()&&i>LIM.i){LIM.nudge();return}goScene(i)}
addEventListener('keydown',function(e){
  if(e.target&&(e.target.tagName==='BUTTON'||e.target.tagName==='INPUT'))return;
  if(e.key==='ArrowRight'){e.preventDefault();jump(1)}
  else if(e.key==='ArrowLeft'){e.preventDefault();jump(-1)}
});
document.addEventListener('visibilitychange',function(){lastNow=0});

var CHS=[];BEATS.forEach(function(b,k){if(k===0||b.chap!==BEATS[k-1].chap)CHS.push(b)});
CHS.forEach(function(b){var u=document.createElement('u');u.style.left=(b.start/total*100).toFixed(3)+'%';$('#prog').appendChild(u)});

/* final state of a beat, used by the reduced-motion page */
function beatFinal(b){
  b.items.forEach(function(it){
    var s=it.el.style;s.visibility='';s.opacity='';s.transform=it.rot?'rotate('+it.rot+'deg)':'';s.filter='';s.clipPath='';if(it.el._layer)it.el._layer.style.opacity=1;
    if(it.fx==='chars'){it.lines.forEach(function(l){l.cs.forEach(function(c){if(c.el){c.el.style.transform='';c.el.style.visibility=''}});if(l.tw)l.tw.textContent=''});if(it.caret)it.caret.style.opacity=0}
    if(it.fx==='pix'){T=b.name.t0+b.name.din;b.name.draw(1,0)}
    if(it.fx==='type')it.ws.forEach(function(w){w.u=1;w.el.style.opacity='';w.el.style.transform=''});
    if(it.fx==='count')it.el.textContent=it.n+it.suf;
    if(it.fx==='scram')it.el.textContent=it.full;
  });
  if(b.each)b.each(b,b.dur-OUT-10);
}

if(reduce){
  document.documentElement.classList.add('static');
  var rs=function(){BEATS.forEach(function(b){b.vw.forEach(function(v){v.pp=.82;v.t=3;if(v.scrub){v.anims.forEach(function(a){a.seek(a.duration*.82)});if(v.post)v.post()}else v.anims.forEach(function(a){a.seek(a.duration)});if(v.tick)v.tick(3,.016);if(v.aim)v.aim();v.render()})})};
  Promise.race([(document.fonts&&Promise.all([document.fonts.ready,document.fonts.load('10px Tiny5')]))||Promise.resolve(),new Promise(function(r){setTimeout(r,1500)})]).then(function(){
    BEATS.forEach(function(b){b.el.classList.add('on');makeBeatViews(b);beatFinal(b);if(b.upd){T=b.start+b.dur;b.upd()}});
    rs();setTimeout(rs,500);setTimeout(rs,1500);addEventListener('resize',function(){setTimeout(rs,200)});
  });
}else{
  setTrack();addEventListener('resize',function(){var k=sceneAt();if(layout()){setTrack();goScene(k,true)}});
  if(window.Lenis){try{lenis=new Lenis({lerp:.1,wheelMultiplier:1,smoothWheel:true})}catch(e){lenis=null}}
  requestAnimationFrame(frame);
  Promise.race([(document.fonts&&Promise.all([document.fonts.ready,document.fonts.load('10px Tiny5')]))||Promise.resolve(),new Promise(function(r){setTimeout(r,1800)})]).then(function(){setTimeout(function(){started=true},200)});
  window.__film={views:VIEWS,get T(){return T},get moving(){return !!CUT||Math.abs(goal-T)>2||Math.abs(TT-T)>2||Math.abs(TV)>10},total:total,scenes:SC.map(function(b){return{nm:b.nm,chap:b.chap,start:b.start,s:b.s,e:b.e}}),go:goScene,
    snap:function(ms){started=true;if(gated()&&ms>LIM.gate+5){LIM.passed=true;setTrack()}introCur=INTRO;window.scrollTo(0,scrollFor(ms));T=TT=lastT=ms;TV=0;fin=null}};
}
