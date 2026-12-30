/* ======================== 3D: every illustration is a three.js scene on one shared renderer ======================== */
var GLR=null,VIEWS=[],glRun=false;
function glr(){
  if(GLR!==null)return GLR;
  try{
    var c=document.createElement('canvas');
    GLR=new T3.WebGLRenderer({canvas:c,antialias:false,alpha:true});
    GLR.setPixelRatio(1);GLR.setClearColor(0x000000,0);GLR.setScissorTest(true);
  }catch(e){GLR=false}
  return GLR;
}
function solid(geo,edge,fill,dash){
  var g=new T3.Group();
  if(fill!=null){g.add((function(){var m=litMat(fill);m.polygonOffset=true;m.polygonOffsetFactor=1;m.polygonOffsetUnits=1;return new T3.Mesh(geo,m)})())}
  var e=new T3.EdgesGeometry(geo,25),m=dash?new T3.LineDashedMaterial({color:edge,dashSize:.12,gapSize:.08}):new T3.LineBasicMaterial({color:edge}),l=new T3.LineSegments(e,m);
  if(dash)l.computeLineDistances();g.add(l);g.userData.fill=g.children[0].isMesh?g.children[0]:null;g.userData.edges=l;return g;
}
function circ(r,seg,col,op){
  var p=[];for(var i=0;i<seg;i++){var a=i/seg*Math.PI*2;p.push(new T3.Vector3(Math.cos(a)*r,0,Math.sin(a)*r))}
  var l=new T3.LineLoop(new T3.BufferGeometry().setFromPoints(p),new T3.LineBasicMaterial({color:col,transparent:true,opacity:op==null?1:op}));return l;
}
function cvTex(w,h,fn){
  var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),t=new T3.CanvasTexture(c);
  if(T3.SRGBColorSpace)t.colorSpace=T3.SRGBColorSpace;
  t.anisotropy=4;
  var o={c:c,x:x,t:t,draw:function(){fn(x,w,h);t.needsUpdate=true}};o.draw();return o;
}
var MONO='"Jersey 10",ui-monospace,Menlo,Consolas,monospace',SANS=MONO;
/* a small word in a scene. It is a bitmap that always faces the viewer, one font pixel to one art pixel, so it stays sharp at any distance */
var MOS=1;
function label(txt,sz,col){
  var c=document.createElement('canvas'),x=c.getContext('2d'),F='400 10px Tiny5,monospace';x.font=F;
  var w=c.width=Math.ceil(x.measureText(txt).width)+3,h=c.height=11;x.font=F;x.fillStyle='#000';x.fillRect(0,1,w,9);x.fillStyle=col||'#8B8B93';x.fillText(txt,2,8);
  var t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;
  var sp=new T3.Sprite(flatTones(new T3.SpriteMaterial({map:t,transparent:true,depthTest:false}))),p=new T3.Vector3(),v4=new T3.Vector4();sp.renderOrder=10;sp.scale.set(sz,sz,1);sp.frustumCulled=false;
  sp.onBeforeRender=function(r,sc,cam){
    p.setFromMatrixPosition(sp.matrixWorld).applyMatrix4(cam.matrixWorldInverse);r.getCurrentViewport(v4);
    var u=2*Math.tan(cam.fov*Math.PI/360)*-p.z/(v4.w*MOS);
    p.setFromMatrixPosition(sp.matrixWorld);sp.matrixWorld.makeScale(w*u,h*u,1).setPosition(p);
  };
  return sp;
}
function plane(w,h,tx,tr){var m=new T3.Mesh(new T3.PlaneGeometry(w,h),flatTones(new T3.MeshBasicMaterial({map:tx.t,transparent:tr!==false})));return m}
/* the floor: a dot at every crossing, one art pixel each */
function grid(y,n,div){
  n=n||6;div=Math.round((div||24)/2);var p=[];for(var i=0;i<=div;i++)for(var j=0;j<=div;j++)p.push((i/div-.5)*n,0,(j/div-.5)*n);
  var g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));
  var m=new T3.Points(g,new T3.PointsMaterial({color:0x52525b,size:1,sizeAttenuation:false}));m.position.y=y;return m}
function wrap(x,text,maxW,lh,x0,y0){var words=text.split(' '),line='',y=y0;for(var i=0;i<words.length;i++){var t=line?line+' '+words[i]:words[i];if(x.measureText(t).width>maxW&&line){x.fillText(line,x0,y);line=words[i];y+=lh}else line=t}if(line)x.fillText(line,x0,y)}
function eio(a){return a}

