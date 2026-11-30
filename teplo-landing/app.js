const form=document.querySelector('#order-form'),status=document.querySelector('#status'),button=form.querySelector('button');
let captchaId;
(async()=>{try{const r=await fetch('/.netlify/functions/config');if(!r.ok)throw Error();const c=await r.json();if(c.siteKey){window.captchaReady=()=>{captchaId=turnstile.render('#captcha',{sitekey:c.siteKey,theme:'dark'});};const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?onload=captchaReady&render=explicit';s.async=true;document.head.append(s);}}catch{status.textContent='Форма стане доступною після налаштування сайту.';}})();
form.addEventListener('submit',async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(form));if(!/^(?:\+?380|0)\d{9}$/.test(data.phone.replace(/[\s()\-]/g,''))){status.textContent='Введіть український номер, наприклад +380671234567.';return;}button.disabled=true;status.textContent='Надсилаємо заявку…';try{const r=await fetch('/.netlify/functions/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await r.json();if(!r.ok)throw Error(result.error||'Не вдалося надіслати заявку. Спробуйте ще раз.');form.reset();status.textContent='Дякуємо! Заявку надіслано. Ми зв’яжемося з вами для підтвердження.';}catch(err){status.textContent=err.message;}finally{button.disabled=false;if(captchaId!==undefined)turnstile.reset(captchaId);}});

// Keep the floating purchase bar away from the form and phone keyboard.
const mobileBuy=document.querySelector('.mobile-buy');
if(mobileBuy && 'IntersectionObserver' in window){
 new IntersectionObserver(entries=>{mobileBuy.classList.toggle('is-hidden',entries[0].isIntersecting);},{threshold:0}).observe(form);
}
