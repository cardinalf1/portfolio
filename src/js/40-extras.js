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
  var toastEl=$('#toast'),tAn=null;
  function toast(msg,ms){
    toastEl.textContent=msg;if(tAn)tAn.pause();
    tAn=A.timeline({easing:'easeOutExpo'})
      .add({targets:toastEl,opacity:[0,1],translateY:[14,0],translateX:['-50%','-50%'],duration:450})
      .add({targets:toastEl,opacity:[1,0],translateY:[0,-8],translateX:['-50%','-50%'],duration:420,easing:'easeInQuad'},(ms||2200));
  }
  /* copy the email. It happens by itself on the contact scene. Some browsers (iPhone above all) only allow it
     after a tap, so then it waits for the next tap anywhere. The button says Copied only when it really was. */
  var waiting=null,TAPS=['pointerup','touchend','keydown'];
  TOAST=toast;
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
  if(reduce)return;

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