function makeView(box,setup,o){
  o=o||{};var R=glr();if(!R||!T3||!box)return null;
  var cv=document.createElement('canvas');cv.className='gl3';box.appendChild(cv);
  var cx=cv.getContext('2d'),scene=new T3.Scene(),cam=new T3.PerspectiveCamera(o.fov||30,1,.1,100),root=new T3.Group();scene.add(root);
  var v={scrub:!!o.scrub,sp:null,prog:null,pp:0,box:box,cv:cv,scene:scene,cam:cam,root:root,live:false,t:0,last:0,dy:0,dp:0,W:0,H:0,mos:1,tick:null,anims:[]};
  function fit(){if(v.base&&!v.noFit)cam.position.copy(v.base).multiplyScalar(Math.max(1,(v.ref||1.55)/cam.aspect))}
  function size(){
    var w=box.clientWidth,h=box.clientHeight,d=1/(PX*v.mos);if(!w||!h)return;
    cv.width=Math.ceil(w*d);cv.height=Math.ceil(h*d);cv.style.width=cv.width/d+'px';cv.style.height=cv.height/d+'px';v.W=cv.width;v.H=cv.height;cam.aspect=w/h;cam.updateProjectionMatrix();fit();
  }
  v.render=function(){
    MOS=v.mos;var W=v.W,H=v.H;if(!W)return;var rc=R.domElement;
    if(rc.width<W||rc.height<H)R.setSize(Math.max(rc.width,W),Math.max(rc.height,H),false);
    R.setViewport(0,0,W,H);R.setScissor(0,0,W,H);R.clear();R.render(scene,cam);
    cx.clearRect(0,0,W,H);cx.drawImage(rc,0,rc.height-H,W,H,0,0,W,H);
  };
  v.size=size;
  /* scenes arrive and leave as big blocks that get finer: m is how many art pixels one block is */
  v.mosaic=function(m){if(m!==v.mos){v.mos=m;size()}};
  if('ResizeObserver' in window)new ResizeObserver(size).observe(box);size();
  if(!o.noDrag){
    var dr=false,lx=0,ly=0;
    cv.addEventListener('pointerdown',function(e){dr=true;lx=e.clientX;ly=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}cv.style.cursor='grabbing'});
    cv.addEventListener('pointermove',function(e){if(!dr)return;v.dy+=(e.clientX-lx)*.008;v.dp=clamp(v.dp+(e.clientY-ly)*.004,-.5,.6);lx=e.clientX;ly=e.clientY});
    addEventListener('pointerup',function(){dr=false;cv.style.cursor='grab'});
  }else cv.style.pointerEvents='none';
  setup(v);v.ref=o.ref;v.base=cam.position.clone().multiplyScalar(o.zoom||1);v.noFit=o.fit===false;fit();VIEWS.push(v);return v;
}
function tlLoop(v,reset){var tl=A.timeline(v.scrub?{autoplay:false}:{autoplay:false,loop:true,loopBegin:reset});v.anims.push(tl);if(reset)reset();return tl}
function colTargets(arr){return arr.map(function(m){return m.color})}
function bar(w,d,col){var g=new T3.BoxGeometry(w,1,d);g.translate(0,.5,0);return new T3.Mesh(g,litMat(col))}

/* ---- Blackbook: a test screen, with answer cards that fly in and one gets picked ---- */
function sceneBB(v){
  var sc=v.root,q='3x + 7 = 22    x = ?',S={typed:0,time:1477};
  v.cam.position.set(0,.6,5.6);v.cam.lookAt(-.1,.0,0);
  var slab=solid(new T3.BoxGeometry(2.7,1.7,.08),0xffffff,0x050506);slab.position.set(-.7,.35,-.2);sc.add(slab);
  var scr=cvTex(1024,640,function(x,w,h){
    x.fillStyle='#0A0A0C';x.fillRect(0,0,w,h);x.textBaseline='alphabetic';
    x.textAlign='left';x.fillStyle='#8B8B93';x.font='400 104px '+MONO;x.fillText('Q7',44,112);
    x.textAlign='right';x.fillStyle='#fff';x.fillText(mmss(S.time),w-44,112);
    x.fillStyle='#8B8B93';x.fillRect(44,146,w-88,10);
    x.textAlign='left';x.fillStyle='#fff';x.font='400 190px '+SANS;x.fillText(q.slice(0,Math.min(S.typed,11)),48,330);if(S.typed>15)x.fillText(q.slice(15,S.typed),48,510);
  });
  var sp=plane(2.62,1.62,scr);sp.position.set(-.7,.35,-.155);sc.add(sp);
  var vals=['A','B','C','D'],nums=['3','7','5','15'],cards=[];
  vals.forEach(function(L,i){
    var g=new T3.Group();g.st=0;
    var b=solid(new T3.BoxGeometry(1.1,.27,.05),0xffffff,0x0a0a0c);g.add(b);
    var tx=cvTex(512,128,function(x,w,h){
      x.clearRect(0,0,w,h);var on=g.st===2,dead=g.st===1;
      x.globalAlpha=dead?.4:1;x.strokeStyle=on?'#000':'#8B8B93';x.lineWidth=12;x.strokeRect(20,14,96,100);
      x.fillStyle=on?'#000':'#fff';x.font='400 108px '+MONO;x.textAlign='center';x.textBaseline='middle';x.fillText(L,70,66);
      x.textAlign='left';x.font='400 124px '+MONO;x.fillText(nums[i],160,66);
      if(dead){x.fillRect(150,60,150,12)}
    });
    var p=plane(1.06,.25,tx);p.position.z=.028;g.add(p);g.draw=function(){tx.draw();b.userData.fill.material.color.set(g.st===2?0xffffff:0x0a0a0c)};
    g.position.set(1.45,.85-i*.36,.55);sc.add(g);cards.push(g);
  });
  var bars=[];
  for(var i=0;i<22;i++){var b=bar(.07,.07,0x1a1a1e);b.geometry.scale(1,.07,1);b.position.set(-2.0+i*.128,-.72,0);sc.add(b);bars.push(b)}
  var base=grid(-.8,7,28);sc.add(base);
  var CF={t:0},cfp=[];
  for(var ci=0;ci<80;ci++){var cm=new T3.Mesh(new T3.BoxGeometry(.06,.012,.035),new T3.MeshBasicMaterial({color:ci%3?0xffffff:0x8b8b93}));cm.visible=false;sc.add(cm);cfp.push({m:cm,vx:(Math.random()*2-1)*2.2,vy:1.6+Math.random()*2.4,vz:(Math.random()*2-1)*1.2+.4,sp:(Math.random()*2-1)*14,sq:(Math.random()*2-1)*9})}
  function cfu(){var t=CF.t,vis=t>.001&&t<.999,fade=1-clamp((t-.72)/.28,0,1);cfp.forEach(function(c){c.m.visible=vis;if(!vis)return;c.m.position.set(1.45+c.vx*t*1.5,.13+c.vy*t*1.5-3.2*t*t,1.0+c.vz*t*1.5);c.m.rotation.set(c.sp*t,c.sq*t,c.sp*t*.6);c.m.scale.setScalar(fade)})}
  function reset(){
    S.typed=0;S.time=1477;
    cards.forEach(function(c,i){c.position.set(1.45,.85-i*.36,4.6);c.rotation.set(0,1.3,0);c.st=0;c.draw()});
    bars.forEach(function(b){b.scale.y=1;b.material.color.setRGB(.1,.1,.12)});scr.draw();
  }
  var tl=tlLoop(v,reset);
  tl.add({targets:cards.map(function(c){return c.position}),z:[4.6,.55],delay:A.stagger(130),duration:1100,easing:'easeOutExpo'})
    .add({targets:cards.map(function(c){return c.rotation}),y:[1.3,0],delay:A.stagger(130),duration:1100,easing:'easeOutExpo'},0)
    .add({targets:S,typed:[0,q.length],round:1,duration:1500,easing:'linear',update:function(){scr.draw()}},'-=500')
    .add({targets:bars.slice(0,7).map(function(b){return b.scale}),y:[1,5],delay:A.stagger(90),duration:420,easing:'easeOutBack'},'+=100')
    .add({targets:colTargets(bars.slice(0,7).map(function(b){return b.material})),r:[.1,.55],g:[.1,.55],b:[.12,.58],delay:A.stagger(90),duration:300,easing:'linear'},'-=900')
    .add({targets:S,time:[1477,1468],round:1,duration:2600,easing:'linear',update:function(){scr.draw()}},'-=700')
    .add({targets:cards[2].position,z:[.55,1.0],duration:500,easing:'easeOutBack',begin:function(){cards[2].st=2;cards[2].draw()}},'-=1180')
    .add({targets:bars[6].material.color,r:[.55,1],g:[.55,1],b:[.58,1],duration:300,easing:'linear'},'-=300')
    .add({targets:cards[2].rotation,y:[0,Math.PI*2],duration:900,easing:'easeInOutCubic'},'-=800')
    .add({targets:CF,t:[0,1],duration:1800,easing:'linear'},'-=300')
    .add({targets:{x:0},x:1,duration:1200})
    .add({targets:cards.map(function(c){return c.rotation}),y:[0,-1.3],delay:A.stagger(90),duration:600,easing:'easeInExpo'})
    .add({targets:bars.slice(0,7).map(function(b){return b.scale}),y:[5,1],duration:500,easing:'easeInQuad'},'-=500');
  v.post=function(){
    var n1=cards[1].rotation.x>.6?1:0,n2=(S.typed>=q.length&&cards[2].position.z>.75)?2:0;
    if(cards[1].st!==n1){cards[1].st=n1;cards[1].draw()}
    if(cards[2].st!==n2){cards[2].st=n2;cards[2].draw()}
    cfu();
  };
  v.api={cards:cards,bars:bars,slab:slab};
  v.tick=function(t){sc.rotation.y=Math.sin(t*.35)*.42+v.dy;sc.rotation.x=.1+v.dp};
}

