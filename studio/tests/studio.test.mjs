// Exercises the bundled browser scripts with a DOM/canvas test double. No external network.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import vm from "node:vm";
import path from "node:path";
import {fileURLToPath} from "node:url";
import Zip from "../vendor/jszip.cjs";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.value="";this.classList={toggle(){}};}
  append(...els){this.children.push(...els);}
  setAttribute(key,value){this[key]=value;}
  querySelectorAll(tag){return this.children.filter(el=>el.tag===tag);}
  replaceChildren(...els){this.children=els;if(els[0]?.tag==="option")this.value=els[0].value;}
  getContext(){return {createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},strokeRect(){}};}
  remove(){}
  click(){return this.onclick?.();}
}
test("built offline UI: seven scenes, policies, patch replay, imports, errors, exports",async()=>{
  const html=await fs.readFile(path.join(root,"AtlasPatch-Studio.html"),"utf8");
  const scripts=[...html.matchAll(/<script(?: type="module")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  assert.equal(scripts.length,3);
  const elements=new Map([...html.matchAll(/<(\w+)\b[^>]*\bid="([^"]+)"/g)].map(m=>[m[2],new Element(m[1])]));
  const get=id=>{assert.ok(elements.has(id),"missing "+id);return elements.get(id);};
  get("policy").value="auto";get("zoom").value="fit";
  const blobs=new Map(),downloads=new Map();
  const document={getElementById:get,createElement(tag){
    const el=new Element(tag);if(tag==="a")el.click=()=>downloads.set(el.download,blobs.get(el.href));return el;
  },body:new Element("body")};
  const fakeURL={createObjectURL(blob){const id="blob:"+blobs.size;blobs.set(id,blob);return id;},revokeObjectURL(){}};
  const context=vm.createContext({document,console,TextEncoder,TextDecoder,crypto,Promise,Uint8Array,Uint8ClampedArray,
    Uint16Array,Uint32Array,ArrayBuffer,DataView,Blob,URL:fakeURL,atob,btoa,setImmediate,
    setTimeout:(f,delay,...args)=>{if(delay!==15000)return setTimeout(f,delay,...args);},clearTimeout,
    Option:class extends Element{constructor(label,value){super("option");this.textContent=label;this.value=value;}}});
  vm.runInContext("globalThis.window=globalThis;globalThis.self=globalThis",context);
  for(const lib of scripts.slice(0,2))vm.runInContext(lib,context);
  await vm.runInContext("(async()=>{"+scripts[2].replace(/^export (?=function|const)/gm,"")+"})()",context,{importModuleDynamically:vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER});
  assert.equal(get("packer").hidden,false);
  assert.equal(get("nChanged").textContent,"420");
  assert.equal(get("scenarios").children.length,7);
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
  // Opening a new atlas first must leave the sample behind. A failed old import
  // must retain that pending target until the matching old directory is read.
  await feed("targetDir",next);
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
  // Starting another project with an old version does not compare it with itself.
  await feed("baseDir",old);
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
