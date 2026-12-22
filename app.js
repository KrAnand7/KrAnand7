/* Builds the page from data.js and runs the animations. No need to edit. */
(()=>{
const D=DATA,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=v=>Math.min(1,Math.max(0,v));
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const map=(a,f)=>(a||[]).map(f).join('');
const slug=t=>'x-'+t.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const has=a=>a&&a.length;

const stopHTML=(co,cls,label,title,text)=>`<li class="stop ${cls}" data-co="${esc(co)}"><i></i><div class="box">${label?`<small>${esc(label)}</small>`:''}<h3>${esc(title)}</h3><p>${esc(text)}</p></div></li>`;

$('.me').innerHTML=`<img src="${esc(D.avatar)}" alt=""><span>${esc(D.name)}</span>`;
$('nav').innerHTML=[['about','About',D.about],['skills','Skills',has(D.skills)],['work','Experience',has(D.experience)],['projects','Projects',has(D.projects)],['contact','Contact',D.contact]]
  .filter(x=>x[2]).map(x=>`<a href="#${x[0]}">${x[1]}</a>`).join('');

$('main').innerHTML=`
<section class="hero wrap" id="top">
 <div class="text"><h1>${D.name.split(' ').map(esc).join('<br>')}</h1><p>${esc(D.intro)}</p>
 <div class="btns">${has(D.projects)?'<a class="btn" href="#projects">See my projects</a>':''}<a class="btn line" href="#contact">Contact me</a></div></div>
 <figure id="face"><img src="${esc(D.photo)}" alt="Portrait of ${esc(D.name)}"></figure>
</section>
<section class="about" id="about"><div class="wrap"><p class="lead" id="lead">${D.about.split(' ').map(w=>`<span>${esc(w)}</span>`).join(' ')}</p>
 <div class="facts">${map(D.facts,f=>`<div><b>${esc(f.big)}</b>${esc(f.text)}</div>`)}</div></div></section>
${has(D.skills)?`<section class="skills" id="skills"><div class="pin wrap">
 <div class="scene" aria-hidden="true">${map(D.skills,s=>`<div class="layer">${esc(s.layer)}</div>`)}</div>
 <div><h2>My stack, layer by layer</h2><div class="panels">${map(D.skills,s=>`<div class="panel"><h3>${esc(s.layer)}</h3><p>${esc(s.note)}</p><ul>${map(s.items,i=>`<li>${esc(i)}</li>`)}</ul></div>`)}</div></div></div></section>`:''}
<div class="wrap also"><p>${map(D.otherSkills,([k,v])=>`<strong>${esc(k)}:</strong> ${esc(v)}<br>`)}</p></div>
${has(D.experience)?`<section class="work" id="work"><div class="stick"><div class="wrap"><h2>Experience</h2><p class="where" id="where"></p></div>
 <ol class="track">${map(D.experience,j=>stopHTML(j.company,'role',j.period,j.role,j.summary)+map(j.highlights,h=>stopHTML(j.company,h.award?'award':'',h.label,h.title,h.text)))}</ol></div></section>`:''}
${has(D.projects)?`<section class="projects wrap" id="projects"><h2>Projects</h2>${D.projects.map((p,i)=>`<article class="card c${i%3+1}" style="top:${90+Math.min(i,4)*20}px"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p><p>${esc(p.meta)}${/^https?:\/\//.test(p.link)?` <br><a href="${esc(p.link)}" target="_blank" rel="noopener">View project</a>`:''}</p></article>`).join('')}</section>`:''}
${map(D.extras,x=>`<section class="extra wrap" id="${slug(x.title)}"><h2>${esc(x.title)}</h2><div class="items">${map(x.items,i=>`<div><strong>${esc(i.title)}</strong><p>${esc(i.text)}</p></div>`)}</div></section>`)}
<section class="contact" id="contact"><div class="wrap"><h2>${esc(D.contact.heading)}</h2><p class="mail">${esc(D.contact.email)}</p>
 <div class="btns"><button class="btn" id="copy">Copy email</button><a class="btn line" href="${esc(D.contact.github)}" target="_blank" rel="noopener">Visit my GitHub</a></div></div></section>`;

const words=$$('#lead span'),layers=$$('.layer'),panels=$$('.panel'),stops=$$('.stop'),cards=$$('.card'),links=$$('nav a');
const skills=$('#skills'),work=$('#work'),n=layers.length;
/* scroll length grows with the number of entries */
if(skills)skills.style.height=`${n*80+100}vh`;
if(work)work.style.height=`${stops.length*45+60}vh`;
if(panels[0])panels[0].classList.add('on');

function draw(){
  const h=innerHeight;
  $('#bar').style.transform=`scaleX(${clamp(scrollY/(document.documentElement.scrollHeight-h))})`;
  const hp=clamp(scrollY/(h*.7));
  document.documentElement.style.setProperty('--av',calm?1:hp);
  if(!calm){
    $('#face').style.transform=`scale(${1-hp*.35})`;
    $('#face').style.opacity=1-hp*.6;
    const l=$('#lead').getBoundingClientRect(),lp=clamp((h*.85-l.top)/(l.height+h*.3));
    words.forEach((w,i)=>w.style.opacity=i<lp*words.length?1:.22);
    if(skills){
      const s=skills.getBoundingClientRect(),p=clamp(-s.top/(s.height-h));
      const active=Math.min(n-1,Math.floor(p*n)),open=clamp(p*6),gap=Math.min(100,300/Math.max(1,n-1));
      layers.forEach((el,i)=>{
        const z=((n-1)/2-i)*gap*(.16+open*.84)+(i===active?18:0);
        el.style.transform=`rotateX(58deg) rotateZ(-45deg) translateZ(${z}px)`;
        el.style.zIndex=n-i;
        el.classList.toggle('on',i===active);
      });
      panels.forEach((el,i)=>el.classList.toggle('on',i===active));
    }
    if(work){
      const w=work.getBoundingClientRect(),at=clamp(-w.top/(w.height-h))*(stops.length-1),now=Math.round(at);
      const step=stops.length>1?stops[1].offsetLeft-stops[0].offsetLeft:0;
      $('.track').style.transform=`translateX(${-at*step}px)`;
      stops.forEach((el,i)=>{el.classList.toggle('on',i===now);el.querySelector('i').style.transform=`scaleX(${clamp(at-i)})`;});
      $('#where').textContent=stops[now].dataset.co;
    }
    cards.forEach((c,i)=>{const next=cards[i+1];if(!next)return;
      const q=clamp(1-(next.getBoundingClientRect().top-130)/(h*.6));
      c.style.transform=getComputedStyle(c).position==='sticky'?`scale(${1-q*.06})`:'';});
  }
  let cur='';links.forEach(a=>{if($(a.hash).getBoundingClientRect().top<h*.4)cur=a.hash});
  links.forEach(a=>a.classList.toggle('on',a.hash===cur));
}
let q=false;const req=()=>{if(!q){q=true;requestAnimationFrame(()=>{q=false;draw()})}};
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);draw();
$('#copy').addEventListener('click',e=>{const b=e.target;
  Promise.resolve().then(()=>navigator.clipboard.writeText(D.contact.email))
  .then(()=>b.textContent='Email copied',()=>b.textContent='Select the address above to copy');});
})();
