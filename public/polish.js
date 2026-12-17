(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const items=[...document.querySelectorAll('.consultation-steps li,.discussion>div,.discussion li,.appointment-faq>h2,.procedure-card,.contact>h2,.contact>h1')];
 if('IntersectionObserver' in window&&!reduce.matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.08});items.forEach((item,i)=>{item.classList.add('motion-item');item.style.setProperty('--reveal-delay',(i%3)*70+'ms');observer.observe(item)});reduce.addEventListener('change',()=>{if(reduce.matches){items.forEach(i=>i.classList.add('is-visible'));observer.disconnect()}})}
 const portrait=document.querySelector('.doctor-image');let pending=false;function update(){pending=false;if(!portrait||reduce.matches||innerWidth<900)return;const rect=portrait.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)return;const ratio=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height)));portrait.style.setProperty('--portrait-scale',1.04-ratio*.04)}if(portrait){addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update)}},{passive:true});update()}
})();

;(()=>{
 const list=document.querySelector('.r-list');
 if(!list)return;
 const [prev,next]=list.parentElement.querySelectorAll('button');
 function move(direction){
  const cards=Array.from(list.children);
  const step=cards[1].offsetLeft-cards[0].offsetLeft;
  const max=list.scrollWidth-list.clientWidth;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(max>1){
   const target=list.scrollLeft+direction*step;
   list.scrollTo({left:target>max+2?0:target< -2?max:target,behavior:reduced?'instant':'smooth'});
   return;
  }
  const before=cards.map(c=>c.getBoundingClientRect().left);
  if(direction>0)list.append(cards[0]);else list.prepend(cards.at(-1));
  if(!reduced)cards.forEach((card,i)=>{
   const dx=before[i]-card.getBoundingClientRect().left;
   const wrap=Math.abs(dx)>step*1.5;
   card.animate([{transform:'translateX('+(wrap?direction*step:dx)+'px)'},{transform:'translateX(0)'}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'});
  });
 }
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);
 list.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}});
})();
