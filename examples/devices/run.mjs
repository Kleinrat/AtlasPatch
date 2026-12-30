// Optional Node.js 22+ runner. Use a fresh browser profile and a private pipe.
import {spawn} from "node:child_process";
import {mkdtempSync,realpathSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {setTimeout as delay} from "node:timers/promises";
import {pathToFileURL} from "node:url";

const [binary,file,batches="2",pairs="20",warmup="1"]=process.argv.slice(2);
if(!binary||!file||process.argv.length>7)
  throw new Error("Usage: node run.mjs CHROME_FOR_TESTING HTML [BATCHES PAIRS WARMUP]");
const url=pathToFileURL(realpathSync(file)).href;
const chrome=realpathSync(binary);
const options=JSON.stringify({batches:Number(batches),pairs:Number(pairs),warmup:Number(warmup)});
const scratch=mkdtempSync(join(tmpdir(),"atlas-devices-"));
const flags=["--headless","--enable-gpu","--remote-debugging-pipe","--no-first-run",
  "--disable-background-networking","--disable-component-update","--disable-sync",
  "--disable-default-apps","--host-resolver-rules=MAP * ~NOTFOUND","--use-mock-keychain",
  "--user-data-dir="+join(scratch,"profile"),"--window-size=1280,960"];
if(process.platform==="darwin")flags.push("--use-gl=angle","--use-angle=metal");
const child=spawn(chrome,[...flags,"about:blank"],{
  stdio:["ignore","ignore","ignore","pipe","pipe"],cwd:scratch,
  env:{...process.env,HOME:scratch,TMPDIR:scratch}
});
let sessionId,sequence=0,partial="",stopped;
const pending=new Map();
function stop(error){
  stopped=error;
  for(const op of pending.values())op.reject(error);
  pending.clear();
}
const exit=new Promise(resolve=>{
  child.once("error",error=>{stop(error);resolve();});
  child.once("exit",code=>{stop(new Error("Browser exited with "+code));resolve();});
});
child.stdio[3].on("error",stop);
child.stdio[4].on("error",stop);
child.stdio[4].setEncoding("utf8").on("data",chunk=>{
  const lines=(partial+chunk).split("\0");
  partial=lines.pop();
  for(const line of lines){
    if(!line)continue;
    const {id,result,error}=JSON.parse(line);
    const op=pending.get(id);
    if(!op)continue;
    pending.delete(id);
    if(error)op.reject(new Error(error.message));
    else op.resolve(result);
  }
});
function send(method,params={}){
  return new Promise((resolve,reject)=>{
    if(stopped)return reject(stopped);
    const id=++sequence;
    pending.set(id,{resolve,reject});
    child.stdio[3].write(JSON.stringify({id,sessionId,method,params})+"\0");
  });
}
async function evaluate(expression){
  const response=await send("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true});
  if(response.exceptionDetails)throw new Error(response.exceptionDetails.text);
  return response.result.value;
}
const timeout=setTimeout(()=>child.kill(),600000);
try{
  const {targetId}=await send("Target.createTarget",{url:"about:blank"});
  ({sessionId}=await send("Target.attachToTarget",{targetId,flatten:true}));
  await send("Page.bringToFront");
  const page=await send("Page.navigate",{url});
  if(page.errorText)throw new Error(page.errorText);
  for(let i=0;!await evaluate("typeof window.runAtlasPairs==='function'");i++){
    if(i>=200)throw new Error("The offline test did not load");
    await delay(50);
  }
  const report=await evaluate("window.runAtlasPairs("+options+")");
  console.log(JSON.stringify(report,null,2));
  if(!report.ok)process.exitCode=1;
}finally{
  clearTimeout(timeout);
  sessionId=undefined;
  const grace=setTimeout(()=>child.kill("SIGKILL"),3000);
  await send("Browser.close").catch(()=>{});
  await exit;
  clearTimeout(grace);
  rmSync(scratch,{recursive:true,force:true,maxRetries:3});
}