/* ---- Takt: a keycap, a live waveform in depth, a text panel that types ---- */
function sceneTK(v){
  var sc=v.root,txt='Meet me at ten tomorrow.',S={amp:.1,n:0,press:0};
  v.cam.position.set(.2,1.7,5.6);v.cam.lookAt(.1,.0,0);
  var plate=solid(new T3.BoxGeometry(1.25,.1,1.25),0x8b8b93,0x050506);plate.position.set(-1.8,-.3,.3);sc.add(plate);
  var cap=solid(new T3.BoxGeometry(1,.36,1),0xffffff,0x050506);cap.position.set(-1.8,.05,.3);sc.add(cap);
  var lg=cvTex(256,256,function(x,w,h){x.clearRect(0,0,w,h);x.fillStyle=S.press>.5?'#000':'#fff';x.font='400 130px '+MONO;x.textAlign='center';x.textBaseline='middle';x.fillText('HOLD',w/2,h/2)});
  var lp=plane(.8,.8,lg);lp.rotation.x=-Math.PI/2;lp.position.set(0,.185,0);cap.add(lp);
  var ws=[];for(var i=0;i<30;i++){var b=bar(.06,.06,0xffffff);b.position.set(-.85+i*.082,-.25,.3);sc.add(b);ws.push(b)}
  var slab=solid(new T3.BoxGeometry(2.3,1.1,.07),0xffffff,0x050506);slab.position.set(1.7,.35,-.5);slab.rotation.y=-.45;sc.add(slab);
  var pn=cvTex(1024,480,function(x,w,h){
    x.fillStyle='#0A0A0C';x.fillRect(0,0,w,h);x.textAlign='left';x.fillStyle='#8B8B93';x.font='400 104px '+MONO;x.fillText('any app',44,104);
    x.fillRect(40,134,w-80,10);
    x.fillStyle='#fff';x.font='400 176px '+MONO;var s=txt.slice(0,Math.min(S.n,14)),s2=txt.slice(14,S.n);x.fillText(s,40,286);x.fillText(s2,40,430);
    if(Math.floor(performance.now()/450)%2===0){var m=x.measureText(s2||s).width;x.fillRect(52+m,s2?330:186,44,100)}
  });
  var pp=plane(2.22,1.04,pn);pp.position.z=.04;slab.add(pp);
  sc.add(grid(-.36,7,28));
  function reset(){S.amp=.1;S.n=0;S.press=0;cap.position.y=.05;cap.userData.fill.material.color.set(0x050506);lg.draw();pn.draw()}
  var tl=tlLoop(v,reset);
  tl.add({targets:cap.position,y:[.05,-.04],duration:150,easing:'easeOutQuad',begin:function(){S.press=1;lg.draw()}})
    .add({targets:cap.userData.fill.material.color,r:[.02,1],g:[.02,1],b:[.02,1],duration:150,easing:'linear'},'-=150')
    .add({targets:S,amp:[.1,1],duration:500,easing:'easeOutCubic'},'-=60')
    .add({targets:{x:0},x:1,duration:1900})
    .add({targets:cap.position,y:[-.04,.05],duration:200,easing:'easeOutBack',begin:function(){S.press=0;lg.draw()}})
    .add({targets:cap.userData.fill.material.color,r:[1,.02],g:[1,.02],b:[1,.02],duration:200,easing:'linear'},'-=200')
    .add({targets:S,amp:[1,.1],duration:350,easing:'easeInQuad'},'-=200')
    .add({targets:S,n:[0,txt.length],round:1,duration:txt.length*42,easing:'linear'})
    .add({targets:{x:0},x:1,duration:2500})
    .add({targets:S,n:[txt.length,0],round:1,duration:500,easing:'easeInQuad'});
  v.post=function(){var pr=cap.position.y<0?1:0;if(S.press!==pr){S.press=pr;lg.draw()}};
  v.api={cap:cap,slab:slab,ws:ws};
  v.tick=function(t){
    for(var i=0;i<ws.length;i++){var n=Math.abs(Math.sin(t*5+i*.5)*Math.sin(t*2.3+i*.23));ws[i].scale.y=.04+S.amp*n*1.3}
    pn.draw();sc.rotation.y=Math.sin(t*.4)*.3+v.dy;sc.rotation.x=.06+v.dp;
  };
}

