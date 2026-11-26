(function(){var t=document.getElementById('igtab'),b=document.getElementById('igbtn');
b.addEventListener('click',function(){var o=t.classList.toggle('open');b.setAttribute('aria-expanded',o)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){t.classList.remove('open');b.setAttribute('aria-expanded','false')}});})();

(function(){
var clamp=function(v){return Math.max(0,Math.min(1,v))};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var bar=document.getElementById('bar'),nav=document.getElementById('nav');
var meal=document.getElementById('meal'),sig=document.getElementById('sig');
var caps=[].slice.call(document.querySelectorAll('#cap div'));
var dishes=[1,2,3,4,5].map(function(i){return document.getElementById('d'+i)});
var track=document.getElementById('track');
var blobs=[].slice.call(document.querySelectorAll('.blob'));
var big=document.getElementById('big');
var words=big.textContent.trim().split(' ');
big.innerHTML=words.map(function(w){return '<span>'+w+'</span>'}).join(' ');
var spans=[].slice.call(big.querySelectorAll('span'));
function prog(el){var r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))}
function update(){
  var y=window.scrollY,h=document.documentElement.scrollHeight-innerHeight;
  bar.style.transform='scaleX('+(h>0?y/h:0)+')';
  nav.classList.toggle('solid',y>innerHeight*.7);
  if(!reduce)blobs.forEach(function(b){b.style.transform='translateY('+(y*parseFloat(b.dataset.p))+'px) rotate('+(y*.04)+'deg)'});
  var p=prog(meal),step=Math.min(5,Math.floor(p*6));
  caps.forEach(function(c,i){c.classList.toggle('on',i===step)});
  dishes.forEach(function(d,i){
    var t=reduce?1:clamp((p*6-(i+0.2))/0.9);
    d.style.opacity=t;
    d.style.transform='translateY('+((1-t)*-90)+'px) scale('+(0.6+0.4*t)+')';
  });
  var q=prog(sig),dist=track.scrollWidth-innerWidth*0.9;
  track.style.transform='translateX('+(-q*Math.max(0,dist))+'px)';
  var br=big.getBoundingClientRect(),bp=clamp((innerHeight*0.85-br.top)/(innerHeight*0.55));
  var n=Math.round(bp*spans.length);
  spans.forEach(function(s,i){s.classList.toggle('lit',reduce||i<n)});
}
var tick=false;
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){update();tick=false})}},{passive:true});
addEventListener('resize',update);update();
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.25});
  document.querySelectorAll('.rev').forEach(function(r,i){r.style.transitionDelay=(i*120)+'ms';io.observe(r)});
}else{document.querySelectorAll('.rev').forEach(function(r){r.classList.add('in')})}
})();

/* ===== SETTINGS: change these two lines ===== */
var ACCESS_KEY='YOUR_WEB3FORMS_ACCESS_KEY'; /* free key from web3forms.com, sent to the email you enter there */
var FALLBACK_EMAIL='you@example.com';       /* used only if the key above is not set yet */
(function(){
var f=document.getElementById('mform'),st=document.getElementById('fstat'),b=document.getElementById('fbtn');
f.addEventListener('submit',function(e){
  e.preventDefault();
  var d=new FormData(f),name=(d.get('name')||'').trim(),phone=(d.get('phone')||'').trim(),msg=(d.get('message')||'').trim();
  st.className='';
  if(d.get('botcheck'))return;
  if(!name||!phone||!msg){st.textContent='Please fill in your name, phone number and message.';st.className='err';return}
  if(ACCESS_KEY.indexOf('YOUR_')===0){
    location.href='mailto:'+FALLBACK_EMAIL+'?subject='+encodeURIComponent('Website message from '+name)+'&body='+encodeURIComponent(msg+'\n\nName: '+name+'\nPhone: '+phone);
    st.textContent='Opening your email app...';return;
  }
  b.disabled=true;st.textContent='Sending...';
  fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify({access_key:ACCESS_KEY,subject:'New website message from '+name,from_name:'Toasted Vazhayila website',name:name,phone:phone,message:msg})})
  .then(function(r){return r.json()})
  .then(function(j){if(j.success){st.textContent='Thank you! We have received your message.';st.className='ok';f.reset()}else{throw new Error(j.message)}})
  .catch(function(){st.textContent='Could not send. Please message us on WhatsApp instead.';st.className='err'})
  .then(function(){b.disabled=false});
});
})();
