/* ===================== the pictures: hand drawn pixel art, one small canvas per scene =====================
   Every picture is drawn cell by cell on a small grid (160 x 112 for a project) and shown at a whole number of screen
   pixels per cell, so nothing is ever smeared, turned or blended. There is no 3D library: boxes are drawn in the classic
   2:1 pixel angle (iso), and the race car is a stack of flat slices (carDraw).
   ART[name] = {w,h,draw(g,t,v)}. g is the pen, t is seconds since the scene arrived. v.cur says where the cursor holds the
   picture and what its tag says, so a scene has one cursor and one tag, never two on top of each other. */
var TN=['#000','#1B1B1F','#36363D','#5C5C66','#8B8B93','#C6C6CD','#fff'];
function Pen(x,W,H){
  var g={x:x,W:W,H:H};
  g.r=function(a,b,w,h,c){if(w<=0||h<=0)return;x.fillStyle=TN[c];x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))};
  g.p=function(a,b,c){x.fillStyle=TN[c];x.fillRect(Math.round(a),Math.round(b),1,1)};
  /* outline of a box, square corners or with the corner cells left out */
  g.o=function(a,b,w,h,c,cut){cut=cut?1:0;g.r(a+cut,b,w-2*cut,1,c);g.r(a+cut,b+h-1,w-2*cut,1,c);g.r(a,b+cut,1,h-2*cut,c);g.r(a+w-1,b+cut,1,h-2*cut,c)};
  g.box=function(a,b,w,h,f,e){g.r(a+1,b,w-2,h,f);g.r(a,b+1,w,h-2,f);if(e!=null)g.o(a,b,w,h,e,1)};
  /* a dithered area: n of every 16 cells */
  g.d=function(a,b,w,h,c,n){x.fillStyle=TN[c];a=Math.round(a);b=Math.round(b);for(var j=0;j<h;j++)for(var i=0;i<w;i++)if(BAYER[((b+j)&3)*4+((a+i)&3)]<n)x.fillRect(a+i,b+j,1,1)};
  g.l=function(x0,y0,x1,y1,c,dash,off){
    x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);x.fillStyle=TN[c];
    var dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy,n=0;
    for(;;){if(!dash||((n+(off||0))%(dash*2)+dash*2)%(dash*2)<dash)x.fillRect(x0,y0,1,1);n++;if(x0===x1&&y0===y1)break;var e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
  g.disc=function(cx,cy,r,c,ry){ry=ry||r;x.fillStyle=TN[c];for(var j=-Math.ceil(ry);j<=ry;j++){var k=1-(j*j)/(ry*ry);if(k<0)continue;var w=Math.round(r*Math.sqrt(k));if(w>0||j===0)x.fillRect(Math.round(cx)-w,Math.round(cy)+j,w*2+1,1)}};
  g.poly=function(P,c){
    var y0=1e9,y1=-1e9;P.forEach(function(p){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});x.fillStyle=TN[c];
    for(var y=Math.floor(y0);y<=y1;y++){var X=[],yy=y+.01;for(var i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length];if((a[1]<=yy)!==(b[1]<=yy))X.push(a[0]+(yy-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
      X.sort(function(m,n){return m-n});for(i=0;i+1<X.length;i+=2){var l=Math.round(X[i]),r=Math.round(X[i+1]);if(r>=l)x.fillRect(l,y,r-l+1,1)}}};
  /* sprite: rows of tone numbers, '.' is empty */
  g.s=function(rows,a,b,flip){a=Math.round(a);b=Math.round(b);for(var j=0;j<rows.length;j++)for(var i=0,n=rows[j].length;i<n;i++){var c=rows[j][flip?n-1-i:i];if(c!=='.'){x.fillStyle=TN[c];x.fillRect(a+i,b+j,1,1)}}};
  /* words: one font pixel is one cell (or k cells). al: 0 left, .5 centre, 1 right. Letters are 5 tall, y is their top */
  g.w=function(s){return word(s).w};
  g.t=function(s,a,b,c,k,al){var m=word(s);k=k||1;a=Math.round(a-(al||0)*m.w*k);b=Math.round(b);x.fillStyle=TN[c];for(var i=0;i<m.c.length;i+=2)x.fillRect(a+m.c[i]*k,b+m.c[i+1]*k,k,k)};
  /* 2:1 angle. X runs down to the right, Y down to the left, Z up */
  g.i=function(X,Y,Z){return[g.ox+(X-Y),g.oy+(X+Y)/2-Z]};
  g.iso=function(X,Y,Z,w,d,h,t,l,r,e){
    var a=g.i(X,Y,Z+h),b=g.i(X+w,Y,Z+h),c=g.i(X+w,Y+d,Z+h),f=g.i(X,Y+d,Z+h);
    g.poly([f,c,[c[0],c[1]+h],[f[0],f[1]+h]],l);g.poly([c,b,[b[0],b[1]+h],[c[0],c[1]+h]],r);g.poly([a,b,c,f],t);
    if(e!=null){g.l(f[0],f[1],c[0],c[1],e);g.l(c[0],c[1],b[0],b[1],e);if(h>2)g.l(c[0],c[1],c[0],c[1]+h,e)}};
  g.wire=function(X,Y,Z,w,d,h,c,dash,off){
    var P=[g.i(X,Y,Z+h),g.i(X+w,Y,Z+h),g.i(X+w,Y+d,Z+h),g.i(X,Y+d,Z+h)];
    for(var i=0;i<4;i++){var q=P[(i+1)%4];g.l(P[i][0],P[i][1],q[0],q[1],c,dash,off)}
    if(h)[1,2,3].forEach(function(i){g.l(P[i][0],P[i][1],P[i][0],P[i][1]+h,c,dash,off)});
    if(h){var o=function(i){return[P[i][0],P[i][1]+h]};g.l(o(3)[0],o(3)[1],o(2)[0],o(2)[1],c,dash,off);g.l(o(2)[0],o(2)[1],o(1)[0],o(1)[1],c,dash,off)}};
  return g;
}
/* the cells of a word in the small font, no grey edges */
var WORDC={},wcv=null;
function word(s){
  if(WORDC[s])return WORDC[s];
  if(!wcv){wcv=document.createElement('canvas');wcv.width=220;wcv.height=16}
  var x=wcv.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,220,16);x.font='8px Tiny5';x.textBaseline='alphabetic';x.fillStyle='#000';x.fillText(s,1,10);
  var d=x.getImageData(0,0,220,16).data,c=[],w=0;for(var j=0;j<16;j++)for(var i=0;i<220;i++)if(d[(j*220+i)*4+3]>127){c.push(i-1,j-5);if(i>w)w=i}
  var o={c:c,w:w};if(!document.fonts||document.fonts.check('8px Tiny5'))WORDC[s]=o;return o;
}
/* a window: title bar, three squares, a hard shadow */
function win(g,x,y,w,h,name){
  g.r(x+3,y+3,w,h,1);g.r(x,y,w,h,5);g.r(x+1,y+10,w-2,h-11,0);g.r(x,y,w,1,6);
  for(var i=0;i<3;i++)g.r(x+w-5-i*5,y+3,3,3,i?3:0);
  g.t(name,x+4,y+3,0);
}
function seq(t,a,b){return clamp((t-a)/(b-a),0,1)}
function burst(g,cx,cy,t,n,v){
  if(t<0||t>1.3)return;var s=17;function r(){s=(s*16807)%2147483647;return s/2147483647}
  for(var i=0;i<n;i++){var vx=(r()*2-1)*v,vy=-(.4+r())*v,c=r()<.6?6:4,X=cx+vx*t,Y=cy+vy*t+v*1.5*t*t;if(t>.9&&i%2)continue;g.r(X,Y,i%3?1:2,i%3?1:2,c)}
}
var BOT=[
'.......6........',
'.......4........',
'..555555555555..',
'.56666666666664.',
'.56000000000064.',
'.560EE0000EE064.',
'.560EE0000EE064.',
'.56000000000064.',
'.56000MMMM00064.',
'.56666666666664.',
'..444444444444..',
'....3......3....',
'..566666666664..',
'.5.6666666664.4.',
'.5.6660066664.4.',
'.3.6666666664.3.',
'...55......44...'];
function bot(g,x,y,t,up){
  var bl=(t%3.1)<.12,m=Math.floor(t*6)%2;
  g.s(BOT.map(function(r,i){r=r.replace(/E/g,bl?(i===6?'6':'0'):'6').replace(/M/g,up&&m?'6':'3');return r}),x,y);
}
var ME=[
'....2222....',
'...222222...',
'..22222222..',
'..25555552..',
'..55055055..',
'..55555555..',
'...553355...',
'....5555....',
'..66666666..',
'.6666666666.',
'.6666666666.',
'.6.666666.6.',
'.6.666666.6.',
'.5.666666.5.',
'...333333...',
'...33..33...',
'...33..33...',
'..222..222..'];

/* ---- the race car, as 18 flat slices. Turning it means turning every slice, so it can face any way and stay pixel art ---- */
var CAR=null;
function carMake(){
  var L=88,B=40,Z=19,S=[];
  function at(x,y,z){
    var a=Math.abs(y),q;
    /* wheels */
    q=(x-23)*(x-23)+(z-6)*(z-6);if(a>=11&&a<=17&&q<=36)return q<6&&a>=16?6:q<=16&&a>=16?2:3;
    q=(x+26)*(x+26)+(z-7)*(z-7);if(a>=10&&a<=18&&q<=49)return q<7&&a>=17?6:q<=20&&a>=17?2:3;
    /* front wing */
    if(x>=35&&x<=41&&a<=17&&z>=1&&z<=2)return x>39?6:5;
    if(x>=34&&x<=41&&a>=16&&a<=17&&z<=6)return 5;
    /* rear wing */
    if(x>=-41&&x<=-35&&a<=13&&z>=15&&z<=17)return z===17?6:4;
    if(x>=-42&&x<=-34&&a>=13&&a<=14&&z>=6&&z<=18)return 5;
    if(x>=-39&&x<=-36&&a<=1&&z>=6&&z<15)return 3;
    /* helmet */
    q=(x-4)*(x-4)+y*y+(z-12)*(z-12);if(q<=11)return z===12&&x>=6?0:6;
    /* cockpit hole */
    if(x>-2&&x<11&&a<=3&&z>=9)return z===9?0:null;
    /* nose, body, engine cover */
    if(x>=12&&x<=39&&a<=1.5+(39-x)*.13&&z>=3&&z<=4.5+(39-x)*.19)return a<=.6?2:6;
    if(x>=-8&&x<12&&a<=5.6&&z>=3&&z<=10)return a<=.6&&z===10?2:6;
    if(x>=-34&&x<-2&&a<=1.2+(x+34)*.13&&z>=3&&z<=7+(x+34)*.3)return x>-4&&z>12?0:a<=.6?2:6;
    /* side pods */
    if(x>=-22&&x<=3&&a>5&&a<=12-(x<-10?(-10-x)*.42:0)&&z>=2&&z<=8-(x<-12?(-12-x)*.2:0))return x>1?0:5;
    if(x>=-30&&x<=17&&a<=10&&z>=1&&z<=2)return 3;
    /* wheel arms */
    if((Math.abs(x-23)<1||Math.abs(x+26)<1)&&a<12&&z===6)return 3;
    return null;
  }
  for(var z=0;z<Z;z++){var a=new Int8Array(L*B);for(var j=0;j<B;j++)for(var i=0;i<L;i++){var c=at(i-L/2+.5,j-B/2+.5,z);a[j*L+i]=c==null?-1:c}S.push(a)}
  /* light comes from above: a cell with something on top of it is a side, and sides are a step darker */
  for(z=0;z<Z-1;z++)for(i=0;i<L*B;i++)if(S[z][i]>2&&S[z+1][i]>=0)S[z][i]=-10-S[z][i];
  CAR={L:L,B:B,Z:Z,S:S};
}
function carDraw(g,cx,cy,an,k){
  if(!CAR)carMake();var c=Math.cos(an),s=Math.sin(an),L=CAR.L,B=CAR.B,R0=Math.ceil(48*k),sq=.52,H=Math.ceil(R0*sq),x=g.x,up=Math.ceil(k*1.05);
  /* which long side faces the viewer decides how bright the sides are */
  var side=Math.abs(c)>.7?1:2;
  /* shadow */
  for(var z=-1;z<CAR.Z;z++){
    var A=z<0?CAR.S[1]:CAR.S[z];
    for(var u=0;u<(z<0?1:up);u++){
      var oy=Math.round(cy-Math.max(0,z)*k)-u,last=-1,run=0;
      for(var Y=-H;Y<=H;Y++){last=-1;run=0;for(var X=-R0;X<=R0+1;X++){
        var wx=X/k,wy=Y/sq/k,i=Math.floor(wx*c+wy*s+L/2),j=Math.floor(-wx*s+wy*c+B/2),v=-1;
        if(X<=R0&&i>=0&&j>=0&&i<L&&j<B){v=A[j*L+i];if(v<=-10)v=Math.max(1,-10-v-side);if(z<0&&v>=0)v=1}
        if(v!==last){if(last>=0&&run){x.fillStyle=TN[last];x.fillRect(Math.round(cx)+X-run,oy+Y+(z<0?2:0),run,1)}last=v;run=0}run++}}
    }
  }
}

/* ---- the globe ---- */
var LAND=[[78,-95,-20,95,105],[72,-125,-75,-55,-22,54,58,75,150],[66,-165,-85,-75,-62,-53,-35,-22,-15,12,30,32,180],[60,-165,-95,-78,-65,-47,-43,5,12,15,18,22,165],[54,-130,-80,-78,-58,-9,0,8,140,156,160],[48,-124,-56,-3,140],[42,-124,-70,-9,3,11,16,20,28,30,132,141,145],[36,-122,-76,-7,-1,26,120,127,129,136,140],[30,-115,-82,-10,33,35,121],[24,-111,-98,-82,-78,-16,36,39,57,69,92,98,118],[18,-103,-89,-75,-69,-16,38,43,55,73,84,95,109,120,123],[12,-88,-84,-76,-62,-17,43,45,50,76,80,99,109,122,125],[6,-78,-53,-10,47,79,82,100,103,115,118],[0,-80,-50,9,43,99,104,110,118,120,123],[-6,-80,-36,12,39,105,110,134,146],[-12,-77,-38,14,40,49,51,131,136,142,144],[-18,-70,-40,12,37,44,49,123,146],[-24,-70,-44,14,35,44,47,114,151],[-30,-71,-50,16,31,115,153],[-36,-73,-57,18,24,137,150,174,177],[-42,-74,-64,146,148,171,174],[-48,-75,-66],[-54,-72,-67],[-72,-180,180],[-78,-180,180]],LMAP=null;
function landAt(la,lo){
  if(!LMAP){LMAP={};LAND.forEach(function(r){var a=new Uint8Array(120);for(var i=1;i<r.length;i+=2)for(var l=r[i];l<=r[i+1];l+=1.5)a[((Math.floor((l+180)/3))%120+120)%120]=1;LMAP[r[0]]=a})}
  var m=LMAP[Math.round(la/6)*6];return m?m[((Math.floor((lo+180)/3))%120+120)%120]:0;
}
function globePt(cx,cy,R0,la,lo,lo0,up){var a=la*Math.PI/180,o=(lo-lo0)*Math.PI/180,ti=.42,x=Math.cos(a)*Math.sin(o),y=Math.sin(a),z=Math.cos(a)*Math.cos(o),y2=y*Math.cos(ti)-z*Math.sin(ti),z2=y*Math.sin(ti)+z*Math.cos(ti);up=up||1;return[cx+x*R0*up,cy-y2*R0*up,z2]}

var ART={};
/* zeroBloat: a school monitor. The demand line is dragged and the answer moves with it. Three tabs: learn, mug up, practise */
ART.zerobloat={w:160,h:112,draw:function(g,t,v){
  /* desk */
  g.r(0,101,160,1,5);g.r(0,102,160,2,2);g.d(6,104,148,4,2,6);
  g.r(66,82,28,12,3);g.r(66,82,28,3,2);g.r(90,85,4,9,2);g.box(52,94,56,7,5);g.r(53,99,54,2,3);
  /* monitor */
  g.box(12,0,136,83,5);g.r(13,0,134,1,6);g.r(12,1,1,81,6);g.r(13,80,134,2,3);g.r(146,2,2,79,4);
  g.r(17,5,126,70,0);g.o(16,4,128,72,3);g.r(138,78,3,2,6);
  /* page */
  g.t('zeroBloat',21,9,6);g.r(58,11,80,1,2);
  /* graph */
  var x0=24,y0=68,w=62,h=48;g.d(x0+2,y0-h+2,w-4,h-4,2,2);
  g.r(x0,y0-h,1,h+1,5);g.r(x0,y0,w,1,5);g.p(x0-1,y0-h+1,5);g.p(x0+1,y0-h+1,5);g.p(x0+w-2,y0-1,5);g.p(x0+w-2,y0+1,5);
  var s=Math.round((Math.sin(t*1.15-1.2)*.5+.5)*16);
  g.l(x0+6,y0-6,x0+52,y0-42,4);g.l(x0+7,y0-6,x0+53,y0-42,4);g.t('S',x0+55,y0-46,4);
  g.l(x0+4,y0-42,x0+44,y0-10,2,2);                         /* where the line was */
  g.l(x0+4+s,y0-42,x0+44+s,y0-10,6);g.l(x0+5+s,y0-42,x0+45+s,y0-10,6);
  /* the crossing */
  var m1=36/46,m2=32/40,X=(42+m2*(4+s)-6+m1*6)/(m1+m2),Y=6+m1*(X-6);
  g.l(x0+1,y0-Y,x0+X,y0-Y,5,1);g.l(x0+X,y0-1,x0+X,y0-Y,5,1);g.disc(x0+X,y0-Y,2,6);g.p(x0+X,y0-Y,0);
  g.box(x0+42+s,y0-12,6,6,0,6);
  /* tabs */
  var k=Math.floor(t/1.7)%3,N=['Learn it','Mug it up','Practise it'];
  N.forEach(function(n,i){var y=20+i*17,on=i===k;g.box(92,y,48,14,on?6:0,on?6:3);g.t(n,96,y+5,on?0:5)});
  /* books and a mug */
  g.box(14,94,34,7,3);g.r(15,94,32,1,5);g.r(18,96,3,4,5);g.box(17,87,29,7,5);g.r(18,87,27,1,6);g.r(38,89,3,4,2);
  g.box(120,89,15,12,6);g.r(131,90,3,10,4);g.o(134,91,6,7,5,1);g.r(122,90,9,1,2);
  for(var i=0;i<2;i++){var f=(t*.8+i*.5)%1;g.p(125+i*4+Math.round(Math.sin(t*3+i*2)),87-f*8,f<.6?4:2);g.p(125+i*4+Math.round(Math.sin(t*3+i*2+1)),85-f*8,f<.6?3:1)}
  v.cur={x:x0+47+s,y:y0-8,label:'DRAGGING THE CURVE'};
}};
/* Blackbook: a laptop, one question. The cursor works it out, then picks C */
ART.blackbook={w:160,h:112,draw:function(g,t,v){
  t%=8.5;
  g.box(16,0,128,82,4);g.r(17,0,126,1,6);g.r(16,1,1,80,5);g.r(20,4,120,73,0);g.o(19,3,122,75,2);g.p(80,2,0);
  /* deck */
  g.poly([[16,82],[143,82],[158,102],[1,102]],5);g.l(16,82,143,82,2);
  for(var r=0;r<4;r++)for(var c=0;c<14;c++){var y=85+r*3,o=(r*3+3)*.62,a=22-o,b=138+o,kw=(b-a)/14;if(r===3&&c>3&&c<10){if(c===4)g.r(a+4*kw,y,kw*6-1,2,2);continue}g.r(a+c*kw,y,kw-1.4,2,2)}
  g.poly([[64,98],[95,98],[97,101],[62,101]],4);g.r(1,102,158,3,3);g.r(1,102,158,1,6);g.r(4,105,152,2,2);g.r(70,102,20,1,4);
  /* the page */
  var se=Math.max(0,1864-Math.floor(t));
  g.t('Question 12',25,8,5);g.t(Math.floor(se/60)+':'+pad(se%60),135,8,6,1,1);g.r(24,16,112,1,3);
  g.t('3x + 7 = 22',80,22,6,2,.5);
  var a1=Math.floor(seq(t,1.2,2)*7),a2=Math.floor(seq(t,2.5,3)*5);
  g.t('3x = 15'.slice(0,a1),54,37,4);g.t('x = 5'.slice(0,a2),88,37,5);
  var pick=t>4,O=['A   3','B   7','C   5','D   15'];
  O.forEach(function(s,i){var X=26+(i%2)*56,Y=47+(i>>1)*14,on=pick&&i===2;g.box(X,Y,52,11,on?6:0,on?6:3);g.t(s,X+6,Y+3,on?0:5);if(on){g.l(X+40,Y+5,X+42,Y+7,0);g.l(X+42,Y+7,X+46,Y+3,0)}});
  burst(g,52,64,t-4,26,44);
  v.cur=t<3.4?{x:t<2.2?54+a1*4:88+a2*4,y:43,label:'SOLVING 3x + 7 = 22'}:{x:60,y:67,label:'PICKING C. OBVIOUSLY'};
}};
/* Takt: hold the big key, talk, let go, and the sentence is there without the ums */
ART.takt={w:160,h:112,draw:function(g,t,v){
  t%=8;var dn=t>.7&&t<4.3,q=dn?5:0,i;
  win(g,30,0,127,38,'Any app');
  var S1='Meet me at ten',S2='tomorrow.',n=Math.floor(seq(t,4.5,5.5)*(S1.length+S2.length));
  var a=S1.slice(0,n),b=S2.slice(0,Math.max(0,n-S1.length));
  g.t(a,38,14,6,2);g.t(b,38,25,6,2);
  if(Math.floor(t*2.5)%2||n&&t<5.5){var two=n>S1.length,cx=38+g.w(two?b:a)*2;g.r(cx+3,two?25:14,2,10,5)}
  /* what was said */
  var W=[['um',1],['meet me',0],['at',0],['um',1],['ten',0],['tomorrow',0]],x=68;
  W.forEach(function(w,k){var t0=1+k*.52;if(t<t0){x+=g.w(w[0])+4;return}var ww=g.w(w[0]),cut=w[1]&&t>t0+.35,f=cut?seq(t,t0+.8,t0+1.4):0;if(f<1){var y=46+f*f*16;g.t(w[0],x,y,w[1]?4:5);if(cut)g.r(x-1,y+2,ww+3,1,6)}x+=ww+4});
  /* sound */
  g.r(68,81,88,1,2);
  for(i=0;i<22;i++){var h=dn?Math.abs(Math.sin(i*1.7+t*9)*Math.cos(i*.6-t*5))*(1-Math.abs(i-10.5)/15)*17+1:0;h=Math.round(h);if(h>0){g.r(68+i*4,81-h,3,h*2+1,h>9?6:h>4?5:4)}else g.r(68+i*4,81,3,1,3)}
  for(i=0;i<3;i++)if(dn){var rr=seq((t*1.6+i/3)%1,0,1);g.t(')',61+rr*4,78,rr<.6?5:3)}
  /* the key */
  g.d(3,102,60,6,2,6);
  g.box(2,100,60,7,2);g.r(3,100,58,1,4);
  var ky=52+q;
  g.poly([[8,ky+4],[55,ky+4],[59,ky+30],[4,ky+30]],4);g.poly([[4,ky+30],[59,ky+30],[60,ky+47-q],[3,ky+47-q]],3);g.poly([[55,ky+4],[59,ky+30],[60,ky+47-q],[56,ky+30]],2);
  g.box(8,ky,48,31,dn?6:5);g.r(9,ky,46,1,6);g.r(9,ky+29,46,2,dn?5:4);g.box(12,ky+3,40,24,dn?6:5,dn?5:4);
  g.t('HOLD',32,ky+10,0,2,.5);
  v.cur=t<4.3||t>7.3?{x:45,y:ky+24,label:dn?(((t-1)%1.56)<.5&&t>1?'SAYING UM':'PRESSING KEY'):'PRESSING KEY'}:{x:47,y:ky+26,label:'LETTING GO'};
}};
/* Iron Curtain: two capitals, one line between them, and somebody listening */
ART.ironcurtain={w:160,h:112,draw:function(g,t,v){
  var cx=80,cy=60,R0=46,lo0=-18+Math.sin(t*.35)*16,x=g.x,i,j;
  for(j=-R0;j<=R0;j++)for(i=-R0;i<=R0;i++){
    var d=i*i+j*j;if(d>R0*R0+20)continue;var nx=i/(R0+.5),ny=-j/(R0+.5),nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny)),ti=.42,y=ny*Math.cos(ti)+nz*Math.sin(ti),z=nz*Math.cos(ti)-ny*Math.sin(ti);
    var la=Math.asin(clamp(y,-1,1))*57.3,lo=lo0+Math.atan2(nx,z)*57.3;lo=((lo+540)%360)-180;
    var li=nx*-.5+ny*.55+nz*.67,b=BAYER[((j&3))*4+(i&3)]/16,c=landAt(la,lo)?(li>.62+b*.25?6:li>.3+b*.3?5:li>.02+b*.25?4:3):(li>.55+b*.4?3:li>.05+b*.35?2:1);
    if(d>R0*R0-60&&nx<0&&ny>-.2)c=Math.max(c,5);
    x.fillStyle=TN[c];x.fillRect(cx+i,cy+j,1,1)}
  /* the line, lifted off the ground */
  var A=[39,-77],B=[56,38],P=[],n=46;
  for(i=0;i<=n;i++){var u=i/n;P.push(globePt(cx,cy,R0,A[0]+(B[0]-A[0])*u+Math.sin(u*3.1416)*14,A[1]+(B[1]-A[1])*u,lo0,1+.2*Math.sin(u*3.1416)))}
  for(i=0;i<n;i++){g.l(P[i][0],P[i][1]+1,P[i+1][0],P[i+1][1]+1,0);g.l(P[i][0],P[i][1]-1,P[i+1][0],P[i+1][1]-1,0)}
  for(i=0;i<n;i++)g.l(P[i][0],P[i][1],P[i+1][0],P[i+1][1],6);
  [0,1].forEach(function(k){var u=(t*.28+k*.5)%1,p=P[Math.floor((k?1-u:u)*n)];g.r(p[0]-3,p[1]-2,7,5,0);g.r(p[0]-2,p[1]-1,5,3,6);g.p(p[0]-1,p[1]-1,3);g.p(p[0],p[1],3);g.p(p[0]+1,p[1]-1,3)});
  /* the capitals */
  function city(p,name,tx,ty,al){var w=g.w(name)+6,X=al?tx-w:tx;g.l(p[0],p[1],al?X+w-4:X+4,ty+9,6);g.box(X,ty,w,10,0,6);g.t(name,X+3,ty+3,6);var b=Math.floor(t*2)%2;g.disc(p[0],p[1],3,0);g.disc(p[0],p[1],2,6);if(b)g.o(p[0]-4,p[1]-4,9,9,6,1)}
  city(P[0],'WASHINGTON',1,16,0);city(P[n],'MOSCOW',159,16,1);
  /* the tap: a clip on the wire, a cable, a tape recorder */
  var m=P[Math.floor(n*.5)];g.r(m[0]-2,m[1]-3,5,7,0);g.r(m[0]-1,m[1]-3,3,7,6);g.r(m[0],m[1]-1,1,3,0);
  var bx=117,by=86;g.l(m[0]+1,m[1]-3,m[0]+22,4,5,2,-Math.floor(t*8));g.l(m[0]+22,4,157,4,5,2,-Math.floor(t*8));g.l(157,4,157,by+8,5,2,-Math.floor(t*8));
  g.box(bx,by,42,25,5);g.r(bx+1,by,40,1,6);g.r(bx+1,by+23,40,2,3);g.r(bx+3,by+3,36,13,0);
  [bx+12,bx+30].forEach(function(X){g.disc(X,by+9,5,4);g.disc(X,by+9,1,0);var a=t*3;for(var k=0;k<3;k++)g.p(X+Math.cos(a+k*2.09)*3,by+9+Math.sin(a+k*2.09)*3,0)});g.r(bx+12,by+14,18,1,4);
  g.t('TAPE',bx+4,by+17,0);if(Math.floor(t*1.5)%2)g.r(bx+34,by+18,4,3,0);
  v.cur={x:m[0]+1,y:m[1]-1,label:'LISTENING IN'};
}};
/* Scrub: a drawing of a player that does not exist yet, so it is shown in pieces on a plan */
ART.scrub={w:160,h:112,draw:function(g,t,v){
  g.ox=80;var o=.5-.5*Math.cos(clamp((t%9)/1.5,0,1)*Math.PI);if(t%9>7.6)o=1-seq(t%9,7.6,8.6);var gap=Math.round(9+o*15),w=38,d=66,i,a;
  g.oy=53;
  /* plan */
  g.wire(-6,-6,-2,w+12,d+12,0,2,1);for(i=0;i<=w;i+=w/2)g.l.apply(g,g.i(i,-6,-2).concat(g.i(i,d+6,-2),[1]));for(i=0;i<=d;i+=22)g.l.apply(g,g.i(-6,i,-2).concat(g.i(w+6,i,-2),[1]));
  /* corner guides */
  [[0,d],[w,d],[w,0]].forEach(function(c){var p=g.i(c[0],c[1],0),q=g.i(c[0],c[1],gap*2+4);g.l(p[0],p[1],q[0],q[1],4,1)});
  /* back */
  g.iso(0,0,0,w,d,4,3,2,1,5);
  g.iso(5,8,4,w-10,24,3,4,3,2,6);
  /* board */
  g.iso(0,0,gap,w,d,2,2,4,3,5);
  for(i=0;i<5;i++){a=g.i(4+i*7,30,gap+2);var b=g.i(4+i*7,60,gap+2);g.l(a[0],a[1],b[0],b[1],3)}
  g.iso(6,34,gap+2,16,16,3,5,3,1,6);g.iso(27,36,gap+2,7,10,2,4,3,1,5);g.iso(8,54,gap+2,9,7,2,4,3,1,5);g.iso(23,54,gap+2,11,6,4,5,4,2,6);g.iso(6,8,gap+2,26,16,1,3,2,1,4);
  /* front */
  g.iso(0,0,gap*2,w,d,4,6,5,3,6);
  var s=[g.i(5,5,gap*2+4),g.i(w-5,5,gap*2+4),g.i(w-5,27,gap*2+4),g.i(5,27,gap*2+4)];g.poly(s,0);
  for(i=0;i<6;i++){var h=2+Math.round(Math.abs(Math.sin(t*3+i*1.3))*12);var p1=g.i(9+i*4,24,gap*2+4),p2=g.i(9+i*4,24-h,gap*2+4);g.l(p1[0],p1[1],p2[0],p2[1],5)}
  var c=g.i(w/2,47,gap*2+4);g.disc(c[0],c[1],19,3,10);g.disc(c[0],c[1],18,5,9);
  var step=Math.floor(t*5),an=step*Math.PI/8;for(i=0;i<16;i++){a=an+i*Math.PI/8;g.p(c[0]+Math.cos(a)*15,c[1]+Math.sin(a)*7.4,i%4?3:0)}
  g.disc(c[0],c[1],7,3,4);g.disc(c[0],c[1]-1,6,6,3);g.r(c[0]+Math.cos(an)*13-1,c[1]+Math.sin(an)*6.4-1,3,2,0);
  /* names */
  g.t('click',30,14-(step%2)*2,step%2?6:4);g.t('click',14,24-(step%2?0:2),step%2?3:5);
  var e=g.i(0,d,gap);g.l(e[0]-1,e[1]+1,5,e[1]+1,4);g.l(5,e[1]+1,5,98,4);g.t('LAYER 02',2,102,5);
  g.t('NOT BUILT YET',158,102,5,1,1);
  var lift=t%9<3.2||t%9>7.6,r=g.i(w,0,gap+1);
  v.cur=lift?{x:r[0]-1,y:r[1],label:'LIFTING LAYER 02'}:{x:c[0]+Math.cos(an)*14,y:c[1]+Math.sin(an)*7,label:'SPINNING WHEEL'};
}};
/* the Cardinal website: the car can be turned around, and there is a button for sponsors */
ART.cardsite={w:160,h:112,draw:function(g,t,v){
  g.r(4,4,156,108,1);g.r(0,0,156,108,5);g.r(0,0,156,1,6);g.r(1,13,154,94,0);
  for(var i=0;i<3;i++)g.r(4+i*6,4,4,4,i?3:0);g.box(24,2,126,9,6);g.t('Team Cardinal',28,4,0);
  g.t('Home',6,18,6);g.r(6,24,15,1,6);g.t('Cars',30,18,4);g.t('Team',52,18,4);g.t('Sponsors',74,18,4);
  /* turntable */
  g.disc(78,68,62,2,21);g.disc(78,67,61,1,20);for(i=0;i<24;i++){var b=t*.7+i*6.283/24;g.p(78+Math.cos(b)*58,67+Math.sin(b)*18.5,i%6?3:6)}
  carDraw(g,78,68,t*.7+.5,1.12);
  var on=(t%5)>3.4;g.box(48,94,60,11,on?6:0,6);g.t('Sponsor us',78,97,on?0:6,1,.5);
  v.cur=on?{x:98,y:101,label:'ASKING FOR MONEY'}:{x:78+Math.cos(t*.7+.5)*46,y:66+Math.sin(t*.7+.5)*22,label:'TURNING THE CAR'};
}};
/* Overture: planned against real, the money, and the chat that is switched off */
ART.overture={w:160,h:112,draw:function(g,t,v){
  win(g,0,0,156,108,'Overture');
  var R1=[['Parts',34,40,46],['Paint',58,34,30],['Budget',46,54,54],['Sponsors',72,44,34]],td=Math.round(92+Math.sin(t*.9)*20),st=Math.round((Math.sin(t*1.6)*.5+.5)*12);
  for(var i=0;i<9;i++)g.r(42+i*13,14,1,3,3);g.r(4,17,148,1,3);
  R1.forEach(function(r,k){var y=21+k*11;g.t(r[0],5,y+2,5);g.o(r[1]+8,y,r[2],7,4);g.d(r[1]+9,y+1,r[2]-2,5,2,8);
    var w=k===2?r[3]-14+st:r[3],pw=Math.min(w,Math.max(0,td-r[1]-8));g.r(r[1]+8,y+2,pw,4,6);g.r(r[1]+8,y+5,pw,1,5)});
  g.r(4,66,148,1,3);
  g.l(td,15,td,65,6,2);g.box(td-11,12,23,8,6);g.t('today',td,14,0,1,.5);
  /* money */
  g.t('Money in',5,71,5);
  [5,8,3,6].forEach(function(n,k){var up=Math.min(n,Math.floor(t*4-k*2));for(var c=0;c<up;c++){var X=16+k*17,Y=100-c*3;g.disc(X,Y+1,6,3,2);g.disc(X,Y,6,c===up-1?6:5,2)}if(up>0)g.r(14+k*17,100-(up-1)*3,5,1,4)});
  /* chat */
  g.r(80,67,1,40,3);g.t('Chat assistant',86,71,5);
  g.box(86,81,36,16,2,4);g.box(88,83,13,12,5);g.r(89,83,11,1,6);g.t('OFF',104,87,5);
  var z=Math.floor(t*1.4)%4;for(i=0;i<z;i++)g.t(i>1?'Z':'z',128+i*7,93-i*5,6-i);
  var dr=t%7<3.8,x2=46+8+54-14+st;
  v.cur=dr?{x:td+1,y:16,label:'DRAGGING TODAY'}:{x:Math.min(x2,td)-1,y:47,label:'STRETCHING BAR'};
}};
/* the small company: a manager, three workers, a belt, a check, and me */
ART.orch={w:160,h:112,draw:function(g,t,v){
  var i,wx=[52,82,112];
  /* manager on a desk */
  g.t('MANAGER',2,2,5);bot(g,8,10,t,1);g.box(2,27,30,4,6);g.r(4,31,3,9,4);g.r(27,31,3,9,4);g.r(2,29,30,2,4);
  /* rail that carries tasks */
  g.r(33,20,94,1,4);g.r(33,21,94,1,2);for(i=0;i<16;i++)g.p(33+((i*6+Math.floor(t*10))%94),20,6);
  wx.forEach(function(x,k){g.r(x+7,22,2,5,2)});
  /* workers at benches */
  wx.forEach(function(x,k){var work=((t*.9+k*1.33)%4)<2.6;bot(g,x,41-(work&&Math.floor(t*7)%2?1:0),t+k*.9,work);g.box(x-3,58,22,4,6);g.r(x-3,60,22,2,4);g.r(x-1,62,2,8,3);g.r(x+15,62,2,8,3);
    if(work&&Math.floor(t*9+k)%3===0){g.p(x+17,54,6);g.p(x+19,52,5);g.p(x+15,51,4)}});
  g.t('WORKERS, ALSO MODELS',158,2,4,1,1);
  /* belt */
  g.box(34,92,92,8,3);g.r(35,92,90,1,5);for(i=0;i<16;i++){var bx=35+((i*6+Math.floor(t*12))%90);g.r(bx,94,2,4,2)}
  g.r(40,100,3,10,3);g.r(116,100,3,10,3);g.r(30,110,130,1,3);
  for(i=0;i<4;i++){var u=((t*12+i*28)%112),X=30+u,ok=X>96;if(X<34||X>118)continue;g.box(X,83,10,9,ok?6:4,ok?6:5);g.r(X+4,83,2,9,ok?5:3);if(ok){g.l(X+2,87,X+4,89,0);g.l(X+4,89,X+8,85,0)}}
  /* check */
  g.box(88,71,31,9,6);g.t('CHECK',104,73,0,1,.5);g.r(93,80,3,12,5);g.r(110,80,3,12,5);if(Math.floor(t*4)%2)g.r(97,84,12,1,6);
  /* me */
  g.t('ME',142,84,6,1,.5);g.s(ME,136,92);if(Math.floor(t*1.2)%3===0){g.l(131,99,133,101,6);g.l(133,101,137,96,6)}
  /* a task on its way: from the desk to a worker */
  var T0=t%3,k=Math.floor(t/3)%3,p=ease(seq(T0,.4,1.9)),X2=30+(wx[k]+4-30)*p,Y2=T0<1.9?12:12+seq(T0,1.9,2.4)*36;
  if(T0<2.6){g.box(X2,Y2,9,9,6,3);g.r(X2+2,Y2+2,5,1,3);g.r(X2+2,Y2+4,5,1,3);g.r(X2+2,Y2+6,3,1,3)}
  v.cur=T0<2.6?{x:X2+6,y:Y2+4,label:'CARRYING TASK'}:{x:wx[k]+10+(30-wx[k])*0,y:52,label:'CARRYING TASK'};
}};
/* first the plan, then the cursors build it */
ART.system={w:132,h:112,draw:function(g,t,v){
  t%=11;g.ox=66;g.oy=43;var i,S=64,out=seq(t,10,10.8);
  g.iso(0,0,-5,S,S,5,1,3,2,5);
  for(i=8;i<S;i+=8){g.l.apply(g,g.i(i,0,0).concat(g.i(i,S,0),[2]));g.l.apply(g,g.i(0,i,0).concat(g.i(S,i,0),[2]))}
  /* X,Y,Z,w,d,h  drawn back to front */
  var Q=[[8,8,0,24,24,30],[12,12,30,16,16,10],[40,8,0,16,24,14],[8,40,0,24,16,18],[12,42,18,8,8,8],[40,40,0,16,16,8],[42,42,8,12,12,8]],O=[0,3,1,5,2,6,4],hold=null;
  Q.forEach(function(q){if(t<8.6&&!out)g.wire(q[0],q[1],q[2],q[3],q[4],q[5],3,2)});
  Q.forEach(function(q,k){var t0=1.1+O.indexOf(k)*.85,u=seq(t,t0,t0+.75);if(u<=0||out>k/8&&out>0)return;var z=Math.round((1-ease(u))*46),fr=u<1;
    if(fr)hold=[q,z];
    g.iso(q[0],q[1],q[2]+z,q[3],q[4],q[5],6,4,2,fr?6:5);
    /* windows and vents, so the blocks look like parts */
    var n=Math.floor(q[5]/6);for(var j=0;j<n;j++){var y=q[2]+z+q[5]-4-j*6;for(var m=4;m<q[3]-2;m+=6){var p=g.i(q[0]+m,q[1]+q[4],y);g.r(p[0],p[1],2,2,(Math.floor(t*2)+m+j+k)%5?2:6)}for(m=4;m<q[4]-2;m+=6){p=g.i(q[0]+q[3],q[1]+q[4]-m,y);g.r(p[0],p[1],2,2,(Math.floor(t*2)+m*2+j+k)%7?1:5)}}
    if(q[3]>=16&&q[5]!==30){var a=g.i(q[0]+q[3]/2,q[1]+q[4]/2,q[2]+z+q[5]);g.disc(a[0],a[1],5,5,2.4);g.disc(a[0],a[1],2,3,1.2)}
  });
  if(t>7.4&&t<10){var tp=g.i(20,20,40);g.r(tp[0],tp[1]-9,1,9,6);g.r(tp[0]-1,tp[1]-11,3,3,Math.floor(t*3)%2?6:3)}
  v.cur=null;
}};
ART.car={w:132,h:104,draw:function(g,t,v){
  var i,s=11;function r(){s=(s*16807)%2147483647;return s/2147483647}
  /* a stage and its lights */
  g.poly([[18,0],[30,0],[74,64],[8,64]],1);g.poly([[102,0],[114,0],[124,64],[58,64]],1);g.box(14,0,20,4,4);g.box(98,0,20,4,4);
  g.disc(66,71,64,3,22);g.disc(66,69,64,2,22);g.disc(66,68,62,1,21);
  carDraw(g,66,68,Math.PI+.3+Math.sin(t*.6)*.38,1.22);
  /* the press */
  for(i=0;i<7;i++){var X=6+i*20;g.box(X-5,97,11,7,3);g.disc(X,94,3,3);g.box(X-2,91,8,5,5);g.r(X+1,92,3,3,0)}
  for(i=0;i<7;i++){var q=r(),u=(t*1.3+q*4)%4;if(u<.22){var x=8+i*20,y=88;g.r(x,y-6,1,13,6);g.r(x-6,y,13,1,6);g.r(x-2,y-2,5,5,6)}}
  v.cur=null;
}};
ART.cap={w:148,h:80,draw:function(g,t,v){
  var b=Math.round(Math.sin(t*1.5)*1.4),i,cx=74,cy=17+b;
  /* books */
  function book(x,y,w,h,c,d){g.box(x,y,w,h,c);g.r(x+1,y,w-2,1,6);g.r(x+1,y+h-1,w-2,1,d);g.r(x+6,y+1,2,h-2,d);g.r(x+10,y+1,1,h-2,d);g.r(x+w-9,y+1,2,h-2,d);g.r(x+22,y+(h>>1),w-44,1,d)}
  book(22,69,106,11,4,2);book(30,59,94,10,5,3);book(24,51,92,8,3,2);
  /* the part that sits on the head */
  g.poly([[50,cy+6],[98,cy+6],[97,cy+27],[88,cy+31],[74,cy+33],[60,cy+31],[51,cy+27]],3);g.poly([[76,cy+14],[98,cy+6],[97,cy+27],[88,cy+31],[76,cy+33]],2);g.d(66,cy+14,14,19,2,8);
  g.l(51,cy+27,60,cy+31,5);g.l(60,cy+31,74,cy+33,5);g.l(74,cy+33,88,cy+31,4);g.l(88,cy+31,97,cy+27,4);
  /* the board, seen from a low angle */
  g.poly([[16,cy],[cx,cy+15],[cx,cy+18],[16,cy+3]],4);g.poly([[cx,cy+15],[132,cy],[132,cy+3],[cx,cy+18]],3);
  g.poly([[cx,cy-15],[132,cy],[cx,cy+15],[16,cy]],5);g.l(16,cy,cx,cy+15,6);g.l(cx,cy+15,132,cy,6);g.l(cx,cy-15,16,cy,6);g.l(cx,cy-15,132,cy,6);
  g.l(26,cy,cx,cy+12,4);g.l(cx,cy+12,122,cy,4);g.l(26,cy,cx,cy-12,4);g.l(cx,cy-12,122,cy,4);
  /* button and tassel */
  var X=112,Y=cy+5,sw=Math.sin(t*2.2)*3.4;g.l(cx,cy+1,X,Y+1,3);g.l(cx,cy,X,Y,0);g.l(cx,cy-1,X,Y-1,0);g.disc(cx,cy,4,0,2);g.disc(cx,cy-1,4,4,2);
  for(i=0;i<20;i++)g.r(X+sw*(i/20)*(i/20),Y+i,2,1,6);var xx=X+sw;g.r(xx-1,Y+19,4,4,6);g.r(xx-1,Y+21,4,1,2);for(i=0;i<10;i++){var q=xx-2+Math.round(sw*i/18);g.r(q,Y+23+i,6,1,5);g.r(q+1,Y+23+i,1,1,3);g.r(q+4,Y+23+i,1,1,3)}
  v.cur=null;
}};