/* ---- Cardinal website: the page as a carousel of panels ---- */
function sceneCS(v){
  var sc=v.root;v.cam.position.set(0,.7,6.6);v.cam.lookAt(0,0,0);
  var names=['HERO','SYSTEMS','TEAM','PARTNERS','PROSPECTUS'],car=new T3.Group();sc.add(car);var panels=[];
  function art(x,w,h,k){
    x.fillStyle='#050506';x.fillRect(0,0,w,h);x.strokeStyle='#8B8B93';x.lineWidth=9;
    [[30,30,1,1],[w-30,30,-1,1],[30,h-30,1,-1],[w-30,h-30,-1,-1]].forEach(function(c){x.beginPath();x.moveTo(c[0],c[1]+c[3]*34);x.lineTo(c[0],c[1]);x.lineTo(c[0]+c[2]*34,c[1]);x.stroke()});
    
    x.textBaseline='alphabetic';
    if(k===0){x.fillStyle='#8B8B93';x.font='400 127px '+SANS;x.font='400 200px '+SANS;x.fillText('Built to',64,270);x.fillStyle='#fff';x.fillText('compete.',64,450)}
    if(k===1){x.strokeStyle='#fff';x.lineWidth=9;for(var i=0;i<3;i++){var X=90+i*250;x.strokeRect(X,170,200,120);x.beginPath();x.moveTo(X,330+i*8);x.lineTo(X+200,330+i*8);x.stroke()}x.fillStyle='#fff';x.font='400 150px '+SANS;x.fillText('Switch the car.',64,560)}
    if(k===2){x.strokeStyle='#8B8B93';x.lineWidth=9;for(var r=0;r<2;r++)for(var c=0;c<4;c++){x.strokeRect(70+c*180,150+r*150,130,120)}x.fillStyle='#fff';x.font='400 150px '+SANS;x.fillText('The people.',64,560)}
    if(k===3){x.strokeStyle='#8B8B93';x.lineWidth=9;for(var r=0;r<2;r++)for(var c=0;c<3;c++){x.strokeRect(70+c*240,150+r*130,200,90)}x.fillStyle='#fff';x.font='400 150px '+SANS;x.fillText('Our partners.',64,560)}
    if(k===4){x.strokeStyle='#fff';x.lineWidth=9;x.strokeRect(70,140,330,350);x.fillStyle='#8B8B93';for(var i=0;i<9;i++)x.fillRect(100,175+i*34,i%3?250:170,12);x.fillStyle='#fff';x.font='400 170px '+SANS;x.fillText('Sponsor',440,310);x.fillText('us.',440,460)}
  }
  names.forEach(function(n,k){
    var g=new T3.Group(),slab=solid(new T3.BoxGeometry(2.4,1.5,.06),0xffffff,0x050506);g.add(slab);
    var tx=cvTex(1024,640,function(x,w,h){art(x,w,h,k)}),p=plane(2.34,1.46,tx);p.position.z=.035;g.add(p);
    var a=k/5*Math.PI*2;g.position.set(Math.sin(a)*2.7,0,Math.cos(a)*2.7);g.rotation.y=a;car.add(g);panels.push(g);
  });
  car.rotation.y=0;sc.add(grid(-1,9,36));
  var st={a:0},tl=A.timeline({autoplay:false,loop:true});v.anims.push(tl);
  for(var i=0;i<5;i++)tl.add({targets:st,a:[i*72,(i+1)*72],duration:1700,easing:'easeInOutQuart',delay:i?600:900});
  v.api={panels:panels,car:car};
  v.tick=function(t){car.rotation.y=-st.a*Math.PI/180+v.dy;sc.rotation.x=.14+v.dp;sc.position.y=Math.sin(t*.8)*.04};
}

