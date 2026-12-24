(()=>{
  const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
  const pages=all('.slide'), stage=$('#stage'), toc=$('#toc'), notes=$('#notes'), zoom=$('#zoom');
  const label=i=>String(i+1).padStart(2,'0');
  const closeButton='<button class="close" aria-label="关闭">×</button>';
  let index=0;
  function fit(){stage.style.transform='scale('+Math.min(innerWidth/1920,innerHeight/1080)+')'}
  fit(); window.addEventListener('resize',fit);
  const groups=[[]];
  pages.forEach((p,i)=>{
    if(p.matches('.divider')) groups.push([]);
    groups.at(-1).push(i);
    const dot=document.createElement('button');
    dot.className='dot'+(p.matches('.divider')?' sec':'');
    dot.title=label(i)+' '+p.dataset.title; dot.setAttribute('aria-label',dot.title);
    dot.onclick=()=>go(i); $('.dots').append(dot);
    if(!p.matches('.divider,.cover'))p.insertAdjacentHTML('beforeend','<div class="slide-no">'+label(i)+' / '+pages.length+'</div>');
    const tabs=all('.tab',p);
    p.selectTab=n=>{
      if(!tabs.length)return;
      p.tab=(n+tabs.length)%tabs.length;
      tabs.forEach((t,k)=>{t.classList.toggle('on',p.tab===k);t.setAttribute('aria-pressed',p.tab===k)});
      all('.panel',p).forEach((v,k)=>v.classList.toggle('on',p.tab===k));
    };
    tabs.forEach((t,k)=>t.onclick=()=>p.selectTab(k));
    p.selectTab(0);
  });
  const dots=all('.dot');
  function anchor(i,c=''){return '<a href="#slide-'+(i+1)+'" data-page="'+i+'" class="'+c+'"><b>'+label(i)+'</b>'+pages[i].dataset.title+'</a>'}
  const opening=groups.shift();
  const ending=groups.at(-1).filter(i=>pages[i].matches('.end'));
  groups[groups.length-1]=groups.at(-1).filter(i=>!ending.includes(i));
  function sectionLinks(g){
    if(!g.some(i=>pages[i].dataset.part))
      return '<div>'+g.map((i,j)=>anchor(i,j?'':'sec')).join('')+'</div>';
    let parts=[];
    for(const i of g.slice(1)){
      if(pages[i].dataset.part)parts.push({title:pages[i].dataset.part,items:[]});
      parts.at(-1).items.push(i);
    }
    return '<div class="toc-chapter">'+anchor(g[0],'sec')+'<div class="toc-parts">'+parts.map(part=>
      '<div><h3>'+part.title+'</h3>'+part.items.map(i=>anchor(i)).join('')+'</div>'
    ).join('')+'</div></div>';
  }
  toc.innerHTML=closeButton+'<h2>报告目录</h2><div class="toc-opening">'+opening.map(i=>anchor(i)).join('')+'</div><div class="g">'+groups.map(sectionLinks).join('')+'</div><div class="toc-ending">'+ending.map(i=>anchor(i)).join('')+'</div>';
  function renderNotes(){
    notes.innerHTML=closeButton+'<small>讲稿　'+label(index)+' / '+pages.length+'</small><h2>'+pages[index].dataset.title+'</h2>';
    const src=$('aside',pages[index]);
    if(src.children.length)notes.insertAdjacentHTML('beforeend',src.innerHTML);else notes.appendChild(document.createElement('p')).textContent=src.textContent;
    if(index+1<pages.length)notes.insertAdjacentHTML('beforeend','<small>下一页　'+pages[index+1].dataset.title+'</small>');
    notes.scrollTop=0;
  }
  function go(i){
    index=Math.max(0,Math.min(i,pages.length-1));
    toc.hidden=zoom.hidden=true;
    pages.forEach((p,n)=>{p.classList.toggle('active',n===index);p.inert=n!==index;dots[n].classList.toggle('on',n===index)});
    stage.classList.toggle('dark',pages[index].matches('.divider,.cover'));
    if(!notes.hidden)renderNotes();
    $('#prev').disabled=index===0; $('#next').disabled=index===pages.length-1;
    const hash='#slide-'+(index+1);
    if(location.hash!==hash)history.replaceState(null,'',hash);
  }
  const hashGo=()=>go(Number(location.hash.match(/^#(?:slide-)?(\d+)$/)?.[1]||1)-1);
  window.addEventListener('hashchange',hashGo);hashGo();
  function outline(){toc.hidden=!toc.hidden;notes.hidden=zoom.hidden=true;all('[data-page]',toc).forEach(a=>a.classList.toggle('current',+a.dataset.page===index))}
  function speaker(){notes.hidden=!notes.hidden;toc.hidden=zoom.hidden=true;renderNotes()}
  async function full(){
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch {
      $('#status')?.remove();
      const message=document.createElement('div');message.id='status';message.role='status';
      message.textContent='请从浏览器的“显示”菜单进入全屏，或用浏览器全屏快捷键。';
      stage.append(message);setTimeout(()=>message.remove(),4000);
    }
  }
  $('#prev').onclick=()=>go(index-1);$('#next').onclick=()=>go(index+1);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#slide-"]');
    if(a){e.preventDefault();go(+a.hash.slice(7)-1);return}
    if(e.target.closest('.close'))e.target.closest('#notes,#toc').hidden=true;
    if(e.target.matches('img.fig')){const f=$('img',zoom);f.src=e.target.src;f.alt=e.target.alt;zoom.hidden=false}
    else if(e.target.closest('#zoom'))zoom.hidden=true;
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key.toLowerCase(),p=pages[index];
    if(k==='escape'){if(!zoom.hidden)zoom.hidden=true;else toc.hidden=notes.hidden=true;return}
    if(k==='enter'&&e.target.matches('img.fig')){e.target.click();return}
    if(!zoom.hidden||(!toc.hidden&&k!=='o'))return;
    let acts={o:outline,n:speaker,f:full,p:()=>print(),home:()=>go(0),end:()=>go(pages.length-1)};
    for(const [a,d] of [['arrowleft',-1],['arrowright',1],['pageup',-1],['pagedown',1],[' ',1]])acts[a]=()=>go(index+d);
    for(const [a,d] of [['arrowup',-1],['arrowdown',1]])acts[a]=()=>p.tab==null?go(index+d):p.selectTab(p.tab+d);
    if(Object.hasOwn(acts,k)){e.preventDefault();acts[k]()}
  });
  let pos;
  stage.addEventListener('touchstart',e=>{pos=e.touches.length===1?e.touches[0]:null},{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!pos||!toc.hidden||!notes.hidden||!zoom.hidden)return;
    const t=e.changedTouches[0],dx=t.clientX-pos.clientX,dy=t.clientY-pos.clientY;
    if(Math.abs(dx)>50&&Math.abs(dx)>1.6*Math.abs(dy))go(index-Math.sign(dx));
    pos=null;
  },{passive:true});
})();
