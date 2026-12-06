document.addEventListener('DOMContentLoaded',()=>{
 const form=document.getElementById('setupWizard');
 if(form){
  const steps=[...form.querySelectorAll('.wizard-step')];let current=0;
  const back=document.getElementById('wizardBack'),next=document.getElementById('wizardNext'),submit=document.getElementById('wizardSubmit');
  const count=document.getElementById('stepCount'),name=document.getElementById('stepName'),fill=document.getElementById('progressFill');
  const titles=(document.body.classList.contains('x')?[]:[]);
  function show(){steps.forEach((step,i)=>{step.classList.toggle('active',i===current);step.querySelectorAll('input,select,textarea').forEach(el=>{el.disabled=i!==current;});});
   back.disabled=current===0;next.hidden=current===steps.length-1;submit.hidden=current!==steps.length-1;
   count.textContent=`Step ${current+1} of ${steps.length}`;name.textContent=steps[current].querySelector('h2')?.textContent||'';fill.style.width=`${((current+1)/steps.length)*100}%`;
  }
  function validate(){const step=steps[current];const controls=[...step.querySelectorAll('input:not([type=checkbox]),select,textarea')].filter(el=>!el.disabled);
   for(const el of controls){if(!el.checkValidity()){el.reportValidity();return false;}}
   const group=step.querySelectorAll('input[type=checkbox][name="industries[]"]');if(group.length&&!([...group].some(x=>x.checked))){alert('Choose at least one industry.');return false;}return true;
  }
  next.addEventListener('click',()=>{if(!validate())return;current=Math.min(current+1,steps.length-1);show();});
  back.addEventListener('click',()=>{current=Math.max(0,current-1);show();});
  form.addEventListener('submit',e=>{if(!validate()){e.preventDefault();return;}steps.forEach(step=>step.querySelectorAll('input,select,textarea').forEach(el=>el.disabled=false));});
  show();
 }
 document.querySelectorAll('[data-confirm]').forEach(el=>el.addEventListener('click',e=>{if(!confirm(el.dataset.confirm))e.preventDefault();}));
});


 // Drag-to-swipe interaction for both job-seeker and employer discovery cards.
 document.querySelectorAll('[data-swipe-card]').forEach(card=>{
  let startX=0,startY=0,deltaX=0,dragging=false,pointerId=null;
  const threshold=105;
  const forms=[...card.querySelectorAll('.swipe-actions form')];
  const formFor=choice=>forms.find(form=>form.querySelector('input[name="choice"]')?.value===choice);
  function reset(){card.classList.remove('is-dragging');card.style.removeProperty('transform');card.style.removeProperty('--left-stamp');card.style.removeProperty('--right-stamp');deltaX=0;dragging=false;pointerId=null;}
  function finish(direction){const choice=direction<0?'reject':'accept';const form=formFor(choice);if(!form){reset();return;}card.classList.remove('is-dragging');card.style.removeProperty('transform');dragging=false;pointerId=null;card.classList.add(direction<0?'swipe-out-left':'swipe-out-right');card.style.setProperty('--left-stamp',direction<0?'1':'0');card.style.setProperty('--right-stamp',direction>0?'1':'0');window.setTimeout(()=>form.requestSubmit(),230);}
  card.addEventListener('pointerdown',event=>{
   if(event.button!==0||event.target.closest('button,a,input,select,textarea,label'))return;
   startX=event.clientX;startY=event.clientY;deltaX=0;dragging=true;pointerId=event.pointerId;card.setPointerCapture(pointerId);card.classList.add('is-dragging');
  });
  card.addEventListener('pointermove',event=>{
   if(!dragging||event.pointerId!==pointerId)return;
   const dx=event.clientX-startX,dy=event.clientY-startY;
   if(Math.abs(dy)>Math.abs(dx)*1.25&&Math.abs(dx)<18){reset();return;}
   deltaX=dx;const rotate=Math.max(-13,Math.min(13,dx/22));card.style.transform=`translate3d(${dx}px,${dy*.12}px,0) rotate(${rotate}deg)`;
   const strength=Math.min(1,Math.abs(dx)/threshold);card.style.setProperty('--left-stamp',dx<0?String(strength):'0');card.style.setProperty('--right-stamp',dx>0?String(strength):'0');
  });
  function release(event){if(!dragging||(event&&event.pointerId!==pointerId))return;const dx=deltaX;if(Math.abs(dx)>=threshold){finish(dx);}else reset();}
  card.addEventListener('pointerup',release);card.addEventListener('pointercancel',()=>{if(dragging)reset();});
  card.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();finish(-1);}else if(event.key==='ArrowRight'){event.preventDefault();finish(1);}});
 });