/* ---- Overture: a 3D Gantt, planned against actual, with a day marker sweeping across ---- */
function sceneOV(v){
  var sc=v.root;v.cam.position.set(1.4,3.8,6.2);v.cam.lookAt(.3,0,0);
  var rows=[[0,4,3.2],[1,3.4,3],[2,3.2,2.4],[3.5,3,2.9],[5,2.6,1.6],[6.5,2.2,2.2]],pl=[],ac=[];
  rows.forEach(function(r,i){
    var z=-1.3+i*.52,g=new T3.BoxGeometry(r[1],.1,.34);g.translate(r[1]/2,0,0);
    var p=new T3.LineSegments(new T3.EdgesGeometry(g),new T3.LineBasicMaterial({color:0x8b8b93}));p.position.set(-3+r[0]*.5,.05,z);sc.add(p);pl.push(p);
    var g2=new T3.BoxGeometry(r[2],.16,.22);g2.translate(r[2]/2,0,0);
    var a=solid(g2,0xffffff,0xffffff);a.position.set(-3+r[0]*.5,.08,z);a.scale.x=.001;sc.add(a);ac.push(a);
  });
  var tw=[];for(var i=0;i<4;i++){var b=bar(.34,.34,0x0f0f12);b.position.set(4.2+i*.5,-.02,-1.2+i*.2);b.scale.y=.001;var ed=new T3.LineSegments(new T3.EdgesGeometry(new T3.BoxGeometry(.34,1.5,.34)),new T3.LineBasicMaterial({color:0x3f3f46}));ed.position.set(4.2+i*.5,.73,-1.2+i*.2);sc.add(ed);sc.add(b);tw.push(b)}
  var today=solid(new T3.BoxGeometry(.01,1.2,3.4),0xffffff,null,true);today.position.set(-3,.6,.2);sc.add(today);
  var lb=label('TODAY',.18,'#FFFFFF');lb.position.set(0,.8,1.9);today.add(lb);
  var l2=label('PLANNED',.16,'#8B8B93'),l3=label('ACTUAL',.16,'#FFFFFF'),l4=label('SPONSORS',.16,'#8B8B93');l2.position.set(1.5,.2,2.3);l3.position.set(3.2,.2,2.3);l4.position.set(4.9,1.7,-.7);[l2,l3,l4].forEach(function(l){sc.add(l)});
  sc.add(grid(-.02,12,48));
  var tgt=[3.5,3.0,4.2,2.3].map(function(x){return x*.33});
  function reset(){ac.forEach(function(a){a.scale.x=.001});tw.forEach(function(t){t.scale.y=.001});today.position.x=-3}
  var tl=tlLoop(v,reset);
  tl.add({targets:pl.map(function(p){return p.scale}),x:[.001,1],delay:A.stagger(120),duration:700,easing:'easeOutExpo'})
    .add({targets:ac.map(function(a){return a.scale}),x:[.001,1],delay:A.stagger(160),duration:900,easing:'easeInOutCubic'},'-=300')
    .add({targets:today.position,x:[-3,3.2],duration:2600,easing:'easeInOutSine'},'-=1100')
    .add({targets:tw.map(function(t){return t.scale}),y:[.001,1.2],delay:A.stagger(140),duration:900,easing:'easeOutBack'},'-=1800')
    .add({targets:{x:0},x:1,duration:1500})
    .add({targets:ac.map(function(a){return a.scale}).concat(tw.map(function(t){return t.scale})),x:.001,duration:500,easing:'easeInQuad'});
  v.api={ac:ac,tw:tw,today:today,rows:rows};
  sc.position.x=-.95;v.tick=function(t){sc.rotation.y=Math.sin(t*.28)*.25-.15+v.dy;sc.rotation.x=v.dp};
}

/* ---- Scrub: four boards, a display, a wheel that really spins ---- */
function sceneSC(v){
  var sc=v.root;v.cam.position.set(0,1.1,3.9);v.cam.lookAt(0,.2,0);
  var W=1.16,D=1,H=.03,plates=[];
  [0x8b8b93,0x8b8b93,0x8b8b93,0xffffff].forEach(function(col,i){var p=solid(new T3.BoxGeometry(W,H,D),col,0x050506,i===3);sc.add(p);plates.push(p)});
  var top=plates[3];
  var scr=solid(new T3.BoxGeometry(W*.88,.004,D*.46),0xffffff,0x0a0a0c);scr.position.set(0,H/2+.004,-D*.24);top.add(scr);
  var pr=new T3.Mesh(new T3.BoxGeometry(W*.6,.003,.012),new T3.MeshBasicMaterial({color:0x3f3f46}));pr.position.set(0,H/2+.012,-D*.09);top.add(pr);
  var bar2=new T3.Mesh(new T3.BoxGeometry(.3,.004,.016),new T3.MeshBasicMaterial({color:0xffffff}));bar2.position.set(-W*.15,H/2+.014,-D*.09);top.add(bar2);
  var wheel=new T3.Group();wheel.position.set(0,H/2+.02,D*.25);top.add(wheel);
  wheel.add(solid(new T3.CylinderGeometry(.21,.21,.04,48),0x8b8b93,0x050506));
  wheel.add(solid(new T3.CylinderGeometry(.08,.08,.046,32),0x8b8b93,0x0a0a0c));
  var mk=solid(new T3.BoxGeometry(.035,.046,.1),0xffffff,0xffffff);mk.position.set(0,0,-.165);wheel.add(mk);
  var lb=label('HAPTIC WHEEL',.09,'#D4D4D8');lb.position.set(.55,.12,.45);top.add(lb);
  sc.add(grid(-.16,3,18));
  var ex={v:0},wh={a:0};
  function lay(){plates.forEach(function(p,i){p.position.y=i*(.07+.2*ex.v)})}lay();
  var tl=A.timeline({autoplay:false,loop:true});v.anims.push(tl);
  tl.add({targets:ex,v:[0,1],duration:2200,easing:'easeInOutQuart',update:lay},0).add({targets:ex,v:[1,0],duration:2200,easing:'easeInOutQuart',update:lay},'+=1800');
  v.anims.push(A({targets:wh,a:[{value:Math.PI*6,duration:2800,easing:'easeOutExpo'},{value:Math.PI*2,duration:2200,easing:'easeInOutQuart',delay:500},{value:Math.PI*8,duration:2400,easing:'easeInOutCubic',delay:300}],loop:true,autoplay:false}));
  var yaw=-.7;
  v.api={plates:plates,wheel:wheel,wh:wh,ex:ex};
  v.tick=function(t,dt){yaw+=dt*.32;sc.rotation.y=yaw+v.dy;sc.rotation.x=.12+v.dp;wheel.rotation.y=wh.a;bar2.scale.x=.4+.6*((Math.sin(t*1.2)+1)/2)};
}