/* ---- a picture inside a scene. Its cell in the layout says where it sits, the picture takes the largest whole size that fits ---- */
function makeArt(box,name){
  var a=ART[name],cv=document.createElement('canvas'),x=cv.getContext('2d'),tmp=null;cv.width=a.w;cv.height=a.h;cv.className='art';box.appendChild(cv);
  var v={cv:cv,t:0,live:false,cur:null,mo:1},g=Pen(x,a.w,a.h),key='';
  v.size=function(){
    var w=box.clientWidth,h=box.clientHeight,k=w+'|'+h+'|'+devicePixelRatio;if(!w||!h||k===key)return;key=k;
    var q=window.devicePixelRatio||1,s=Math.max(1,Math.floor(Math.min(w/a.w,h/a.h)*q+.02))/q;
    cv.style.width=a.w*s+'px';cv.style.height=a.h*s+'px';cv.style.left=Math.round((w-a.w*s)/2)+'px';cv.style.top=Math.round((h-a.h*s)/2)+'px';
  };
  v.draw=function(){
    v.size();x.clearRect(0,0,a.w,a.h);a.draw(g,v.t,v);
    if(v.mo>1){var m=v.mo,w=Math.ceil(a.w/m),h=Math.ceil(a.h/m);if(!tmp)tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;var y=tmp.getContext('2d');y.imageSmoothingEnabled=false;y.drawImage(cv,0,0,a.w,a.h,0,0,w,h);x.clearRect(0,0,a.w,a.h);x.imageSmoothingEnabled=false;x.drawImage(tmp,0,0,w,h,0,0,w*m,h*m)}
  };
  /* where on the screen a cell of the picture is */
  v.at=function(p){var r=R(cv);return{x:r.left+(p.x+.5)/a.w*r.width,y:r.top+(p.y+.5)/a.h*r.height}};
  return v;
}
