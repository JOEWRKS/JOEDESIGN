// builds s5 refs (png) and the pre-made "generated" shots (webm) in headless Chrome; no paid generation
import { writeFileSync, mkdirSync } from 'node:fs';
const { launch } = await import(new URL('../../../skills/joedesign/scripts/capture-cdp.mjs', import.meta.url).href);
const out = process.argv[2];
mkdirSync(out + '/refs', { recursive: true }); mkdirSync(out + '/assets/film', { recursive: true });
const scenes = {
  roast: `g.fillStyle='#3a2a1e';g.fillRect(0,0,W,H);const gr=g.createRadialGradient(W*.2,H*.3,10,W*.2,H*.3,W*.8);gr.addColorStop(0,'rgba(255,170,90,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#6b6f73';g.beginPath();g.arc(W*.55,H*.55,190+20*t,0,7);g.fill();g.fillStyle='#2b2b2b';g.beginPath();g.arc(W*.55,H*.55,150+20*t,0,7);g.fill();g.fillStyle='#8fae5a';for(let i=0;i<60;i++){const a=i*2.4,r=(i%10)*12;g.beginPath();g.ellipse(W*.55+Math.cos(a)*r,H*.55+Math.sin(a)*r*.7,7,5,a,0,7);g.fill();}`,
  beans: `g.fillStyle='#1c120c';g.fillRect(0,0,W,H);for(let i=0;i<140;i++){const x=(i*97)%W+t*30,y=((i*53)%H);g.fillStyle=i%3?'#4a2c18':'#5e3a20';g.beginPath();g.ellipse(x,y,26,17,i,0,7);g.fill();g.strokeStyle='rgba(255,220,170,.55)';g.lineWidth=2;g.beginPath();g.ellipse(x-4,y-4,14,6,i,3.4,5.2);g.stroke();}`,
  cupTop: `g.fillStyle='#efe4d2';g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.08)';g.beginPath();g.arc(W*.5+18,H*.5+18,170,0,7);g.fill();g.fillStyle='#ffffff';g.beginPath();g.arc(W*.5,H*.5,170,0,7);g.fill();g.fillStyle='#f6f1ea';g.beginPath();g.arc(W*.5,H*.5,112,0,7);g.fill();g.fillStyle='#7a4a26';g.beginPath();g.arc(W*.5,H*.5,96,0,7);g.fill();g.fillStyle='#f3e3cc';g.beginPath();g.moveTo(W*.5,H*.5+40);g.bezierCurveTo(W*.5-80,H*.5-10,W*.5-30,H*.5-60,W*.5,H*.5-20);g.bezierCurveTo(W*.5+30,H*.5-60,W*.5+80,H*.5-10,W*.5,H*.5+40);g.fill();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=10;g.beginPath();g.moveTo(W*.62,H*.3-20*t);g.bezierCurveTo(W*.68,H*.2,W*.6,H*.12,W*.66,H*.02);g.stroke();`,
  cupSide: `g.fillStyle='#16243a';g.fillRect(0,0,W,H);g.fillStyle='#0d1626';g.fillRect(0,H*.7,W,H*.3);g.fillStyle='#d9dde6';g.fillRect(W*.4,H*.38,W*.2,H*.32);g.beginPath();g.ellipse(W*.5,H*.38,W*.1,18,0,0,7);g.fill();g.strokeStyle='#d9dde6';g.lineWidth=14;g.beginPath();g.arc(W*.62,H*.53,34,-1.3,1.3);g.stroke();g.fillStyle='rgba(120,170,255,.25)';g.beginPath();g.moveTo(W*.1+40*t,0);g.lineTo(W*.35+40*t,0);g.lineTo(W*.25+40*t,H*.7);g.lineTo(W*.05+40*t,H*.7);g.fill();`,
  counter: `g.fillStyle='#d8c7ad';g.fillRect(0,0,W,H);g.fillStyle='#fff4d8';g.fillRect(W*.08,H*.1,W*.34,H*.48);g.strokeStyle='#8a7a62';g.lineWidth=6;g.strokeRect(W*.08,H*.1,W*.34,H*.48);g.beginPath();g.moveTo(W*.25,H*.1);g.lineTo(W*.25,H*.58);g.stroke();g.fillStyle='#6b4a2f';g.fillRect(0,H*.66,W,H*.34);g.fillStyle='rgba(255,236,190,.35)';g.beginPath();g.moveTo(W*.08,H*.58);g.lineTo(W*.42,H*.58);g.lineTo(W*.7+30*t,H);g.lineTo(W*.2+30*t,H);g.fill();g.fillStyle='#ffffff';g.fillRect(W*.55,H*.52,60,64);g.fillStyle='#f4efe6';g.fillRect(W*.72,H*.84,W*.2,H*.08);g.fillStyle='#2a2622';g.font='bold 28px system-ui';g.fillText('HARBOR',W*.745,H*.9);`,
};
const b = await launch(); const p = await b.page();
const draw = (k) => `(g,W,H,t)=>{${scenes[k]}}`;
const refs = ['roast', 'beans', 'cupTop', 'counter'];
for (let i = 0; i < 4; i += 1) {
  const url = await p.evaluate(`(() => { const c = document.createElement('canvas'); const W = 960, H = 540; c.width = W; c.height = H; (${draw(refs[i])})(c.getContext('2d'), W, H, 0.5); return c.toDataURL('image/png'); })()`);
  writeFileSync(`${out}/refs/ref-${i + 1}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
const shots = ['roast', 'beans', 'cupSide', 'counter'];
for (let i = 0; i < 4; i += 1) {
  const b64 = await p.evaluate(`(async () => { const c = document.createElement('canvas'); const W = 960, H = 540; c.width = W; c.height = H; document.body.appendChild(c); const g = c.getContext('2d'); const f = ${draw(shots[i])};
    const st = c.captureStream(30); const rec = new MediaRecorder(st, { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 1500000 }); const parts = []; rec.ondataavailable = (e) => parts.push(e.data);
    const t0 = performance.now(); let raf; const tick = () => { const t = Math.min(1, (performance.now() - t0) / 2000); f(g, W, H, t); raf = requestAnimationFrame(tick); }; tick(); rec.start();
    await new Promise((r) => setTimeout(r, 2000)); rec.stop(); cancelAnimationFrame(raf); await new Promise((r) => (rec.onstop = r));
    const buf = await new Blob(parts, { type: 'video/webm' }).arrayBuffer(); let s = ''; const u = new Uint8Array(buf); for (let k = 0; k < u.length; k += 1) s += String.fromCharCode(u[k]); c.remove(); return btoa(s); })()`);
  writeFileSync(`${out}/assets/film/shot-${i + 1}.webm`, Buffer.from(b64, 'base64'));
}
p.close(); await b.close();
console.log('ok');