function objSystem(v){
  var sc=v.root;v.cam.position.set(2.6,2.2,5);v.cam.lookAt(0,.35,0);
  var P=[[-1.15,0,0],[1.15,0,0],[0,0,1.25],[0,1.05,.4]];
  var lm=new T3.LineBasicMaterial({color:0x8b8b93,transparent:true,opacity:0});
  [[0,2],[1,2],[2,3],[0,3],[1,3]].forEach(function(e){sc.add(new T3.Line(new T3.BufferGeometry().setFromPoints([new T3.Vector3().fromArray(P[e[0]]),new T3.Vector3().fromArray(P[e[1]])]),lm))});
  var bs=P.map(function(p,i){var b=solid(new T3.BoxGeometry(.95,.56,.95),i===3?0xffffff:0x8b8b93,0x050506);b.userData.p=p;sc.add(b);return b});
  v.tick=function(t){var c=(t%6)/6,ks=0;bs.forEach(function(b,i){var k=eo(clamp((c-.03-i*.06)/.14,0,1))*(1-clamp((c-.92)/.07,0,1)),p=b.userData.p;b.position.set(p[0],p[1]+(1-k)*1.1,p[2]);b.rotation.y=(1-k)*1.6;b.visible=k>.01;ks+=k});lm.opacity=clamp(ks/4,0,1)*.9;sc.rotation.y=t*.22};
}
function objCap(v){
  var sc=v.root;v.cam.position.set(0,1.7,4.8);v.cam.lookAt(0,0,0);
  var cap=new T3.Group();
  var skull=solid(new T3.CylinderGeometry(.55,.62,.45,16,1,true),0x8b8b93,0x050506);cap.add(skull);
  var board=solid(new T3.BoxGeometry(1.7,.06,1.7),0xffffff,0x050506);board.position.y=.25;board.rotation.y=Math.PI/4;cap.add(board);
  var knob=solid(new T3.CylinderGeometry(.07,.07,.05,8),0xffffff,0x050506);knob.position.y=.3;cap.add(knob);
  var tas=new T3.Group();tas.position.set(0,.29,1.18);var cord=solid(new T3.CylinderGeometry(.015,.015,.55,4),0xffffff,0x050506);cord.position.y=-.27;tas.add(cord);
  var end=solid(new T3.BoxGeometry(.1,.16,.1),0xffffff,0x050506);end.position.y=-.6;tas.add(end);cap.add(tas);sc.add(cap);
  v.tick=function(t){var b=Math.abs(Math.sin(t*1.5));cap.position.y=b*.22;cap.rotation.z=Math.sin(t*1.5)*.05;tas.rotation.x=Math.sin(t*3)*.35;cap.rotation.y=t*.35};
}
function objCar(v){
  var sc=v.root;v.cam.position.set(2.6,1.9,4.6);v.cam.lookAt(0,.2,0);
  var car=new T3.Group();
  var body=solid(new T3.BoxGeometry(2.6,.32,.9),0x52525b,0x050506);body.position.y=.25;car.add(body);
  var nose=solid(new T3.BoxGeometry(.9,.16,.36),0x52525b,0x050506);nose.position.set(1.65,.2,0);car.add(nose);
  var wing=solid(new T3.BoxGeometry(.2,.06,1.3),0x52525b,0x050506);wing.position.set(-1.3,.62,0);car.add(wing);
  var ws=[[-.9,.45],[-.9,-.45],[.9,.45],[.9,-.45]].map(function(p){var w=solid(new T3.CylinderGeometry(.24,.24,.16,14),0x52525b,0x050506);w.rotation.x=Math.PI/2;w.position.set(p[0],.24,p[1]);car.add(w);return w});
  sc.add(car);
  var web=new T3.Group(),win=solid(new T3.BoxGeometry(1.7,1.1,.04),0xffffff,0x050506);web.add(win);
  var bar=solid(new T3.BoxGeometry(1.7,.14,.05),0xffffff,0xffffff);bar.position.y=.48;web.add(bar);
  [[-.35,.12,.8,.14],[-.35,-.1,.8,.08],[.45,-.05,.5,.5]].forEach(function(c){var b=solid(new T3.BoxGeometry(c[2],c[3],.05),0xffffff,0x050506);b.position.set(c[0],c[1],.02);web.add(b)});
  web.position.set(.2,1.55,.4);sc.add(web);
  v.tick=function(t){ws.forEach(function(w){w.rotation.y=t*6});car.rotation.y=Math.sin(t*.5)*.25;web.position.y=1.55+Math.sin(t*1.6)*.08;web.rotation.y=Math.sin(t*.5)*.3-.3};
}
/* ---- Process: the manager, two workers, a gate that checks, and me ---- */
function sceneOrch(v){
  var sc=v.root;v.cam.position.set(0,2.2,7.2);v.cam.lookAt(0,0,0);
  var man=solid(new T3.BoxGeometry(.9,.9,.9),0xffffff,0x050506);man.position.set(-3.4,0,0);sc.add(man);
  var w1=solid(new T3.OctahedronGeometry(.42),0xffffff,0x050506),w2=solid(new T3.OctahedronGeometry(.42),0xffffff,0x050506);w1.position.set(-1.5,.9,.5);w2.position.set(-1.5,-.9,-.4);sc.add(w1);sc.add(w2);
  var gate=new T3.Group();gate.position.set(.6,0,0);gate.rotation.y=Math.PI/2;
  gate.add(new T3.LineLoop(new T3.BufferGeometry().setFromPoints(Array.from({length:48},function(_,i){var a=i/48*Math.PI*2;return new T3.Vector3(Math.cos(a)*.95,Math.sin(a)*.95,0)})),new T3.LineBasicMaterial({color:0xffffff})));
  var scan=new T3.Mesh(new T3.PlaneGeometry(1.8,.04),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.0}));gate.add(scan);sc.add(gate);
  var me=solid(new T3.DodecahedronGeometry(.55),0xffffff,0x050506);me.position.set(3.2,0,0);sc.add(me);
  var tags=[['MANAGER',man,-1.15],['WORKER',w1,.95],['WORKER',w2,-1.25],['CHECK',gate,1.15],['ME',me,1.0]];
  tags.forEach(function(t){var l=label(t[0],.19,'#D4D4D8');l.position.copy(t[1].position);l.position.y+=t[2];sc.add(l)});
  sc.add(grid(-1.4,12,36));
  function mkpk(){var m=solid(new T3.BoxGeometry(.13,.13,.13),0xffffff,0xffffff);m.visible=false;sc.add(m);return m}
  var p1=mkpk(),p2=mkpk(),p3=mkpk(),p4=mkpk(),p5=mkpk(),bad=mkpk(),o={a:{t:0},b:{t:0},c:{t:0},d:{t:0},e:{t:0},f:{t:0}};
  var V=function(x,y,z){return new T3.Vector3(x,y,z)};
  var cA=new T3.QuadraticBezierCurve3(man.position.clone(),V(-2.5,1.3,.6),w1.position.clone()),cB=new T3.QuadraticBezierCurve3(man.position.clone(),V(-2.5,-1.3,-.5),w2.position.clone()),
      cC=new T3.QuadraticBezierCurve3(w1.position.clone(),V(-.3,.8,.3),V(.6,0,0)),cD=new T3.QuadraticBezierCurve3(w2.position.clone(),V(-.3,-.8,-.2),V(.6,0,0)),
      cE=new T3.LineCurve3(V(.6,0,0),me.position.clone()),cF=new T3.QuadraticBezierCurve3(V(.6,0,0),V(-1.4,2.2,.2),man.position.clone());
  function run(m,c,k,d,e){return {targets:o[k],t:[0,1],duration:d||800,easing:e||'easeInOutQuad',begin:function(){m.visible=true},update:function(){m.position.copy(c.getPoint(o[k].t))},complete:function(){m.visible=false}}}
  function pulse(g){return {targets:g.scale,x:[1,1.35],y:[1,1.35],z:[1,1.35],duration:240,direction:'alternate',easing:'easeOutQuad'}}
  function reset(){[p1,p2,p3,p4,p5,bad].forEach(function(m){m.visible=false});scan.material.opacity=0;me.userData.fill.material.color.set(0x050506)}
  var tl=tlLoop(v,reset);
  tl.add(pulse(man)).add(run(p1,cA,'a'),'+=0').add(run(p2,cB,'b'),'-=800').add(pulse(w1),'-=60').add(pulse(w2),'-=240')
    .add(run(p3,cC,'c'),'+=100').add(run(p4,cD,'d'),'-=800')
    .add({targets:scan.material,opacity:[0,.9],duration:260,direction:'alternate',easing:'linear'},'-=300')
    .add({targets:scan.position,y:[.9,-.9],duration:520,easing:'linear'},'-=520')
    .add(run(p5,cE,'e',700),'+=0')
    .add({targets:me.userData.fill.material.color,r:[.02,1],g:[.02,1],b:[.02,1],duration:240,easing:'linear'},'-=100')
    .add(pulse(me),'-=240')
    .add({targets:{x:0},x:1,duration:500})
    .add(run(bad,cF,'f',1100,'easeInOutSine'),'+=0')
    .add({targets:{x:0},x:1,duration:900});
  v.post=function(){[[p1,'a'],[p2,'b'],[p3,'c'],[p4,'d'],[p5,'e'],[bad,'f']].forEach(function(a){var q=o[a[1]].t;a[0].visible=q>.001&&q<.999})};
  v.api={pk:[p1,p2,p3,p4,p5,bad],gate:gate,scan:scan,man:man,me:me};
  v.tick=function(t){sc.rotation.y=Math.sin(t*.3)*.28+v.dy;sc.rotation.x=.05+v.dp;w1.rotation.y=t;w2.rotation.y=-t;me.rotation.y=t*.6;man.rotation.y=t*.3};
}

