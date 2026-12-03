/* Case page v2 (prototype): small live touches. Load after site.js.
   - the title rises letter by letter (on top of site.js's word split)
   - a live Tel Aviv clock in the footer
   - the footer email copies the address instead of opening a mail app */
(function(){
  if(!document.body.classList.contains('case-v2'))return;

  // letters: site.js has already wrapped words in .w>span when motion is on
  if(document.documentElement.classList.contains('mo')){
    const h=document.querySelector('.c-open h1');
    if(h){
      let k=0;
      h.querySelectorAll('.w>span').forEach(word=>{
        const t=word.textContent; word.textContent='';
        [...t].forEach(c=>{const s=document.createElement('span');s.className='ch';s.textContent=c;s.style.setProperty('--k',k++);word.appendChild(s);});
      });
      h.setAttribute('aria-label',h.textContent);
    }
  }

  // gallery reveal: only when site.js's motion layer is on (it skips reduced motion)
  if(document.documentElement.classList.contains('mo')&&'IntersectionObserver' in window){
    const figs=[...document.querySelectorAll('.v2-gallery figure')];
    const show=f=>{f.classList.add('in');io.unobserve(f);};
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)show(e.target);}),{threshold:0.01});
    figs.forEach(f=>{f.classList.add('v2-rv');io.observe(f);});
    // backstop for fast flings and anchor jumps: nothing above the fold stays hidden
    let ticking=false;
    const sweep=()=>{ticking=false;figs.forEach(f=>{if(!f.classList.contains('in')&&f.getBoundingClientRect().top<innerHeight)show(f);});};
    addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(sweep);}},{passive:true});
    addEventListener('load',sweep);
  }

  // Tel Aviv clock, updated each minute
  const base=document.querySelector('footer.site .base');
  if(base){
    const el=document.createElement('span');
    const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jerusalem',hour:'2-digit',minute:'2-digit'});
    const tick=()=>{el.innerHTML='Tel Aviv <span class="v2-clock">'+fmt.format(new Date())+'</span>';};
    tick(); setTimeout(()=>{tick();setInterval(tick,60000);},(60-new Date().getSeconds())*1000);
    const last=base.lastElementChild; base.insertBefore(el,last&&last.classList.contains('to-top')?last:null);
  }

  // click-to-copy email; falls back to mailto if the clipboard is unavailable
  document.querySelectorAll('footer.site a[href^="mailto:"]').forEach(a=>{
    const addr=a.getAttribute('href').slice(7), label=a.textContent;
    a.addEventListener('click',e=>{
      if(!navigator.clipboard)return;
      e.preventDefault();
      navigator.clipboard.writeText(addr).then(()=>{
        a.textContent='Copied'; a.classList.add('v2-copied');
        setTimeout(()=>{a.textContent=label;a.classList.remove('v2-copied');},1600);
      },()=>{location.href='mailto:'+addr;});
    });
  });
})();
