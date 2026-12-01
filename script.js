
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

var RECIPIENT_EMAIL='toastedvazhayilas@gmail.com';
(function(){
var f=document.getElementById('mform'),st=document.getElementById('fstat');if(!f)return;
f.addEventListener('submit',function(e){
  e.preventDefault();
  var d=new FormData(f),name=(d.get('name')||'').trim(),email=(d.get('email')||'').trim(),msg=(d.get('message')||'').trim();
  var emailInput=f.querySelector('[name="email"]');
  st.className='';
  if(d.get('botcheck'))return;
  if(!name||!email||!emailInput.checkValidity()||!msg){st.textContent='Please fill in your name, a valid email address and message.';st.className='err';return}
  location.href='mailto:'+RECIPIENT_EMAIL+'?subject='+encodeURIComponent('Website message from '+name)+'&body='+encodeURIComponent('Message: '+msg+'\n\nName: '+name+'\nEmail: '+email);
  st.textContent='Opening your email app with the message ready to send...';
});
})();

/* ---------------------------------------------------------------
   Background videos (hero, hero blurred bg, reviews) - iOS safe
   - iOS blocks autoplay in Low Power Mode: we retry on the first tap/click/key
   - iOS restores pages from back/forward cache with videos paused: retry on pageshow
   - Set RESPECT_REDUCED_MOTION=true to pause these videos for people who have
     "Reduce Motion" on (many iPhones do, so it is off here)
---------------------------------------------------------------- */
(function(){
var RESPECT_REDUCED_MOTION=false;
var reduced=RESPECT_REDUCED_MOTION&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var hv=document.getElementById('hv'),bg=document.getElementById('hv-bg'),rv=document.getElementById('review-video');
var tv=document.getElementById('tandoor-video');
var vids=[hv,bg,rv,tv].filter(Boolean);
if(!vids.length)return;
var desktop=matchMedia('(min-width:900px)');

function prep(v){
  v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;
  v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
}
function visible(v){var r=v.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.width>0}
function wanted(v){if(reduced)return false;if(v===bg&&!desktop.matches)return false;return visible(v)}
function play(v){
  if(!v||reduced)return;
  prep(v);
  var p=v.play();
  if(p&&p.catch)p.catch(function(){/* blocked (e.g. Low Power Mode): retried on next gesture */});
}
function syncBackground(){
  if(!bg)return;
  if(desktop.matches&&hv&&visible(hv)&&!reduced){
    try{if(hv.readyState>=1&&bg.readyState>=1)bg.currentTime=hv.currentTime}catch(e){}
    play(bg);
  }else bg.pause();
}
function kick(){
  vids.forEach(function(v){if(v.paused&&wanted(v))play(v)});
  syncBackground();
}

vids.forEach(function(v){
  prep(v);
  v.addEventListener('loadeddata',function(){if(v.paused&&wanted(v))play(v)});
  v.addEventListener('canplay',function(){if(v.paused&&wanted(v))play(v)});
});

if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    var v=e.target;
    if(e.isIntersecting){
      if(v===bg)syncBackground();else play(v);
      if(v===hv)syncBackground();
    }else{
      v.pause();
      if(v===hv&&bg)bg.pause();
    }
  })},{threshold:.1});
  vids.forEach(function(v){io.observe(v)});
}else{vids.forEach(play);syncBackground()}

/* iOS only lets play() through after a real user gesture when autoplay was blocked */
['touchend','pointerup','click','keydown'].forEach(function(g){addEventListener(g,kick,{passive:true})});
addEventListener('pageshow',kick);
document.addEventListener('visibilitychange',function(){if(!document.hidden)kick()});
addEventListener('resize',syncBackground);
kick();
})();
