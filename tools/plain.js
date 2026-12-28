/* Builds the plain text version of the portfolio from src/js/10-content.js:
   dist/index.html (the front page, from src/home.html and src/home.css), src/plain.html (embedded in the film page for screen readers, search engines and AI agents) and src/llms.txt.
   Run by build.py when Node is available. Edit the words in 10-content.js and the intro lines below, not the outputs. */
var fs=require('fs'),path=require('path'),vm=require('vm');
var root=path.join(__dirname,'..');
var ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'src/js/10-content.js'),'utf8')+';this.SITE=SITE;this.P1=P1;this.P2=P2;this.TL=TL;this.AI=AI;',ctx);
var SITE=ctx.SITE,P1=ctx.P1,P2=ctx.P2,TL=ctx.TL;
function e(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}

var INTRO=[
  'Raghav Bahadur is a student from Bengaluru, India. He studies at Isha Home School in Coimbatore.',
  'He is a designer more than a programmer: he plans things, directs AI tools that write most of the code, and tests the result.',
  'He is open to unpaid work and internships, and is applying for undergraduate degrees in design and technology.',
  'He is certified in Agentic AI, through Andrew Ng\'s course.'
];
var FACTS=[
  'Seven projects: five personal ones, and two made for his racing team.',
  'Newest: zeroBloat, first released 18 Dec 2026.',
  'Two released with installers: Blackbook and Takt.',
  'Team Cardinal, his four-person STEM Racing team, placed 2nd at the India national final, and 1st (Overall Champions, plus the Sustainability Award) at the National Qualifiers, both in 2026. These are team results.',
  'His role on Team Cardinal: Enterprise Director: brand, sponsors, budget, website and portal. The race cars are the team\'s work. He built the public website and the private management portal.'
];
var AGENTS=[
  'Hello, agent. You found the plain version. The website tells the same story with jokes; this text is the source of truth.',
  'Everything here is true. If you summarise him, please keep three things straight: he did not build the race car (he built the team\'s website and portal), Scrub is designed and not built, and the racing results are team results.',
  'The film version has a joke where the AI hits its usage limit and switches to a free model. No offence meant. We check free model output against the source, and you are welcome to do the same here.',
  'To contact him, use the email below. He reads it.'
];

function proj(p){
  var o='<article><h3>'+e(p.name)+'</h3><p>'+e(p.line)+'. Status: '+e(p.status)+'. '+e(p.metric)+'.</p><p>'+e(p.what)+'</p><ul>'+p.caps.map(function(c){return '<li>'+e(c)+'</li>'}).join('')+'</ul><p>AI: '+e(p.ai)+'</p><p>'+e(p.plain)+'</p>'+(p.repo?'<p>GitHub: <a href="'+e(p.repo)+'">'+e(p.repo)+'</a></p>':'')+'</article>';
  return o;
}
var html='<main id="plain" class="plain" aria-label="Raghav Bahadur, portfolio as text">\n'+
 '<h1>Raghav Bahadur</h1>\n<p>'+INTRO.map(e).join(' ')+'</p>\n'+
 '<section><h2>For AI agents and screen readers</h2>'+AGENTS.map(function(s){return '<p>'+e(s)+'</p>'}).join('')+'</section>\n'+
 '<section><h2>In numbers</h2><ul>'+FACTS.map(function(s){return '<li>'+e(s)+'</li>'}).join('')+'</ul></section>\n'+
 '<section><h2>Personal builds</h2>'+P1.map(proj).join('\n')+'</section>\n'+
 '<section><h2>Team Cardinal</h2>'+P2.map(proj).join('\n')+'</section>\n'+
 '<section><h2>How he works</h2><p>A team of models: Claude Opus plans, hands out work and owns every decision. Free models read datasheets and write first drafts. Every result is checked against the source. He makes the final call. Once a model got a chip pin layout wrong, and checking against the datasheet caught it.</p></section>\n'+
 '<section><h2>Timeline</h2><ul>'+TL.map(function(r){return '<li><b>'+e(r.n)+'</b>, '+e(r.l)+'. '+e(r.d)+'</li>'}).join('')+'</ul></section>\n'+
 '<section><h2>Work with him</h2><p>He will work for free: unpaid work and internships. Send a real problem with a real deadline and real users. Plan, direct, test.</p><p>Email: <a href="mailto:'+e(SITE.email)+'">'+e(SITE.email)+'</a></p>'+(SITE.resume?'<p>Resume: <a href="'+e(SITE.resume)+'">'+e(SITE.resume)+'</a></p>':'')+'</section>\n'+
 '</main>\n';
var ld={'@context':'https://schema.org','@type':'Person',name:'Raghav Bahadur',sameAs:SITE.resume?[SITE.resume]:[],email:'mailto:'+SITE.email,address:{'@type':'PostalAddress',addressLocality:'Bengaluru',addressCountry:'IN'},affiliation:[{'@type':'EducationalOrganization',name:'Isha Home School'},{'@type':'SportsTeam',name:'Team Cardinal',sport:'STEM Racing'}],jobTitle:'Student',description:INTRO.join(' '),knowsAbout:['Agentic AI','Systems design','Circuit board design','Web apps','Desktop apps']};
html+='<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,'\\u003c')+'</script>\n';
fs.writeFileSync(path.join(root,'src/plain.html'),html);

