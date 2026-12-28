'use strict';/* maths, colours and stubs that the 3D cast needs */
const W=1080,H=1920,TL={end:1e9,lines:[]},CAPBASE={},CAPS={},LU={};
const C={red:'#fa473d',amber:'#fda40e',teal:'#05a4a0',blue:'#156cbc',violet:'#6b4bd8',ink:'#0b0b10',night:'#0d1022',paper:'#f4f1ea',white:'#ffffff',green:'#1fb56b'};
let ACC=[C.red,C.amber,C.teal,C.blue,C.violet];
const theme=o=>{Object.assign(C,o);ACC=o.accents||[C.red,C.amber,C.teal,C.blue,C.violet]};
// ---------- maths and easing
const rad=Math.PI/180,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sg=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,p)=>a+(b-a)*p;
const eo=x=>1-Math.pow(1-cl(x),4),ei=x=>Math.pow(cl(x),3),io=x=>{x=cl(x);return x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2};
const spr=(x,z=.5,w=16)=>{if(x<=0)return 0;const q=Math.sqrt(1-z*z);return 1-Math.exp(-z*w*x)*(Math.cos(w*q*x)+z/q*Math.sin(w*q*x))};  // spring 0 -> 1, overshoots
const hit=(t,t0,k=11)=>t<t0?0:Math.exp(-(t-t0)*k);                              // 1 at the hit, decays: use for squash, shake, flash
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}; // seeded noise, never Math.random
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.round(cl(k<0?v*(1+k):v+(255-v)*k,0,255));return'#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')};
const isDark=c=>{const m=/^#([0-9a-f]{6})/i.exec(c);if(!m)return true;const n=parseInt(m[1],16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))<140};
