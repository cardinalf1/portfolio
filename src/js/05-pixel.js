/* ======================== pixel art: everything the film draws goes through here ========================
   One art pixel is PX screen pixels. There are four tones and nothing in between: black, dark, grey, white.
   Shades are made by dithering (a 4x4 Bayer pattern), the way old one colour screens did it. */
var PX=2;
function pxSize(){PX=innerWidth<860||innerHeight<500?2:clamp(Math.round(innerHeight/260),3,5);document.documentElement.style.setProperty('--px',PX+'px')}
pxSize();
var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

/* a sprite from rows of text: '#' takes the colour of the svg, 'o' is black, '.' is empty */
function spr(rows,cls,attr){
  var a='',b='';
  rows.forEach(function(r,y){r.replace(/#+|o+/g,function(m,x){var d='M'+x+' '+y+'h'+m.length+'v1h-'+m.length+'z';if(m[0]==='#')a+=d;else b+=d})});
  return '<svg'+(cls?' class="'+cls+'"':'')+' viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges" aria-hidden="true" focusable="false"'+(attr||'')+'>'+(b?'<path class="k" d="'+b+'"/>':'')+'<path d="'+a+'"/></svg>';
}
/* 16 x 16, drawn at 2 px each. The tip is the pixel at 1,1 */
var ARROW=spr([
'oo..............',
'o#o.............',
'o##o............',
'o###o...........',
'o####o..........',
'o#####o.........',
'o######o........',
'o#######o.......',
'o########o......',
'o#####oooo......',
'o##o##o.........',
'o#oo##o.........',
'oo..o##o........',
'....o##o........',
'.....oo.........',
'................']);
var SHP=spr([
'.....ooo........',
'.....o#o........',
'.....o#o........',
'.....o#o........',
'.....o#o........',
'oooooo#oooooo...',
'o###########o...',
'oooooo#oooooo...',
'.....o#o........',
'.....o#o........',
'.....o#o........',
'.....o#o........',
'.....ooo........'].concat(['................','................','................']),'s cr')
+spr([
'...ooooooo......',
'...o##o##o......',
'...ooo#ooo......',
'.....o#o........',
'.....o#o........',
'.....o#o........',
'.....o#o........',
'.....o#o........',
'.....o#o........',
'.....o#o........',
'...ooo#ooo......',
'...o##o##o......',
'...ooooooo......'].concat(['................','................','................']),'s ib')
+spr([
'oooo............',
'o##oo...........',
'o####o..........',
'oo####o.........',
'.o#####o........',
'..o#####o.......',
'...o#####o......',
'....o#####o.....',
'.....o###oo.....',
'......o#o##o....',
'.......o###o....',
'........ooo.....'].concat(['................','................','................','................']),'s pn');
var GHI=spr([
'....######....',
'..##########..',
'.############.',
'.##..####..##.',
'###........###',
'###........###',
'###........###',
'###........###',
'####......####',
'.#.###..#####.',
'.##......####.',
'..###....###..',
'....#....#....'],'',' width="28" height="26" fill="currentColor"');

/* the letters of the name on the first scene. Seven wide, ten tall, three more rows for the g */
var GLY={
R:['######.','#######','##...##','##...##','######.','#######','##...##','##...##','##...##','##...##'],
a:['','','','.#####.','#######','.....##','.######','##...##','#######','.###.##'],
g:['','','','.######','#######','##...##','##...##','#######','.###.##','.....##','#######','.#####.'],
h:['##.....','##.....','##.....','##.###.','#######','##...##','##...##','##...##','##...##','##...##'],
v:['','','','##...##','##...##','##...##','##...##','.##.##.','.#####.','..###..'],
'.':['','','','','','','','','##','##']};

/* ---- 3D as pixel art: each surface is lit from the upper left, then dithered to the four tones ---- */
var TONES='vec3 tone(float k){return k<.5?vec3(.02):k<1.5?vec3(.25):k<2.5?vec3(.55):vec3(1.);}'
 +'float bay(vec2 p){vec2 q=floor(mod(p,4.));vec2 a=mod(q,2.),b=floor(q/2.);return(4.*mod(2.*a.x+3.*a.y,4.)+mod(2.*b.x+3.*b.y,4.)+.5)/16.;}';
function litMat(col){
  var m=new T3.MeshBasicMaterial({color:col});m.extensions={derivatives:true};
  m.onBeforeCompile=function(s){
    s.vertexShader='varying vec3 vPx;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvPx=mvPosition.xyz;');
    s.fragmentShader='varying vec3 vPx;\n'+TONES+'\n'+s.fragmentShader.replace('#include <dithering_fragment>',
      'float lu=dot(gl_FragColor.rgb,vec3(.3333));vec3 no=normalize(cross(dFdx(vPx),dFdy(vPx)));if(no.z<0.)no=-no;'
      +'float li=max(0.,dot(no,normalize(vec3(-.5,.75,.42))));'
      +'float va=lu>.5?1.:max(lu,li*li*.62+.02);gl_FragColor=vec4(tone(floor(va*3.+bay(gl_FragCoord.xy)*.98)),1.);');
  };
  m.customProgramCacheKey=function(){return 'lit'};
  return m;
}
/* words and drawings on a surface: no grey edges, only the four tones */
function flatTones(m){
  m.onBeforeCompile=function(s){s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',
    '#include <fog_fragment>\nfloat fl=dot(gl_FragColor.rgb,vec3(.3333));if(gl_FragColor.a<.4)discard;gl_FragColor=vec4(vec3(fl>.62?1.:fl>.34?.55:fl>.12?.25:.02),1.);')};
  m.customProgramCacheKey=function(){return 'flat'};
  return m;
}
