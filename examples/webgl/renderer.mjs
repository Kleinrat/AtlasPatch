// Draw atlas sprites in painter's order, batching adjacent quads on one page.
// The static sky is a separate 2D layer. All gameplay sprites use WebGL2.
export function flightRenderer(gl) {
  const program=gl.createProgram();
  function shader(kind,text) {
    const s=gl.createShader(kind);gl.shaderSource(s,text);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec4 vertex;
    out vec2 uv;
    void main(){
      gl_Position=vec4(vertex.x/480.-1.,1.-vertex.y/240.,0.,1.);
      uv=vertex.zw;
    }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    uniform sampler2D page;
    in vec2 uv;
    out vec4 result;
    void main(){result=texture(page,uv);}`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  const buffer=gl.createBuffer(),vao=gl.createVertexArray();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  let last=null,index;
  return (layout,bank,draw)=>{
    if(last!==layout){
      index=new Map(layout.placements.map(p=>[p.id,p]));
      last=layout;
    }
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);gl.bindVertexArray(vao);gl.activeTexture(gl.TEXTURE0);
    let page=-1,vertices=[];
    function flush() {
      if(!vertices.length)return;
      gl.bindTexture(gl.TEXTURE_2D,bank.texture(page));
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,vertices.length/4);
      vertices=[];
    }
    draw((id,cx,cy,w,h)=>{
      const p=index.get(id);
      if(!p)throw new Error("缺少飞行素材 "+id);
      if(p.page!==page){flush();page=p.page;}
      const x=Math.round(cx-w/2),y=Math.round(cy-h/2);
      const u=p.x/layout.width,v=p.y/layout.height,r=(p.x+p.w)/layout.width,b=(p.y+p.h)/layout.height;
      vertices.push(x,y,u,v,x+w,y,r,v,x,y+h,u,b,x,y+h,u,b,x+w,y,r,v,x+w,y+h,r,b);
    });
    flush();
    gl.bindTexture(gl.TEXTURE_2D,null);gl.bindVertexArray(null);
  };
}

export function paintSky(canvas) {
  const ctx=canvas.getContext("2d"),g=ctx.createLinearGradient(0,0,0,240);
  for(const [at,col] of [[0,"#121337"],[.39,"#49386e"],[.7,"#d66f91"],[.78,"#ffb080"],[.79,"#674384"],[1,"#182043"]])g.addColorStop(at,col);
  ctx.fillStyle=g;ctx.fillRect(0,0,480,240);
  let seed=733;
  function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296);}
  for(let i=0;i<300;i++){
    const x=rnd(480),y=rnd(143);
    ctx.fillStyle=["#fff3cf","#ffcbda99","#82e3ff88"][rnd(3)];
    ctx.fillRect(x,y,1,1);
    if(i%27===0){ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3);}
  }
  for(let i=0;i<24;i++){
    ctx.fillStyle="#ffc5aa2e";ctx.fillRect(rnd(480),105+rnd(66),14+rnd(97),1+rnd(2));
  }
  for(const [level,col] of ["#865283","#533c72","#302f59"].entries()){
    ctx.fillStyle=col;
    for(let x=0;x<480;x++){
      const edge=Math.min(1,Math.abs(x-322)/170);
      const y=184+level*2-(1+edge*3)*(8-level*2+2.5*Math.sin(x*.077+level*19)+4*Math.cos(x*.036+level)+Math.sin(x*.31)+rnd(1.5));
      ctx.fillRect(x,Math.floor(y),1,190-Math.floor(y));
      if(level===2&&rnd(6)===0)ctx.fillRect(x,Math.floor(y)-rnd(7),1,8);
    }
  }
  for(let i=0;i<630;i++){
    const x=rnd(480),y=190+rnd(50);
    ctx.fillStyle=Math.abs(x-316)<(y-170)*.8?"#ffb4a583":"#af99f038";
    ctx.fillRect(x,y,1+rnd(13),1);
  }
}

export function flightGame() {
  const clamp=y=>Math.max(65,Math.min(402,y));
  const state={y:224,goal:224,time:0,score:0,streak:0,auto:true,paused:false};
  const cargo=Array.from({length:6},(_,i)=>({n:i}));
  function spawn(item,n){
    item.n=n;item.x=290+n*176;item.y=215+124*Math.sin(n*1.63+.3);item.caught=false;
    item.id="cargo"+String(n%3===1?32+n%4:4+(n*7+4)%28).padStart(2,"0");
  }
  function reset(){
    Object.assign(state,{y:224,goal:224,time:0,score:0,streak:0});
    cargo.forEach(spawn);
  }
  reset();
  function steer(y){state.auto=false;state.goal=clamp(y);}
  function step(dt,dir=0){
    if(state.paused)return;
    dt=Math.min(.05,dt);state.time+=dt;
    if(dir)steer(state.goal+dir*440*dt);
    if(state.auto){
      const focus=cargo.filter(o=>o.x>=149&&!o.caught).sort((a,b)=>a.x-b.x)[0];
      if(focus)state.goal=focus.y;
    }
    state.y+=(state.goal-state.y)*(1-Math.exp(-9*dt));
    for(const o of cargo){
      o.x-=188*dt;
      if(!o.caught&&Math.hypot(o.x-160,o.y-state.y)<33){
        o.caught=true;state.streak++;state.score+=10*Math.min(5,state.streak);
      }
      if(o.x<116&&!o.caught){state.streak=0;o.caught=true;}
      if(o.x< -40){spawn(o,o.n+6);o.x-=state.time*188;}
    }
  }
  function draw(quad,scene){
    const t=state.time;
    quad("orbit",645,175,174,174);
    for(let i=0;i<2;i++){
      const x=1100-((t*44+280+i*620)%1240);
      if(scene==="gate"){
        quad("tower",x,310,64,192);quad("dock",x,400,150,75);
        quad("station",x,188+Math.sin(t)*8,132,132);
      }else quad("cliff",x,339+16*Math.sin(t+i),144,216);
    }
    for(const o of cargo)if(!o.caught)quad(o.id,o.x,o.y+3*Math.sin(o.n+t*3),32,32);
    for(let i=0;i<5;i++){
      const r=(i+t*11)%5;
      quad("cargo08",129-r*12,state.y+Math.sin(i+t*17)*3,24-r*4,14-r*2);
    }
    quad("pilot",160,state.y,84,84);
  }
  return {state,steer,step,draw,reset};
}
