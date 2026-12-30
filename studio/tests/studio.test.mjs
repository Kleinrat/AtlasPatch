// Exercises the bundled browser scripts with a DOM/canvas test double. No external network.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import vm from "node:vm";
import path from "node:path";
import {fileURLToPath} from "node:url";
import Zip from "../vendor/jszip.cjs";
import PNG from "../vendor/pngjs.cjs";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.value="";this.classList={toggle(){}};}
  append(...els){this.children.push(...els);}
  setAttribute(key,value){this[key]=value;}
  querySelectorAll(tag){return this.children.filter(el=>el.tag===tag);}
  replaceChildren(...els){this.children=els;if(els[0]?.tag==="option")this.value=els[0].value;}
  getContext(){return {createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},strokeRect(){},
    fillRect:(...rect)=>{this.lastFill=rect;}};}
  scrollIntoView(){}
  focus(){this.focused=true;}
  remove(){}
  click(){return this.onclick?.();}
}
async function openStudio(search="",duringStartup){
  const html=await fs.readFile(path.join(root,"AtlasPatch-Studio.html"),"utf8");
  const scripts=[...html.matchAll(/<script(?: type="module")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  assert.equal(scripts.length,3);
  const elements=new Map([...html.matchAll(/<(\w+)\b[^>]*\bid="([^"]+)"/g)].map(m=>[m[2],new Element(m[1])]));
  const get=id=>{assert.ok(elements.has(id),"missing "+id);return elements.get(id);};
  for(const side of ["before","after"]){
    get(side+"Frame").parentElement={clientWidth:80,clientHeight:64};
    get(side).clientWidth=160;get(side).clientHeight=128;
  }
  get("policy").value="auto";get("zoom").value="fit";
  const blobs=new Map(),downloads=new Map();
  const document={getElementById:get,createElement(tag){
    const el=new Element(tag);if(tag==="a")el.click=()=>downloads.set(el.download,blobs.get(el.href));return el;
  },body:new Element("body")};
  const fakeURL={createObjectURL(blob){const id="blob:"+blobs.size;blobs.set(id,blob);return id;},revokeObjectURL(){}};
  const context=vm.createContext({document,console,TextEncoder,TextDecoder,crypto,Promise,Uint8Array,Uint8ClampedArray,
    Uint16Array,Uint32Array,ArrayBuffer,DataView,Blob,URL:fakeURL,URLSearchParams,location:{search},atob,btoa,setImmediate,
    setTimeout:(f,delay,...args)=>{if(delay!==15000)return setTimeout(f,delay,...args);},clearTimeout,
    Option:class extends Element{constructor(label,value){super("option");this.textContent=label;this.value=value;}}});
  vm.runInContext("globalThis.window=globalThis;globalThis.self=globalThis",context);
  for(const lib of scripts.slice(0,2))vm.runInContext(lib,context);
  const ready=vm.runInContext("(async()=>{"+scripts[2].replace(/^export (?=function|const)/gm,"")+"})()",context,{importModuleDynamically:vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER});
  duringStartup?.(get);
  await ready;
  return {get,downloads,context};
}
test("import, replay and download wait for the first atlas while the engine loads",async()=>{
  const actions=["savePatch","saveTarget","saveBase","saveBest","verify","quickVerify","benchmark","policy",
    "replacement","patchFile","baseDir","targetDir","reuseBase","rawOld","rawNew"];
  const {get,downloads}=await openStudio("",read=>{
    for(const id of [...actions,"saveReport","saveReplay"])assert.equal(read(id).disabled,true,id);
    assert.match(read("message").textContent,/载入/);
  });
  for(const id of actions)assert.equal(get(id).disabled,false,id);
  assert.equal(get("saveReport").disabled,true);
  assert.equal(get("saveReplay").disabled,true);
  get("savePatch").click();
  assert.ok(downloads.get("update.atpatch").size>0);
});
test("first screen shows actual download sizes, replay results and the zero transfer case",async()=>{
  const {get,downloads}=await openStudio();
  const select=key=>get("scenarios").children.find(b=>b.dataset.key===key).click();
  const bytes=()=>Number(get("decisionCost").textContent.replace(/,/g,"").replace(/ B$/,""));
  assert.equal(get("decisionTitle").textContent,"建议发送补丁");
  assert.match(get("sceneQuestion").textContent,/道具换色/);
  assert.match(get("decisionWhy").textContent,/420 个像素改变/);
  await get("saveBest").click();
  assert.equal(bytes(),downloads.get("update.atpatch").size);
  assert.equal(get("quickVerify").hidden,false);
  await get("quickVerify").click();
  assert.match(get("quickStatus").textContent,/校验通过/);
  assert.equal(get("saveReplay").disabled,false);
  await select("font");
  assert.doesNotMatch(get("sceneQuestion").textContent,/道具换色/);
  assert.equal(get("quickStatus").textContent,"");
  assert.equal(get("quickVerify").hidden,true);
  assert.equal(get("decisionTitle").textContent,"建议发送完整新版");
  await get("saveBest").click();
  assert.equal(bytes(),downloads.get("target-atlas.zip").size);
  await select("same");
  assert.equal(get("decisionTitle").textContent,"跳过传输");
  assert.equal(bytes(),0);
  assert.equal(get("saveBest").disabled,true);
});
test("built offline UI: all scenes, policies, patch replay, imports, errors, exports",async()=>{
  const {get,downloads,context}=await openStudio();
  assert.equal(get("packer").hidden,false);
  assert.equal(get("nChanged").textContent,"420");
  assert.equal(get("scenarios").children.length,11);
  for(const btn of get("scenarios").children){
    await btn.click();await get("verify").click();
    assert.match(get("message").textContent,/校验通过/);
    assert.equal(get("saveReplay").disabled,false);
  }
  await get("scenarios").children[0].click();
  get("policy").value="32";await get("policy").onchange();
  await get("benchmark").click();assert.equal(get("benchRows").children.length,5);
  await get("saveReport").click();assert.match(await downloads.get("atlaspatch-strategies.csv").text(),/32,\d+,\d+,\d+,true/);
  await get("saveBase").click();await get("saveTarget").click();await get("savePatch").click();
  async function files(name){
    const z=await Zip.loadAsync(await downloads.get(name).arrayBuffer());
    return Object.values(z.files).map(e=>({name:e.name,webkitRelativePath:"dir/"+e.name,arrayBuffer:()=>e.async("arraybuffer")}));
  }
  const feed=(id,fs)=>get(id).onchange({target:{files:fs,value:"selected"}});
  const old=await files("base-atlas.zip"),next=await files("target-atlas.zip");
  const pixel=old.find(f=>f.name==="page-0.png");
  const page=PNG.PNG.sync.read(Buffer.from(await pixel.arrayBuffer()));
  page.data[0]^=1;
  const single=PNG.PNG.sync.write(page);
  get("policy").value="auto";
  await feed("baseDir",old);
  await feed("targetDir",old.map(f=>f===pixel?{...f,arrayBuffer:async()=>Uint8Array.from(single).buffer}:f));
  assert.deepEqual(get("heat").lastFill,[0,0,1,1]);
  await get("scenarios").children[0].click();
  // Opening a new atlas first must leave the sample behind. A failed old import
  // must retain that pending target until the matching old directory is read.
  await feed("targetDir",next);
  assert.equal(get("decisionTitle").textContent,"等待旧版图集");
  assert.equal(get("decisionCost").textContent,"");
  assert.equal(get("quickVerify").hidden,true);
  assert.equal(get("metrics").hidden,true);assert.equal(get("oldFigure").hidden,true);
  assert.equal(get("newFigure").hidden,false);assert.equal(get("heatFigure").hidden,true);
  assert.equal(get("verify").disabled,true);assert.equal(get("savePatch").disabled,true);
  assert.equal(get("replacement").disabled,true);assert.match(get("sceneNote").textContent,/请选择对应的旧版目录/);
  await feed("baseDir",[]); // cancelling the picker does not clear the target
  await feed("baseDir",old.filter(f=>f.name!=="atlas.json"));
  assert.equal(get("newFigure").hidden,false);assert.equal(get("verify").disabled,true);
  await feed("baseDir",old);
  assert.equal(get("nChanged").textContent,"420");assert.equal(get("metrics").hidden,false);
  await get("verify").click();assert.match(get("message").textContent,/校验通过/);
  // A second target-first comparison must never reuse an unrelated base.
  assert.equal(get("reuseBaseOption").hidden,false);
  await feed("targetDir",next);
  assert.equal(get("oldFigure").hidden,true);
  assert.equal(get("saveReplay").disabled,true);
  assert.equal(get("savePatch").disabled,true);
  assert.equal(get("verify").disabled,true);
  assert.equal(get("reuseBaseOption").hidden,true);
  await feed("baseDir",next);
  assert.match(get("route").textContent,/跳过传输/);
  get("reuseBase").checked=true;
  await feed("targetDir",old);
  assert.equal(get("nChanged").textContent,"420");
  await get("verify").click();assert.match(get("message").textContent,/校验通过/);
  // Starting another project with an old version does not compare it with itself.
  await feed("baseDir",old);
  assert.equal(get("reuseBase").checked,false);
  assert.equal(get("metrics").hidden,true);assert.equal(get("newFigure").hidden,true);
  assert.equal(get("saveBase").disabled,false);assert.equal(get("replacement").disabled,false);
  assert.equal(get("benchmark").disabled,true);assert.equal(get("saveReplay").disabled,true);
  await feed("targetDir",next);assert.equal(get("nChanged").textContent,"420");
  const patch={name:"old-update.atpatch",arrayBuffer:()=>downloads.get("update.atpatch").arrayBuffer()};
  await feed("patchFile",[patch]);assert.match(get("message").textContent,/成功回放/);
  await get("saveReplay").click();assert.ok(downloads.has("replayed-atlas.zip"));
  await get("benchmark").click();
  const image=next.find(e=>e.name==="page-0.png");
  await feed("replacement",[image]);assert.match(get("message").textContent,/尺寸/);
  assert.equal(get("benchWrap").hidden,false);assert.equal(get("saveReport").disabled,false);
  assert.equal(get("saveReplay").disabled,false);
  // Build one sprite of the required size and exercise the successful replacement flow.
  const replacement=vm.runInContext("(()=>{const p=new png.PNG({width:24,height:24});return png.PNG.sync.write(p)})()",context);
  await feed("replacement",[{name:"empty.png",arrayBuffer:async()=>Uint8Array.from(replacement).buffer}]);
  assert.equal(get("sourceTag").textContent,"已替换素材");await get("verify").click();
  assert.match(get("message").textContent,/校验通过/);
  await feed("baseDir",next);await feed("patchFile",[patch]);assert.match(get("message").textContent,/基线/);
  // Use the actual embedded MoonBit artifact for the original raw-folder path.
  get("packW").value="64";get("packH").value="64";get("budget").value="2";
  const raw=name=>({name,webkitRelativePath:"art/"+name,arrayBuffer:async()=>Uint8Array.from(replacement).buffer});
  await get("scenarios").children[0].click();
  await feed("rawNew",[raw("b.png")]);assert.match(get("message").textContent,/先导入旧版/);
  assert.equal(get("sourceTag").textContent,"内置样例");
  await feed("rawOld",[raw("a.png")]);assert.equal(get("heatFigure").hidden,true);
  await feed("replacement",[raw("replacement.png")]);assert.equal(get("metrics").hidden,false);
  await feed("rawNew",[raw("a.png"),raw("b.png")]);
  assert.equal(get("sourceTag").textContent,"MoonBit 引擎");
  assert.equal(get("sprite").children.length,2);
  await get("verify").click();assert.match(get("message").textContent,/校验通过/);
});

async function patchImportChecks(){
  const {get,downloads}=await openStudio();
  async function save(id,file){
    assert.equal(get(id).disabled,false);
    downloads.delete(file);
    await get(id).click();
    return Buffer.from(await downloads.get(file).arrayBuffer());
  }
  const send=bytes=>get("patchFile").onchange({target:{value:"selected",files:[
    {name:"update.atpatch",arrayBuffer:async()=>Uint8Array.from(bytes).buffer}
  ]}});
  const patch=await save("savePatch","update.atpatch");
  const expected=await save("saveTarget","target-atlas.zip");
  // Same base, different target. A failed import must not replace this replay.
  await get("scenarios").children.find(b=>b.dataset.key==="theme").click();
  await get("verify").click();
  const previous=await save("saveReplay","replayed-atlas.zip");
  assert.notDeepEqual(previous,expected);
  async function reject(bytes,reason,detail){
    await send(bytes);
    assert.match(get("message").textContent,reason,detail);
    assert.equal(get("sourceTag").textContent,"内置样例");
    assert.deepEqual(await save("saveTarget","target-atlas.zip"),previous);
    assert.deepEqual(await save("saveReplay","replayed-atlas.zip"),previous);
    assert.equal(get("patchFile").disabled,false);
  }
  async function retry(bytes){
    await send(bytes);
    assert.match(get("message").textContent,/成功回放/);
    assert.deepEqual(await save("saveReplay","replayed-atlas.zip"),expected);
  }
  return {patch,reject,retry};
}

for(const name of ["patch.json","p0-0.png"]){
  test("offline Studio rejects duplicate ZIP member "+name+" and keeps the previous replay",async()=>{
    const {patch,reject,retry}=await patchImportChecks();
    // JSZip keys entries by name. Rename an equal-length alias in both headers
    // after writing so both entries have valid CRCs and identical contents.
    const zip=await Zip.loadAsync(patch),alias="~"+name.slice(1);
    zip.file(alias,await zip.file(name).async("uint8array"));
    const duplicate=await zip.generateAsync({type:"nodebuffer"});
    const local=duplicate.indexOf(alias),central=duplicate.lastIndexOf(alias);
    assert.ok(local>=0&&central>local);
    duplicate.write(name,local);duplicate.write(name,central);

    await reject(duplicate,/重复|重名/);
    const single=await Zip.loadAsync(patch);
    const payload=await single.file(name).async("uint8array");
    single.remove(name);
    single.file((name==="patch.json"?"./":"dir/../")+name,payload,{createFolders:false});
    await reject(await single.generateAsync({type:"nodebuffer"}),/成员路径不规范/);
    await retry(patch);
  });
}

for(const name of ["p0-0.png","notes.txt"]){
  test("offline Studio rejects ZIP CRC corruption in "+name+" and keeps the previous replay",async()=>{
    const {patch,reject,retry}=await patchImportChecks();
    const zip=await Zip.loadAsync(patch);
    zip.file("notes.txt","unreferenced attachment");
    const valid=await zip.generateAsync({type:"nodebuffer",compression:"STORE"});
    const central=valid.lastIndexOf(name)-46;
    assert.equal(valid.readUInt32LE(central),0x02014b50);
    const local=valid.readUInt32LE(central+42);
    assert.equal(valid.readUInt32LE(local),0x04034b50);
    const data=local+30+valid.readUInt16LE(local+26)+valid.readUInt16LE(local+28);
    for(const [field,offset] of [["payload",data],["central CRC",central+16],["local CRC",local+14]]){
      const damaged=Buffer.from(valid);
      damaged[offset]^=1;
      await reject(damaged,/CRC/i,name+" with corrupt "+field);
    }
    // Bit 3 permits a zero local CRC followed by a data descriptor.
    const streamed=await zip.generateAsync({type:"nodebuffer",compression:"DEFLATE",streamFiles:true});
    const descriptor=streamed.indexOf(Buffer.from("PK\x07\x08"),streamed.indexOf(name));
    assert.ok(descriptor>=0);
    assert.equal(streamed.readUInt32LE(descriptor+4),valid.readUInt32LE(central+16));
    const damaged=Buffer.from(streamed);
    damaged[descriptor+4]^=1;
    await reject(damaged,/CRC/i,name+" with corrupt descriptor CRC");
    await retry(valid);
    await retry(streamed);
  });
}

test("a cross-page replacement names the old-slot strategy in the visible report",async()=>{
  const {get}=await openStudio();
  const feed=(id,files)=>get(id).onchange({target:{files,value:"selected"}});
  const file=(name,bytes)=>({name,webkitRelativePath:"dir/"+name,arrayBuffer:async()=>Uint8Array.from(bytes).buffer});
  const png=(name,width,height)=>file(name,PNG.PNG.sync.write(new PNG.PNG({width,height})));
  const layout={width:8,height:4,pages:2,placements:[
    {id:"pin.png",page:0,x:0,y:0,w:4,h:4},
    {id:"old1.png",page:0,x:4,y:2,w:4,h:2},
    {id:"old2.png",page:0,x:4,y:0,w:4,h:2},
    {id:"tail.png",page:1,x:4,y:2,w:4,h:2}
  ]};
  await feed("baseDir",[file("atlas.json",Buffer.from(JSON.stringify({format:"atlaspatch/1",layout}))),
    png("page-0.png",8,4),png("page-1.png",8,4)]);
  get("budget").value="1";
  await feed("rawNew",[png("pin.png",4,4),png("tail.png",4,2),png("new.png",4,2)]);
  assert.equal(get("layoutSummary").hidden,false);
  assert.match(get("layoutSummary").textContent,/复用旧空位.*默认 2 页，当前 1 页/);
  await get("verify").click();
  assert.match(get("message").textContent,/校验通过/);
});

test("grid demo recomputes pages and moves with the embedded engine",async()=>{
  const {get}=await openStudio("?scene=grid");
  assert.equal(get("gridControls").hidden,false);
  assert.equal(get("gridResult").textContent,"实际移动 13 件 · 2 页 → 1 页");
  for(const budget of [0,12,13,16]){
    const button=get("gridBudgets").children.find(b=>b.dataset.budget===String(budget));
    await button.click();
    assert.equal(button["aria-pressed"],"true");
    const expected=budget<13?"实际移动 0 件 · 2 页 → 2 页":"实际移动 13 件 · 2 页 → 1 页";
    assert.equal(get("gridResult").textContent,expected);
    assert.equal(get("saveReplay").disabled,true);
    await get("verify").click();
    assert.match(get("message").textContent,/校验通过/);
  }
  await get("scenarios").children[0].click();
  assert.equal(get("gridControls").hidden,true);
});

test("mixed cards fit by rearranging additions alone and replay at each budget",async()=>{
  const {get}=await openStudio("?scene=mixed");
  const buttons=()=>get("gridBudgets").children;
  assert.equal(get("gridResult").textContent,"实际移动 0 件 · 1 页 → 1 页");
  for(const budget of [0,1,2]){
    const button=buttons().find(b=>b.dataset.budget===String(budget));
    await button.click();
    assert.equal(button["aria-pressed"],"true");
    assert.equal(get("gridResult").textContent,"实际移动 0 件 · 1 页 → "+(budget?1:2)+" 页");
    await get("verify").click();
    assert.match(get("message").textContent,/校验通过/);
  }
  await get("scenarios").children.find(b=>b.dataset.key==="grid").click();
  assert.equal(buttons().map(b=>b.dataset.budget).join(","),"0,12,13,16");
  assert.equal(get("gridResult").textContent,"实际移动 13 件 · 2 页 → 1 页");
});

test("large local update shows a certificate and hides it on unrelated scenes",async()=>{
  const {get}=await openStudio("?scene=local");
  assert.match(get("sceneQuestion").textContent,/要搬几件/);
  assert.equal(get("layoutSummary").hidden,false);
  assert.match(get("layoutSummary").textContent,/已证明最优.*默认 2 页，当前 1 页，下界 1 页/);
  assert.equal(get("sprite").children.length,37);
  await get("gridBudgets").children.find(b=>b.dataset.budget==="0").click();
  assert.match(get("layoutSummary").textContent,/未证明最优.*默认 2 页，当前 2 页/);
  await get("gridBudgets").children.find(b=>b.dataset.budget==="1").click();
  await get("verify").click();
  assert.match(get("message").textContent,/校验通过/);
  await get("scenarios").children[0].click();
  assert.equal(get("layoutSummary").hidden,true);
});

test("finds a sprite and locates its exact old and new bounds across pages",async()=>{
  const {get}=await openStudio();
  const search=query=>{get("itemSearch").value=query;get("itemSearch").oninput();};
  const itemButton=()=>get("items").children[0].children[0].children[0];
  const choose=key=>get("scenarios").children.find(button=>button.dataset.key===key).click();
  await choose("merge");search(" ITEMS/GEM-21 ");
  assert.equal(get("matchCount").textContent,"1 项");
  const moved=itemButton();moved.click();
  assert.equal(moved["aria-pressed"],"true");
  assert.match(get("focusName").textContent,/items\/gem-21\.png$/);
  assert.equal(get("oldLocation").textContent,"旧版 · 第 2 页 (1, 1) · 24×24");
  assert.equal(get("newLocation").textContent,"新版 · 第 1 页 (53, 1) · 24×24");
  assert.equal(get("page").value,"0");assert.equal(get("beforeMark").hidden,true);
  assert.equal(get("afterMark").hidden,false);assert.equal(get("afterMark").style.left,"33.125%");
  assert.equal(get("afterFrame").parentElement.scrollLeft,25);
  get("oldLocation").click();
  assert.equal(get("page").value,"1");assert.equal(get("afterMark").hidden,true);
  assert.equal(get("beforeMark").hidden,false);assert.equal(get("beforeMark").style.left,"0.625%");
  assert.match(get("newTitle").textContent,/无此页/);
  get("zoom").value="4";get("zoom").onchange();assert.equal(get("beforeFrame").style.width,"640px");
  get("policy").value="16";await get("policy").onchange();
  assert.equal(get("page").value,"1");assert.equal(itemButton()["aria-pressed"],"true");
  get("newLocation").click();assert.equal(get("afterMark").hidden,false);
  search("gem-01");assert.equal(get("matchCount").textContent,"0 项");
  assert.match(get("items").children[0].children[0].textContent,/没有匹配/);
  get("showAll").checked=true;get("showAll").onchange();itemButton().click();
  assert.equal(get("beforeMark").hidden,false);assert.equal(get("afterMark").hidden,false);
  search("potion-03");itemButton().click();
  assert.equal(get("newLocation").disabled,true);assert.match(get("newLocation").textContent,/无此素材/);
  assert.equal(get("beforeMark").hidden,false);assert.equal(get("afterMark").hidden,true);
  await choose("grow");assert.equal(get("itemSearch").value,"");assert.equal(get("focusPanel").hidden,true);
  search("token-27");itemButton().click();
  assert.equal(get("oldLocation").disabled,true);assert.equal(get("newLocation").disabled,false);
  assert.equal(get("page").value,"1");assert.equal(get("beforeMark").hidden,true);
  assert.equal(get("afterMark").hidden,false);
  search("shield-06");itemButton().click();
  assert.equal(get("beforeMark").style.width,"10%");assert.equal(get("afterMark").style.width,"15%");
  get("page").value="1";get("page").onchange();
  assert.equal(get("beforeMark").hidden,true);assert.equal(get("afterMark").hidden,true);
  get("clearFocus").click();assert.equal(get("focusPanel").hidden,true);
  assert.equal(itemButton()["aria-pressed"],"false");assert.equal(itemButton().focused,true);
});

test("shared links open local scenarios and focus exact IDs only on first load",async()=>{
  const {get}=await openStudio("?scene=merge&sprite=items%2Fgem-21.png");
  assert.equal(get("focusPanel").hidden,false);assert.equal(get("itemSearch").value,"items/gem-21.png");
  assert.equal(get("oldLocation").textContent,"旧版 · 第 2 页 (1, 1) · 24×24");
  assert.equal(get("newLocation").textContent,"新版 · 第 1 页 (53, 1) · 24×24");
  assert.equal(get("afterMark").hidden,false);assert.equal(get("beforeMark").hidden,true);
  assert.equal(get("items").children[0].children[0].children[0]["aria-pressed"],"true");
  await get("scenarios").children.find(button=>button.dataset.key==="merge").click();
  assert.equal(get("focusPanel").hidden,true);assert.equal(get("itemSearch").value,"");
  const retained=(await openStudio("?scene=same&sprite=items%2Fgem-01.png")).get;
  assert.equal(retained("showAll").checked,true);assert.equal(retained("beforeMark").hidden,false);
  const missing=(await openStudio("?scene=merge&sprite=gem-21")).get;
  assert.equal(missing("focusPanel").hidden,true);assert.equal(missing("itemSearch").value,"");
  assert.match(missing("sceneNote").textContent,/第二页/);
  const unknown=(await openStudio("?scene=missing&sprite=items%2Fblade-02.png")).get;
  assert.equal(unknown("focusPanel").hidden,true);assert.equal(unknown("nChanged").textContent,"420");
});

test("reclaim demo, CPU-only fallback, external receipt, repeated delivery and PNG export isolation",async()=>{
  const {get,downloads}=await openStudio("?scene=reclaim");
  assert.equal(get("reclaimPanel").hidden,false);
  assert.match(get("reclaimSummary").textContent,/90 → 55 件 · 3 → 2 页 · 物理搬动 3 件 · 逻辑坐标变化 19 件 · 页表 \[2, 1\]/);
  assert.match(get("reclaimDetails").textContent,/重复写入 0 B/);
  assert.match(get("reclaimCost").textContent,/回收 JSON 285 B · PNG 补丁 /);
  await get("checkGPU").click();
  assert.match(get("gpuResult").textContent,/不可用.*CPU/);
  for(const id of ["saveRecipe","saveBase","saveTarget","savePatch"])await get(id).click();
  const recipe=downloads.get("reclaim.json");
  assert.equal(recipe.size,285);
  assert.equal(get("decisionTitle").textContent,"回收 JSON");
  assert.match(get("sceneQuestion").textContent,/回收图页/);
  assert.equal(get("decisionCost").textContent,recipe.size+" B");
  assert.match(get("decisionWhy").textContent,/3 → 2 页 · 搬动 3 件 · 重复写入 0 B/);
  assert.equal(get("quickVerify").hidden,true);
  const wire=await recipe.text(),data=JSON.parse(wire);
  assert.deepEqual(data.delta.page_ids,[2,1]);
  const archive=async name=>Zip.loadAsync(await downloads.get(name).arrayBuffer());
  const manifest=async zip=>JSON.parse(await zip.file("atlas.json").async("string"));
  const old=await archive("base-atlas.zip"),next=await archive("target-atlas.zip");
  assert.deepEqual((await manifest(old)).page_ids,[0,1,2]);
  assert.deepEqual((await manifest(next)).page_ids,[2,1]);
  const feed=(id,files)=>get(id).onchange({target:{files,value:"selected"}});
  const loadOld=zip=>feed("baseDir",Object.values(zip.files).map(f=>({
    name:f.name,webkitRelativePath:"atlas/"+f.name,arrayBuffer:()=>f.async("arraybuffer")
  })));
  const send=text=>feed("patchFile",[{name:"reclaim.json",arrayBuffer:async()=>new TextEncoder().encode(text).buffer}]);
  await get("scenarios").children[0].click();
  await send(wire);
  assert.equal(get("reclaimPanel").hidden,true);
  assert.match(get("message").textContent,/基线|空隙/);
  await loadOld(old);
  await send(wire.replace(data.target,"0".repeat(64)));
  assert.match(get("message").textContent,/目标校验失败/);
  assert.equal(get("saveTarget").disabled,true);
  await send(wire);
  assert.equal(get("reclaimPanel").hidden,false);
  assert.match(get("reclaimSummary").textContent,/90 → 55 件/);
  await send(wire);
  assert.match(get("sceneNote").textContent,/重复写入 0 B/);
  await send(wire.replace('"moves":','"moves":[],"moves":'));
  assert.match(get("message").textContent,/重复/);
  assert.equal(get("saveRecipe").disabled,false);
  get("policy").value="16";
  await get("policy").onchange();
  assert.match(get("reclaimCost").textContent,/JSON 285 B/);
  await get("verify").click();
  await get("saveReplay").click();
  const replay=await manifest(await archive("replayed-atlas.zip"));
  assert.equal(replay.page_ids,undefined);
  assert.deepEqual(replay.layout,(await manifest(next)).layout);
  await loadOld(next);
  await send(wire);
  assert.match(get("sceneNote").textContent,/无需再次写入/);
  await loadOld(old);
  await feed("patchFile",[{name:"update.atpatch",arrayBuffer:()=>downloads.get("update.atpatch").arrayBuffer()}]);
  assert.equal(get("reclaimPanel").hidden,true);
  assert.equal(get("saveRecipe").disabled,true);
  await get("saveTarget").click();
  assert.equal((await manifest(await archive("target-atlas.zip"))).page_ids,undefined);
});

test("GPU audit cancellation and scene changes invalidate an in-flight receipt check",async()=>{
  const {get,context}=await openStudio("?scene=reclaim");
  const gl={NO_ERROR:0,getError:()=>0,isContextLost:()=>false};
  const create=context.document.createElement;
  context.document.createElement=tag=>tag==="canvas"?{getContext:()=>gl}:create(tag);
  let resolveFrame;
  context.requestAnimationFrame=callback=>{resolveFrame=callback;};
  const gpu=get("checkGPU");
  const pending=gpu.click();
  assert.equal(gpu.textContent,"取消复验");
  await gpu.click();
  await pending;
  assert.match(get("gpuResult").textContent,/已取消/);
  const second=gpu.click();
  for(let i=0;i<1000&&!resolveFrame;i++)await new Promise(resolve=>setTimeout(resolve,1));
  assert.equal(typeof resolveFrame,"function");
  const switched=get("scenarios").children[0].click();
  resolveFrame();
  await Promise.all([second,switched]);
  assert.equal(get("gpuResult").textContent,"");
  assert.equal(get("reclaimPanel").hidden,true);
  assert.equal(gpu.disabled,true);
  assert.equal(get("nChanged").textContent,"420");
});