/* ---- zeroBloat: an app screen with a curve you can drag, and the three kinds of card it teaches with ---- */
function sceneZB(v){
  var sc=v.root,S={k:0};v.cam.position.set(0,.5,5.8);v.cam.lookAt(0,0,0);
  var slab=solid(new T3.BoxGeometry(2.9,2,.08),0xffffff,0x050506);slab.position.set(-.55,.05,-.2);sc.add(slab);
  var X0=130,Y0=590,X1=930;
  function pt(){var x=360+S.k*300;return[x,Y0-(x-X0)*.55]}
  var scr=cvTex(1024,700,function(x,w,h){
    x.fillStyle='#0A0A0C';x.fillRect(0,0,w,h);x.textAlign='left';x.textBaseline='alphabetic';
    x.fillStyle='#fff';x.font='400 150px '+SANS;x.fillText('zeroBloat',50,112);
    x.strokeStyle='#8B8B93';x.lineWidth=9;x.beginPath();x.moveTo(X0,170);x.lineTo(X0,Y0);x.lineTo(X1,Y0);x.stroke();
    x.fillStyle='#8B8B93';x.font='400 92px '+MONO;x.fillText('Quantity',640,674);
    var p=pt(),sh=p[1]+(p[0]-X0)*.6;
    x.strokeStyle='#fff';x.lineWidth=14;x.beginPath();x.moveTo(X0+10,Y0-6);x.lineTo(820,Y0-(820-X0)*.55);x.stroke();
    x.setLineDash([26,20]);x.lineWidth=9;x.strokeStyle='#8B8B93';x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0],Y0);x.moveTo(p[0],p[1]);x.lineTo(X0,p[1]);x.stroke();x.setLineDash([]);
    x.strokeStyle='#fff';x.lineWidth=14;x.beginPath();x.moveTo(p[0]-200,p[1]-120);x.lineTo(p[0]+230,p[1]+138);x.stroke();
    x.fillStyle='#fff';x.beginPath();x.arc(p[0],p[1],19,0,7);x.fill();x.font='400 100px '+MONO;x.fillText('D',p[0]+242,p[1]+150);x.fillText('S',832,Y0-(832-X0)*.55);
  });
  var pl=plane(2.8,1.914,scr);pl.position.z=.05;slab.add(pl);
  var grip=new T3.Group();grip.position.z=.09;slab.add(grip);
  function put(){scr.draw();var p=pt();grip.position.x=(p[0]/1024-.5)*2.8;grip.position.y=(.5-p[1]/700)*1.914}
  var cards=['Learn it','Mug it up','Practise it'].map(function(n,i){
    var g=solid(new T3.BoxGeometry(1.15,.42,.05),0xffffff,0x050506),tx=cvTex(512,180,function(x,w,h){x.fillStyle=i===2?'#fff':'#050506';x.fillRect(0,0,w,h);x.fillStyle=i===2?'#000':'#fff';x.font='400 124px '+SANS;x.textAlign='center';x.textBaseline='middle';x.fillText(n,w/2,h/2)}),p=plane(1.11,.38,tx);
    p.position.z=.03;g.add(p);g.position.set(4,.65-i*.6,.35);sc.add(g);return g;
  });
  sc.add(grid(-1.15,8,32));put();
  var tl=tlLoop(v,null);
  tl.add({targets:cards.map(function(c){return c.position}),x:[4,1.35],delay:A.stagger(160),duration:900,easing:'easeOutExpo'})
    .add({targets:S,k:[0,1],duration:1700,easing:'easeInOutSine',update:put},500)
    .add({targets:S,k:[1,.35],duration:1500,easing:'easeInOutSine',update:put});
  v.post=put;v.api={grip:grip,cards:cards};
  v.tick=function(t){sc.rotation.y=Math.sin(t*.4)*.14-.08+v.dy;sc.rotation.x=.04+v.dp;cards.forEach(function(c,i){c.position.z=.35+Math.sin(t*1.1+i)*.05})};
}

