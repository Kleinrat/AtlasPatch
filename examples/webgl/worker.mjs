// One job at a time, instantiated from the offline bundle. The sender keeps
// ownership of the current pages so the game can keep drawing during a plan.
self.onmessage=async({data:{engine,base,scene,strategy}})=>{
  try {
    const core=await import("data:text/javascript;base64,"+engine);
    const kit=createKit(self.png,self.JSZip,core.validate_json,core.regions_json);
    const result=await flightUpdate(kit,core,self.JSZip,base,scene,strategy);
    self.postMessage({result},result.next.images.map(img=>img.data.buffer));
  }catch(e){self.postMessage({error:e.message||String(e)});}
};
