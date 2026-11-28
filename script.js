
(function(){
var clamp=function(v){return Math.max(0,Math.min(1,v))};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var bar=document.getElementById('bar'),nav=document.getElementById('nav');
var sig=document.getElementById('sig'),track=document.getElementById('track');
var blobs=[].slice.call(document.querySelectorAll('.blob'));
var big=document.getElementById('big'),spans=[];
if(big){big.innerHTML=big.textContent.trim().split(' ').map(function(w){return '<span>'+w+'</span>'}).join(' ');spans=[].slice.call(big.querySelectorAll('span'))}
function prog(el){var r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))}
function update(){
  var y=window.scrollY,h=document.documentElement.scrollHeight-innerHeight;
  if(bar)bar.style.transform='scaleX('+(h>0?y/h:0)+')';
  if(nav)nav.classList.toggle('solid',y>innerHeight*.7||!document.getElementById('top'));
  if(!reduce)blobs.forEach(function(b){b.style.transform='translateY('+(y*parseFloat(b.dataset.p))+'px) rotate('+(y*.04)+'deg)'});
  if(sig&&track){
    if(innerWidth<=720){track.style.transform='none'}
    else{var q=prog(sig),dist=track.scrollWidth-innerWidth*0.9;track.style.transform='translateX('+(-q*Math.max(0,dist))+'px)'}
  }
  if(big){var br=big.getBoundingClientRect(),bp=clamp((innerHeight*0.85-br.top)/(innerHeight*0.55));
  var n=Math.round(bp*spans.length);
  spans.forEach(function(s,i){s.classList.toggle('lit',reduce||i<n)})}
}
var tick=false;
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){update();tick=false})}},{passive:true});
addEventListener('resize',update);update();
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.25});
  document.querySelectorAll('.rev,.fx').forEach(function(r,i){r.style.transitionDelay=(i*120)+'ms';io.observe(r)});
}else{document.querySelectorAll('.rev,.fx').forEach(function(r){r.classList.add('in')})}
document.querySelectorAll('.review-copy').forEach(function(p){
  var preview=p.querySelector('.review-preview'),full=p.querySelector('.review-full');
  var button=p.querySelector('.read-more'),words=full.textContent.trim().split(/\s+/);
  function collapse(){
    preview.hidden=false;full.hidden=true;button.hidden=false;
    button.textContent='Read more';button.setAttribute('aria-expanded','false');
    var count=words.length,maxHeight=(parseFloat(getComputedStyle(p).lineHeight)||24)*3;
    while(count>1){
      preview.textContent=words.slice(0,count).join(' ')+'…';
      if(p.scrollHeight<=maxHeight+2)break;
      count--;
    }
  }
  collapse();
  button.addEventListener('click',function(){
    var expanded=button.getAttribute('aria-expanded')==='true';
    if(expanded)collapse();
    else{preview.hidden=true;full.hidden=false;button.textContent='Read less';button.setAttribute('aria-expanded','true')}
  });
  addEventListener('resize',function(){if(button.getAttribute('aria-expanded')!=='true')collapse()});
});
})();

/* ===== SETTINGS: change these two lines ===== */
var ACCESS_KEY='YOUR_WEB3FORMS_ACCESS_KEY'; /* free key from web3forms.com, sent to the email you enter there */
var FALLBACK_EMAIL='toastedvazhayilas@gmail.com'; /* used only if the key above is not set yet */
(function(){
var f=document.getElementById('mform'),st=document.getElementById('fstat'),b=document.getElementById('fbtn');if(!f)return;
f.addEventListener('submit',function(e){
  e.preventDefault();
  var d=new FormData(f),name=(d.get('name')||'').trim(),email=(d.get('email')||'').trim(),msg=(d.get('message')||'').trim();
  var emailInput=f.querySelector('[name="email"]');
  st.className='';
  if(d.get('botcheck'))return;
  if(!name||!email||!emailInput.checkValidity()||!msg){st.textContent='Please fill in your name, a valid email address and message.';st.className='err';return}
  if(ACCESS_KEY.indexOf('YOUR_')===0){
    location.href='mailto:'+FALLBACK_EMAIL+'?subject='+encodeURIComponent('Website message from '+name)+'&body='+encodeURIComponent(msg+'\n\nName: '+name+'\nEmail: '+email);
    st.textContent='Opening your email app...';return;
  }
  b.disabled=true;st.textContent='Sending...';
  fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify({access_key:ACCESS_KEY,subject:'New website message from '+name,from_name:'Toasted Vazhayila website',name:name,email:email,message:msg})})
  .then(function(r){return r.json()})
  .then(function(j){if(j.success){st.textContent='Thank you! We have received your message.';st.className='ok';f.reset()}else{throw new Error(j.message)}})
  .catch(function(){st.textContent='Could not send. Please message us on WhatsApp instead.';st.className='err'})
  .then(function(){b.disabled=false});
});
})();

/* review video: loop while visible */
(function(){var v=document.getElementById('review-video');if(!v)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){v.pause();return}
function play(){v.loop=true;v.muted=true;v.playsInline=true;var p=v.play();if(p&&p.catch)p.catch(function(){})}
if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)play();else v.pause()})},{threshold:.1}).observe(v)}
else play()
})();

/* hero video: loop while visible */
(function(){var v=document.getElementById('hv'),bg=document.getElementById('hv-bg');if(!v)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){[v,bg].forEach(function(video){if(video)video.pause()});return}
var desktop=matchMedia('(min-width:900px)'),syncPending=false;
function play(video){if(!video)return;video.loop=true;video.muted=true;video.playsInline=true;var p=video.play();if(p&&p.catch)p.catch(function(){})}
function inView(){var r=v.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}
function syncBackground(){
  if(!bg)return;
  if(desktop.matches&&inView()){
    if(v.readyState>=1&&bg.readyState>=1)bg.currentTime=v.currentTime;
    else if(!syncPending){syncPending=true;bg.addEventListener('loadedmetadata',function(){syncPending=false;if(desktop.matches&&inView()){if(v.readyState>=1)bg.currentTime=v.currentTime;play(bg)}},{once:true})}
    play(bg)
  }
  else bg.pause();
}
if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){play(v);syncBackground()}else{v.pause();if(bg)bg.pause()}})},{threshold:.1}).observe(v)}
else{play(v);syncBackground()}
addEventListener('resize',syncBackground);
})();