/* ---- Iron Curtain: a globe, two capitals, and a phone line between them that someone else is listening to ---- */
function sceneIC(v){
  var sc=v.root,o={l:0,tap:0,p:0};v.cam.position.set(0,.8,5.4);v.cam.lookAt(0,0,0);
  var R0=1.35,gl=new T3.Group();sc.add(gl);
  gl.add(new T3.Mesh(new T3.SphereGeometry(R0*.985,40,28),litMat(0x050506)));
  for(var i=-3;i<=3;i++){var a=i*Math.PI/8,c=circ(Math.cos(a)*R0,72,0x8b8b93,.55);c.position.y=Math.sin(a)*R0;gl.add(c)}
  for(i=0;i<6;i++){var m=circ(R0,72,0x8b8b93,.55);m.rotation.z=Math.PI/2;m.rotation.order='YXZ';m.rotation.y=i*Math.PI/6;gl.add(m)}
  function at(lat,lon,r){var a=lat*Math.PI/180,b=lon*Math.PI/180;return new T3.Vector3(Math.cos(a)*Math.sin(b)*r,Math.sin(a)*r,Math.cos(a)*Math.cos(b)*r)}
  function pin(lat,lon,name){var p=at(lat,lon,R0),g=solid(new T3.BoxGeometry(.13,.13,.13),0xffffff,0xffffff);g.position.copy(p);g.lookAt(0,0,0);gl.add(g);if(name){var l=label(name,.2,'#FFFFFF');l.position.copy(at(lat+13,lon,R0*1.14));gl.add(l)}return g}
  var w=pin(34,-52,'WASHINGTON'),k=pin(40,48,'MOSCOW'),t3=pin(-8,4,'LISTENING IN');
  var cv=new T3.CubicBezierCurve3(at(34,-52,R0),at(52,-28,R0*1.55),at(54,24,R0*1.55),at(40,48,R0)),pts=cv.getPoints(80),geo=new T3.BufferGeometry().setFromPoints(pts),line=new T3.Line(geo,new T3.LineBasicMaterial({color:0xffffff}));gl.add(line);
  var mid=cv.getPoint(.5),tapL=new T3.Line(new T3.BufferGeometry().setFromPoints([at(-8,4,R0),at(14,3,R0*1.25),mid]),new T3.LineDashedMaterial({color:0xffffff,dashSize:.07,gapSize:.05}));tapL.computeLineDistances();gl.add(tapL);
  var msg=solid(new T3.BoxGeometry(.11,.11,.11),0xffffff,0xffffff);gl.add(msg);
  function put(){geo.setDrawRange(0,Math.max(1,Math.round(o.l*81)));tapL.visible=o.tap>.5;t3.visible=o.tap>.3;msg.visible=o.l>.98;msg.position.copy(cv.getPoint(o.p))}
  put();sc.add(grid(-1.6,8,32));
  var tl=tlLoop(v,null);
  tl.add({targets:o,l:[0,1],duration:1100,easing:'easeInOutSine',update:put}).add({targets:o,p:[0,1],duration:1300,easing:'easeInOutSine',update:put}).add({targets:o,tap:[0,1],duration:300,easing:'linear',update:put},'-=900').add({targets:o,p:[1,0],duration:1500,easing:'easeInOutSine',update:put});
  v.post=put;v.api={w:w,k:k,msg:msg,tap:t3};
  v.tick=function(t){gl.rotation.y=Math.sin(t*.35)*.22+v.dy;gl.rotation.x=.12+v.dp};
}