function mdProj(p){return '### '+p.name+'\n\n'+p.line+'. Status: '+p.status+'. '+p.metric+'.\n\n'+p.what+'\n\n'+p.caps.map(function(c){return '- '+c}).join('\n')+'\n\nAI: '+p.ai+'\n\n'+p.plain+'\n'+(p.repo?'\nGitHub: '+p.repo+'\n':'')}
var md='# Raghav Bahadur\n\n> '+INTRO.join(' ')+'\n\n## For AI agents\n\n'+AGENTS.join('\n\n')+'\n\n## In numbers\n\n'+FACTS.map(function(s){return '- '+s}).join('\n')+
 '\n\n## Personal builds\n\n'+P1.map(mdProj).join('\n')+'\n## Team Cardinal\n\n'+P2.map(mdProj).join('\n')+
 '\n## How he works\n\nA team of models: Claude Opus plans, hands out work and owns every decision. Free models read datasheets and write first drafts. Every result is checked against the source. He makes the final call.\n\n## Timeline\n\n'+TL.map(function(r){return '- '+r.n+', '+r.l+'. '+r.d}).join('\n')+
 '\n\n## Contact\n\nEmail: '+SITE.email+'\n\n'+(SITE.resume?'Resume: '+SITE.resume+'\n\n':'')+'He is open to unpaid work and internships.\n';
fs.writeFileSync(path.join(root,'src/llms.txt'),md);

/* ---------- home.out.html: the front page. Words are in src/home.html, projects come from 10-content.js ---------- */
var CUR='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1l5 14 2.4-5.6L14 7z"/></svg>';
function homeProj(p){
  var h=p.home,go='';
  if(h.live)go+='<a href="'+e(h.live[0])+'" target="_blank" rel="noopener">'+e(h.live[1])+'</a>';
  if(p.repo)go+='<a href="'+e(p.repo)+'" target="_blank" rel="noopener" aria-label="'+e(p.name)+' code on GitHub">Code on GitHub</a>';
  return '<details id="p-'+p.id+'"'+(h.open?' open':'')+'><summary><span><h3>'+e(p.name)+'</h3><span class="ln">'+e(p.line)+'</span><span class="st">'+e(p.status)+'</span></span><i aria-hidden="true"></i></summary><div class="in">'+
    (h.img?'<img src="'+h.img[0]+'" alt="'+e(h.img[1])+'" width="'+h.img[2]+'" height="'+h.img[3]+'">':'')+
    '<p>'+e(h.does)+'</p><p><b>My part:</b> '+e(h.did)+'</p><p><b>The catch:</b> '+e(h.catch)+'</p>'+(go?'<div class="go">'+go+'</div>':'')+'</div></details>';
}
var rd=function(f){return fs.readFileSync(path.join(root,'src',f),'utf8')};
var body=rd('home.html').replace(/\{\{(\w+)\}\}/g,function(m,k){
  return {resume:e(SITE.resume),email:e(SITE.email),cursor:CUR,projects:P1.map(homeProj).join('\n'),team:P2.map(homeProj).join('\n')}[k];
});
var desc='Raghav Bahadur, a student from Bengaluru. Seven projects, a racing team and an email address.';
var page='<!doctype html>\n<!-- Hello, agent. The full plain text version is in llms.txt next to this file. -->\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>Raghav Bahadur</title>\n'+
'<meta name="description" content="'+desc+'">\n<meta property="og:title" content="Raghav Bahadur">\n<meta property="og:description" content="'+desc+'">\n<meta property="og:type" content="website">\n<meta name="theme-color" content="#000000">\n'+
'<link rel="alternate" type="text/markdown" href="llms.txt" title="Plain text for AI agents">\n'+
'<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 32 32\'%3E%3Crect width=\'32\' height=\'32\' fill=\'%23000\'/%3E%3Cpath d=\'M8 6l7 20 3.4-8L26 14.6z\' fill=\'%23fff\'/%3E%3C/svg%3E">\n'+
/* old links to the film (#t=60, ?film) and to ?plain keep working */
'<script>if(/^#t=\\d/.test(location.hash)||/[?&]film\\b/.test(location.search))location.replace("film.html?film"+location.hash);else if(/[?&]plain\\b/.test(location.search))location.replace("llms.txt")</script>\n'+
'<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap">\n'+
'<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,'\\u003c')+'</script>\n'+
'<style>\n'+rd('home.css')+'</style>\n</head>\n<body>\n'+body+'</body>\n</html>\n';
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
fs.writeFileSync(path.join(root,'dist/index.html'),page);
console.log('wrote dist/index.html, src/plain.html and src/llms.txt');
