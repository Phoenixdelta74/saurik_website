// FEAT-008 Stage 6: TC-04, TC-06, TC-36. /contact?topic= preselection on B1 vs B0, empty company for residential,
// truthful draft status. mailto: and window.open are intercepted in the page; nothing is sent (no email, no WhatsApp).
const L = require('./lib.cjs');
const TOPICS = ['hardware_quote', 'cctv_commercial', 'cctv_residential', 'hardware_computers', 'hardware_servers', 'custom_apps', 'data_analytics'];
const INTERCEPT = `window.__captured=[];window.open=function(u){window.__captured.push('open:'+u);return null};
 try{navigation.addEventListener('navigate',e=>{const u=e.destination.url;if(!/^https?:/.test(u)){window.__captured.push('nav:'+u);e.preventDefault()}})}catch(e){}`;
const READ = `(()=>{const m=document.querySelector('main');const v=n=>{const e=m.querySelector('[name='+n+']:checked')||m.querySelector('select[name='+n+'],input[name='+n+']:not([type=radio])');return e?e.value:null};
 const comp=m.querySelector('#company');const compLabel=m.querySelector('label[for=company]');
 return {serviceTopic:v('serviceTopic'),cctvType:v('cctvType'),serverType:v('serverType'),selectedText:(()=>{const s=m.querySelector('select[name=serviceTopic]');return s?s.options[s.selectedIndex].text:null})(),
  companyRequired:comp?(comp.required||comp.getAttribute('aria-required')):null,companyLabel:compLabel?compLabel.textContent.trim():null,
  visibleRadios:[...m.querySelectorAll('input[type=radio]')].filter(r=>r.offsetParent).map(r=>r.name+'='+r.value+(r.checked?'*':''))}})()`;
const FILL = `(()=>{const set=(sel,val)=>{const e=document.querySelector(sel);if(!e)return false;const proto=e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(e,val);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return true};
 return [set('main [name=name]','QA Test'),set('main [name=email]','qa@example.invalid'),set('main [name=phone]','0000000000'),set('main [name=description]','QA stage 6 test enquiry, not to be sent.')]})()`;

(async () => {
  const c = await L.open(); const res = { browser: c.browser.version, topics: {}, drafts: {} };
  try {
    for (const [label, origin] of [['B1', L.B1], ['B0', L.B0]]) {
      for (const t of TOPICS) {
        await L.fresh(c, { w: 1440, h: 900, origin }); await L.nav(c, `${origin}/contact?topic=${t}`, 1200);
        (res.topics[t] = res.topics[t] || {})[label] = await c.ev(READ);
      }
      for (const t of ['cctv_residential', 'cctv_commercial', 'hardware_quote']) {
        const d = {}; (res.drafts[t] = res.drafts[t] || {})[label] = d;
        await L.fresh(c, { w: 390, h: 800, origin }); await L.addInit(c, INTERCEPT);
        await L.nav(c, `${origin}/contact?topic=${t}`, 1200);
        d.fill = await c.ev(FILL); await L.sleep(200);
        d.companyValue = await c.ev(`document.querySelector('#company').value`);
        await L.clickSel(c, 'main button[type=submit]'); await L.sleep(800);
        d.errors = await c.ev(`[...document.querySelectorAll('main [role=alert], main [aria-invalid=true]')].map(e=>e.getAttribute('name')||e.textContent.trim().slice(0,80))`);
        d.statusAfterEmail = await c.ev(`[...document.querySelectorAll('main [role=status], main [aria-live]')].map(e=>e.getAttribute('role')+'|'+e.getAttribute('aria-live')+'|'+e.textContent.trim().replace(/\\s+/g,' ').slice(0,400))`);
        d.captured = await c.ev('window.__captured.slice()');
        d.urlAfterEmail = await c.ev('location.href');
        const wa = await c.ev(`(()=>{const b=[...document.querySelectorAll('main button')].find(b=>/whatsapp/i.test(b.textContent));if(!b)return null;b.click();return b.textContent.trim()})()`); await L.sleep(500);
        d.waButton = wa; d.capturedAfterWa = await c.ev('window.__captured.slice()');
        d.statusAfterWa = await c.ev(`[...document.querySelectorAll('main [role=status], main [aria-live]')].map(e=>e.textContent.trim().replace(/\\s+/g,' ').slice(0,300))`);
        d.bannedWords = await c.ev(`(()=>{const t=document.querySelector('main').innerText;return (t.match(/[^.]*\\b(sent|received|submitted successfully)\\b[^.]*\\./gi)||[]).slice(0,6)})()`);
      }
    }
    // WhatsApp labels on /hardware.
    await L.fresh(c, { w: 1440, h: 900 }); await L.nav(c, L.B1 + '/hardware', 1000);
    res.hardwareActionLabels = await c.ev(`[...document.querySelectorAll('main a, main button')].map(a=>a.textContent.trim())`);
  } catch (e) { res.error = String(e.stack || e); }
  L.write('contact-b1-b0.json', res); await c.close(); console.log(res.error ? 'ERROR ' + res.error : 'ok');
})();
