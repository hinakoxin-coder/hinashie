// Lightweight route/render smoke test; not a browser/layout substitute.
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const dir=path.resolve(__dirname,"../fukuoka-trip-deploy");
const M=require(path.join(dir,"commu-model.js"));
const source=fs.readFileSync(path.join(dir,"commu-ui.js"),"utf8");
class Element {
  constructor(tag){this.tagName=tag;this.children=[];this.className="";this._text="";this.listeners={};this.value="";this.checked=false;}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(x=>x.textContent??String(x)).join("");}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this._text="";this.children=nodes;}
  setAttribute(name,value){this[name]=value;}
  addEventListener(type,fn){this.listeners[type]=fn;}
  walk(){return [this,...this.children.flatMap(c=>typeof c.walk==="function"?c.walk():[])];}
  scrollIntoView(){}
}
async function render(query=""){
  const app=new Element("main");app.id="commu-app";
  const document={title:"",createElement:t=>new Element(t),getElementById:id=>app.walk().find(el=>el.id===id)};
  const context={document,window:{CommuModel:M},URLSearchParams,location:{search:query,hash:""},fetch:async p=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(dir,p),"utf8"))}),requestAnimationFrame:fn=>fn()};
  vm.runInNewContext(source,context);
  for(let i=0;i<5;i++)await new Promise(resolve=>setImmediate(resolve));
  return {app,document};
}
const cls=(app,name)=>app.walk().filter(e=>e.className.split(" ").includes(name));
test("list renders five categories, four people, real filters and search",async()=>{
  const {app}=await render();
  assert.equal(cls(app,"commu-card").length,1);
  assert.equal(app.walk().filter(e=>e.type==="checkbox").length,9);
  const box=app.walk().find(e=>e.type==="checkbox"&&e.value==="support");
  box.checked=true;box.listeners.change();
  assert.equal(cls(app,"commu-card").length,0);
  box.checked=false;box.listeners.change();
  assert.equal(cls(app,"commu-card").length,1);
  const search=app.walk().find(e=>e.type==="search");
  search.value="寝具";search.listeners.input();
  assert.equal(cls(app,"commu-card").length,1);
  search.value="未登録の字";search.listeners.input();
  assert.equal(cls(app,"commu-card").length,0);
});
test("detail renders evidence, claim separation, source timestamp and unknown story context",async()=>{
  const {app}=await render("?commu=music-misuzu-kaisou-lullaby");
  assert.equal(cls(app,"commu-evidence").length,11);
  assert.equal(cls(app,"commu-claim").length,6);
  assert.equal(cls(app,"inference").length,1);
  const ev=app.walk().find(e=>e.id==="evidence-e02");
  assert.equal(cls(ev,"commu-timestamp")[0].href,"https://www.youtube.com/watch?v=-RXnJy-lTLQ&t=90s");
  assert.ok(app.textContent.includes("作中の場所: 未確認"));
  const search=app.walk().find(e=>e.type==="search");search.value="寝具";search.listeners.input();
  assert.equal(cls(app,"commu-evidence").length,1);
});
test("character route displays derived claims and rejects unknown ids",async()=>{
  const view=await render("?character=misuzu");
  assert.ok(view.app.textContent.includes("秦谷美鈴の根拠付き情報"));
  assert.ok(cls(view.app,"commu-claim").length>=5);
  for(const [query,message] of [["?commu=missing","コミュが見つかりません"],["?character=missing","人物が見つかりません"]]){
    const {app}=await render(query);assert.ok(app.textContent.includes(message));
  }
});
