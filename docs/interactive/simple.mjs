import {pk,grid,posterior,samples,band} from './models.mjs';
const defaults={journey:2,people:8,balance:2,clues:0};
const start=(title)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" role="img" aria-label="${title}"><title>${title}</title>`;
const dot=(x,y,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#faefdd" stroke="#d68c3c" stroke-width="2"/>`;
function person(x,y){return `<g transform="translate(${x} ${y})" fill="#96adaa" fill-opacity=".2" stroke="#73888d" stroke-width="2"><circle cx="0" cy="0" r="24"/><path d="M-48 136V68Q-48 35 0 35Q48 35 48 68V136M-25 80V136M25 80V136" fill="none"/></g>`;}
function level(x,y,value,label){let h=Math.min(110,value*34);return `<rect x="${x}" y="${y}" width="46" height="115" rx="8" fill="#96adaa" fill-opacity=".13"/><rect x="${x+4}" y="${y+111-h}" width="38" height="${h}" rx="4" fill="#96adaa"/><text x="${x+23}" y="${y+139}" text-anchor="middle" font-size="14">${label}</text>`;}
for(const id of Object.keys(defaults)){let input=document.getElementById('control-'+id),picture=document.getElementById('picture-'+id),out=document.getElementById('value-'+id),answer=document.getElementById('answer-'+id);
function render(){let n=+input.value,s='',text='';
if(id==='journey'){
s=start('A tablet enters the mouth, passes to the stomach and intestine, and medicine is absorbed into the blood. The liver and kidneys help remove it.');
s+=`<defs><marker id="route-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10" fill="none" stroke="#73888d" stroke-width="1.5"/></marker></defs>
<g stroke="#73888d" stroke-width="2" fill="none"><path d="M180 98Q157 119 157 150V268M238 98Q263 119 263 150V268"/><path d="M182 95Q171 77 176 50Q181 25 207 25Q238 25 239 56V78Q236 99 213 102Z"/><path d="M177 66H191"/><path d="M186 70Q200 77 202 108V137" stroke="#c39d70" stroke-width="4"/><path d="M202 135Q224 125 231 150Q237 174 214 179Q191 179 190 164Q187 148 202 146" fill="#d3b795" fill-opacity=".35"/><path d="M207 181Q182 183 182 194Q182 204 222 204Q241 205 232 216Q227 222 188 218Q178 221 183 232Q188 242 222 237" stroke="#c39d70" stroke-width="5"/></g>
<g transform="translate(55 48) rotate(-20)"><rect width="38" height="18" rx="9" fill="#d3b795" stroke="#73888d"/><path d="M19 0V18" stroke="#73888d"/></g>
<g stroke="#73888d" stroke-width="1.8" stroke-dasharray="6 5" fill="none" marker-end="url(#route-arrow)"><path d="M98 57Q130 48 169 66"/><path d="M240 213Q280 196 309 182"/><path d="M374 205V248"/></g>
<rect x="319" y="104" width="108" height="101" rx="27" fill="#96adaa" fill-opacity=".15" stroke="#73888d" stroke-width="2"/>
<text x="373" y="92" text-anchor="middle" font-size="17">Blood</text>
<text x="25" y="100" font-size="16">1. Swallow</text><text x="24" y="154" font-size="15">Stomach</text><path d="M103 150H184" stroke="#96adaa"/>
<text x="24" y="220" font-size="15">Intestine</text><path d="M100 217H174" stroke="#96adaa"/>
<text x="290" y="228" text-anchor="middle" font-size="15">2. Absorb</text>
<text x="373" y="270" text-anchor="middle" font-size="15">3. Remove</text><text x="373" y="292" text-anchor="middle" font-size="13">Liver and kidneys</text>
<text x="165" y="309" text-anchor="middle" font-size="13">Simplified body diagram</text>`;
let count=Math.round(pk(n)*6);for(let i=0;i<count;i++)s+=dot(337+i%4*23,124+Math.floor(i/4)*21,4);
out.textContent=n+' hours after the tablet';text=n===0?'The tablet has just been swallowed. The blood is still empty of this medicine.':n<=2?'After the tablet breaks down, medicine passes through the wall of the intestine into the blood. This is called absorption.':'Medicine has entered the blood. The liver and kidneys help the body remove it. Absorption and removal can happen at the same time.';
}
if(id==='people'){
s=start('Same dose, same time: the bar beside Person A falls more slowly than the bar beside Person B. Both bars use the same scale.');
s+=person(85,65)+person(325,65);s+=level(148,100,pk(n,100,2),'Slower removal')+level(388,100,pk(n,100,6),'Faster removal');
s+=`<text x="240" y="23" text-anchor="middle" font-size="18">Same dose · same time</text><text x="85" y="225" text-anchor="middle" font-size="16">Person A</text><text x="325" y="225" text-anchor="middle" font-size="16">Person B</text><text x="240" y="285" text-anchor="middle" font-size="15">A taller bar means more medicine in the blood</text><text x="240" y="307" text-anchor="middle" font-size="13">Both bars use the same scale</text>`;
out.textContent=n+' hours after the same dose';text=n===0?'Both people have just taken the same dose.':`Person B removes the medicine faster. At this time, less remains in their blood. That alone does not tell us how well their treatment works.`;
}
if(id==='balance'){
s=start('Possible benefit levels off as the amount increases, while possible unwanted effects grow. These are illustrative, not measured probabilities.');
let benefit=[.18,.43,.65,.76,.8][n-1],harm=[.08,.14,.29,.57,.88][n-1];
s+=`<text x="240" y="30" text-anchor="middle" font-size="18">More is not always better</text>`;
for(let [y,label,value,color] of [[85,'Possible help',benefit,'#96adaa'],[190,'Possible unwanted effects',harm,'#d3b795']]){
s+=`<text x="40" y="${y-15}" font-size="17">${label}</text><rect x="40" y="${y}" width="400" height="28" rx="14" fill="${color}" opacity=".15"/><rect x="40" y="${y}" width="${400*value}" height="28" rx="14" fill="${color}"/><text x="40" y="${y+50}" font-size="13">Less</text><text x="440" y="${y+50}" text-anchor="end" font-size="13">More</text>`;
}s+=`<text x="240" y="300" text-anchor="middle" font-size="13">Illustrative only · not measured chances</text>`;
out.textContent=['A little','A little more','In the middle','More','Much more'][n-1];text=n<3?'Too little medicine may not help enough. Unwanted effects are still possible, even at a low dose.':n===3?'Doctors weigh the hoped-for benefit against possible unwanted effects. There is no single right amount for everyone.':'Here, adding more medicine brings little extra help, while unwanted effects grow. The balance differs between medicines and people.';
}
if(id==='clues'){let data=samples(4.5,n),a=band(posterior(data),grid(0,30,80)),X=x=>40+x/30*400,Y=y=>265-y*68;let path=arr=>arr.map((p,i)=>(i?'L':'M')+X(p.x)+','+Y(p.y)).join(' ');s=start('Dots are blood measurements, the dashed line is the model estimate, and shading shows the range of possibilities');s+=`<path d="${path(a.map(p=>({x:p.x,y:p.hi})))} ${path([...a].reverse().map(p=>({x:p.x,y:p.lo}))).replace(/^M/,'L')}Z" fill="#96adaa" opacity=".3"/><path d="${path(a)}" class="ink" fill="none" stroke-width="2" stroke-dasharray="7 6"/><path d="M40 35V265H440" stroke="#73888d" fill="none"/><text x="40" y="22" font-size="15">More medicine in the blood ↑</text><text x="240" y="305" text-anchor="middle" font-size="15">Time after a dose →</text>`;for(let p of data)s+=dot(X(p.x),Y(p.y),6);out.textContent=n+' blood sample'+(n===1?'':'s');text=n===0?'The shaded area shows a range of possibilities before we have any measurements from this person.':'The dots are blood measurements. They help narrow the possibilities, but they do not tell us everything. The computer model joins the clues together.';}
picture.innerHTML=s+'</svg>'+(id==='clues'?'<p class="figure-key">Orange dots: blood samples<br>Dashed line: model estimate<br>Shading: range of possibilities</p>':'');answer.textContent=text;}
input.addEventListener('input',render);document.querySelector(`[data-reset="${id}"]`).onclick=()=>{input.value=defaults[id];render();};render();}
