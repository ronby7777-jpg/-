const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
module.exports=function harness(options={}) {
 let elapsed=0;const listeners={};let document;
 class Element {
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.disabled=false;this.hidden=false;this.value='';this._html='';this.parentElement=null}
  set innerHTML(v){this._html=v;this.children=[];if(v.includes('class="cards"')){const cards=new Element();cards.className='cards';this.append(cards)}}
  get innerHTML(){return this._html}
  append(e){e.parentElement=this;this.children.push(e)}
  insertAdjacentHTML(_,s){this._html+=s}
  add(e){this.append(e)}
  focus(){document.activeElement=this}
  blur(){document.activeElement=null}
  click(){elapsed+=800;if(!this.disabled)this.onclick?.()}
  closest(selector){return selector==='#debug'?(this.id==='debug'?this:this.parentElement?.closest(selector)):null}
  querySelector(selector){return this.querySelectorAll(selector)[0]||null}
  querySelectorAll(selector){const all=this.children.flatMap(e=>[e,...e.querySelectorAll('*')]);if(selector==='*')return all;if(selector==='.cards')return all.filter(e=>e.className==='cards');if(selector.startsWith('button'))return all.filter(e=>e.tagName==='BUTTON'&&(!selector.includes('not')||!e.disabled));return all.filter(e=>e.tagName===selector.toUpperCase())}
  getContext(){return new Proxy({measureText:s=>({width:String(s).length*10})},{get:(o,k)=>o[k]||(()=>{})})}
  addEventListener(name,fn){this[name]=fn}
  removeAttribute(){}setAttribute(){}
 }
 const canvas=new Element('canvas'),panel=new Element(),debug=new Element();debug.id='debug';
 document={activeElement:null,hidden:false,querySelector:s=>s==='canvas'||s==='#game'?canvas:s==='#panel'?panel:debug,createElement:t=>new Element(t),addEventListener:(k,f)=>listeners[k]=f};
 const math=Object.create(Math);let seed=options.seed||1234567;math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const data=options.storage||new Map();
 const box={console,Math:math,Set,URLSearchParams,location:{search:options.debug?'?debug=1':''},document,localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},requestAnimationFrame(){},addEventListener:(k,f)=>listeners[k]=f,Option:function(text,value){this.text=text;this.value=value},performance:{now:()=>elapsed}};
 box.window=box;vm.createContext(box);
 const names=['config','audio','combat','game','icons','ui','player','input','renderer','debug','regions','journey','music','scenery','world','feedback'];
 if(options.presentation)names.push('presentation');names.push('revision','pixel-art');
 for(const name of names)vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',name+'.js'),'utf8'),box,{filename:name+'.js'});
 vm.runInContext('SOUND.init=()=>{};SOUND.play=()=>{};',box);
 return {box,panel,document,listeners,storage:data,run:code=>vm.runInContext(code,box)};
};
