/* Cloth: WebGL mass-spring noren, from ci-guide/noren-variants.html (3-B2, thick cloth, push-through walk) */
const Cloth = (()=>{
  const VS = `attribute vec3 p;attribute vec2 uv;attribute vec3 n;uniform vec2 res;uniform vec2 ctr;uniform float f;uniform float cz;
varying vec2 vuv;varying vec3 vn;
void main(){float d=p.z-cz;vuv=uv;vn=n;float nr=6.0,fr=6000.0;
gl_Position=vec4((p.x-ctr.x)*f/(res.x*0.5),-(p.y-ctr.y)*f/(res.y*0.5),d*(fr+nr)/(fr-nr)-2.0*fr*nr/(fr-nr),d);}`;
  const FS = `precision mediump float;uniform sampler2D tex;uniform int mode;uniform float shade;varying vec2 vuv;varying vec3 vn;
void main(){vec4 c=texture2D(tex,vuv);if(mode==0){gl_FragColor=c;return;}
vec3 N=normalize(vn);if(N.z>0.0)N=-N;vec3 L=normalize(vec3(-0.35,-0.55,-1.0));float df=max(dot(N,L),0.0);
if(mode==1){float lit=0.22+0.95*pow(df,2.4);gl_FragColor=vec4(c.rgb*lit*shade,1.0);return;}
float b=df>0.86?1.0:(df>0.62?0.8:0.6);float dots=0.0;
if(df<=0.86){vec2 g=mod(gl_FragCoord.xy,5.0)-2.5;dots=step(length(g),df>0.62?0.9:1.4)*0.55;}
gl_FragColor=vec4(c.rgb*b*(1.0-dots)*shade,1.0);}`;

  function sh(gl,type,src){ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); return s; }
  function program(gl){ const pr=gl.createProgram(); gl.attachShader(pr,sh(gl,gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl,gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr); return gl.getProgramParameter(pr,gl.LINK_STATUS)?pr:null; }
  function texture(gl,src){ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); return t; }

  const C=13, R=19; // particles per panel (columns, rows)
  /* fabric presets: "soft" is the first set; "thick" (the 2-sets) is a heavier canvas-like cotton:
     broader folds, stiffer bend, more damping, a weighted hem, and a visible thickness */
  const FAB = { soft:{amp:.035,cyc:3,shear:.6,bend:.25,damp:.982,wind:1,hemG:1,th:0},
                thick:{amp:.05,cyc:2,shear:.85,bend:.62,damp:.972,wind:.55,hemG:2.4,th:.022} };
  function makePanel(px,fb){
    const n=C*R, pos=new Float32Array(n*3), prev=new Float32Array(n*3), rest=[];
    for (let r=0;r<R;r++) for (let c=0;c<C;c++){ const i=(r*C+c)*3; pos[i]=px.x+px.w*c/(C-1); pos[i+1]=px.top+px.h*r/(R-1); pos[i+2]=px.w*fb.amp*Math.sin(c/(C-1)*Math.PI*fb.cyc+px.x*.013)*(.35+.65*r/(R-1)); }
    prev.set(pos);
    const cons=[]; const add=(a,b,k)=>{ const dx=pos[a*3]-pos[b*3], dy=pos[a*3+1]-pos[b*3+1]; cons.push(a,b,Math.hypot(dx,dy),k); };
    for (let r=0;r<R;r++) for (let c=0;c<C;c++){ const i=r*C+c;
      if (c<C-1) add(i,i+1,1); if (r<R-1) add(i,i+C,1);
      if (c<C-1&&r<R-1){ add(i,i+C+1,fb.shear); add(i+1,i+C,fb.shear); }
      if (c<C-2) add(i,i+2,fb.bend); if (r<R-2) add(i,i+2*C,fb.bend); }
    return {px, pos, prev, pin:pos.slice(0,C*3), cons:new Float32Array(cons), ph:Math.random()*6.28};
  }

  /* spec: {plate(W,H)->canvas|image drawing fn, layout(W,H)->[{x,w,top,h}], tex(i,W,H)->canvas, mode, ink}
     opts: {still:true} renders a few hundred steps once and stops. */
  function create(stage, spec, opts={}){
    const W=Math.max(1,stage.clientWidth), H=Math.max(1,stage.clientHeight), dpr=Math.min(2,window.devicePixelRatio||1);
    const cv=document.createElement("canvas"); cv.className="clothgl"; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
    const gl=cv.getContext("webgl",{antialias:true,alpha:false,preserveDrawingBuffer:!!opts.still});
    if (!gl) return null;
    const pr=program(gl); if (!pr) return null;
    stage.prepend(cv);
    let ink=null, ictx=null;
    if (spec.ink){ ink=document.createElement("canvas"); ink.className="clothink"; ink.width=cv.width; ink.height=cv.height; cv.after(ink); ictx=ink.getContext("2d"); }
    gl.useProgram(pr);
    const loc={p:gl.getAttribLocation(pr,"p"),uv:gl.getAttribLocation(pr,"uv"),n:gl.getAttribLocation(pr,"n"),
      res:gl.getUniformLocation(pr,"res"),ctr:gl.getUniformLocation(pr,"ctr"),f:gl.getUniformLocation(pr,"f"),cz:gl.getUniformLocation(pr,"cz"),mode:gl.getUniformLocation(pr,"mode")};
    const F=Math.max(W,H)*1.15, ctr=[W/2,H*0.5];
    gl.uniform2f(loc.res,W,H); gl.uniform2f(loc.ctr,ctr[0],ctr[1]); gl.uniform1f(loc.f,F);
    const fb=FAB[spec.fabric||"soft"], push=!!spec.push;
    loc.shade=gl.getUniformLocation(pr,"shade"); gl.uniform1f(loc.shade,1);
    const layout=spec.layout(W,H), panels=layout.map(p=>makePanel(p,fb));
    const back=new Float32Array(C*R*3); // the reverse face, offset by the cloth's thickness
    const plateTex=texture(gl,spec.plate(W,H)), clothTex=panels.map((p,i)=>texture(gl,spec.tex(i,p.px)));
    // static uv + index buffers (shared shape for all panels)
    const uv=new Float32Array(C*R*2); for (let r=0;r<R;r++) for (let c=0;c<C;c++){ uv[(r*C+c)*2]=c/(C-1); uv[(r*C+c)*2+1]=r/(R-1); }
    const idx=[]; for (let r=0;r<R-1;r++) for (let c=0;c<C-1;c++){ const i=r*C+c; idx.push(i,i+1,i+C, i+1,i+C+1,i+C); }
    const bUV=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bUV); gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);
    const bIdx=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bIdx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
    const bP=gl.createBuffer(), bN=gl.createBuffer(), nrm=new Float32Array(C*R*3);
    const zPlate=4, plateP=new Float32Array([0,0,zPlate, W,0,zPlate, 0,H,zPlate, W,H,zPlate]), plateUV=new Float32Array([0,0,1,0,0,1,1,1]), plateN=new Float32Array(12);
    const bPP=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bPP); gl.bufferData(gl.ARRAY_BUFFER,plateP,gl.STATIC_DRAW);
    const bPU=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bPU); gl.bufferData(gl.ARRAY_BUFFER,plateUV,gl.STATIC_DRAW);
    const bPN=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bPN); gl.bufferData(gl.ARRAY_BUFFER,plateN,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc.p); gl.enableVertexAttribArray(loc.uv); gl.enableVertexAttribArray(loc.n);

    const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
    let t=0, cz=-F, hand=null, body=null, walk=null, raf=0, alive=true, visible=true, onIn=null;

    function step(dt){
      t+=dt; const g=1500*dt*dt, kx=18*dt*dt*fb.wind, kz=140*dt*dt*fb.wind, D_=fb.damp, gust=reduce?0:(0.55+0.45*Math.sin(t*0.37))*(0.6+0.4*Math.sin(t*0.11+1.3));
      for (const P of panels){ const pos=P.pos, prev=P.prev;
        for (let r=1;r<R;r++){ const fr=r/(R-1);
          for (let c=0;c<C;c++){ const i=(r*C+c)*3;
            const vx=(pos[i]-prev[i])*D_, vy=(pos[i+1]-prev[i+1])*D_, vz=(pos[i+2]-prev[i+2])*D_;
            prev[i]=pos[i]; prev[i+1]=pos[i+1]; prev[i+2]=pos[i+2];
            const w=gust*fr*(Math.sin(t*1.6+pos[i]*.011+pos[i+1]*.007+P.ph)+.6*Math.sin(t*2.7+pos[i+1]*.02+P.ph*2));
            pos[i]+=vx+w*kx; pos[i+1]+=vy+g*(r>=R-2?fb.hemG:1); pos[i+2]+=vz+w*kz; } }
        for (let k=0;k<6;k++){
          const cs=P.cons;
          for (let j=0;j<cs.length;j+=4){ const a=cs[j]*3, b=cs[j+1]*3, L=cs[j+2], s=cs[j+3];
            const dx=pos[b]-pos[a], dy=pos[b+1]-pos[a+1], dz=pos[b+2]-pos[a+2], d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;
            const pa=a<C*3, pb=b<C*3; if (pa&&pb) continue;
            const df=(d-L)/d*s*(pa||pb?1:.5), ax=dx*df, ay=dy*df, az=dz*df;
            if (!pa){ pos[a]+=ax; pos[a+1]+=ay; pos[a+2]+=az; }
            if (!pb){ pos[b]-=ax; pos[b+1]-=ay; pos[b+2]-=az; } }
          for (const S of [hand,body]) if (S){ if (push && walk) pushZ(pos,S,prev,P); else collide(pos,S); }
          pos.set(P.pin,0); } }
    }
    function collide(pos,S){ // push particles out of an ellipsoid (sx,sy,sz radii)
      for (let i=C*3;i<pos.length;i+=3){ const dx=(pos[i]-S.x)/S.rx, dy=(pos[i+1]-S.y)/S.ry, dz=(pos[i+2]-S.z)/S.rz, d=Math.sqrt(dx*dx+dy*dy+dz*dz);
        if (d<1 && d>1e-5){ const k=1/d; pos[i]=S.x+dx*k*S.rx; pos[i+1]=S.y+dy*k*S.ry; pos[i+2]=S.z+dz*k*S.rz; } } }
    function pushZ(pos,S,prev,P){ // a hand/shoulder: presses the cloth a little way into the shop, then moves it aside.
      // The cloth is never pushed deeper than S.zmax, so it keeps hanging down by its weight instead of flipping up.
      // Each noren goes aside as a whole, away from the person (a single panel can't split in the middle).
      const pc=P.px.x+P.px.w/2, d0=pc-S.x, side=Math.abs(d0)>P.px.w*.08?Math.sign(d0):(S.side||1);
      for (let r=1;r<R;r++){ const o=r*C*3; let mn=1e9, mx=-1e9, my=0, hit=false, deep=false;
        for (let c=0;c<C;c++){ const i=o+c*3; mn=Math.min(mn,pos[i]); mx=Math.max(mx,pos[i]); my+=pos[i+1]; } my/=C;
        const dy=(my-S.y)/S.ry; if (Math.abs(dy)>=1) continue;
        const hw=S.rx*Math.sqrt(1-dy*dy); if (mx<S.x-hw || mn>S.x+hw) continue; // this row is beside the person
        for (let c=0;c<C;c++){ const i=o+c*3, dx=(pos[i]-S.x)/S.rx, q=dx*dx+dy*dy; if (q>=1) continue;
          const zf=S.z+S.rz*Math.sqrt(1-q), z=pos[i+2]; if (z>=zf || z<=S.z-S.rz*1.5) continue;
          hit=true; if (zf>S.zmax) deep=true;
          const pz=Math.max(0,Math.min(zf,S.zmax)-z)*.6; pos[i+2]+=pz; prev[i+2]+=pz*.95; } // gentle, capped push inward
        if (!hit && S.hold){ hit=true; deep=true; } // the person is passing: keep the cloth aside (the shoulder is still against it)
        if (!hit) continue;
        // once the push is as deep as it goes, the whole row swings aside (no folding): its trailing edge clears the body
        const need=side>0 ? (S.x+hw*1.05)-mn : mx-(S.x-hw*1.05);
        if (need>0){ const sx=side*need*(deep?.05:.012); for (let c=0;c<C;c++){ const i=o+c*3; pos[i]+=sx; prev[i]+=sx; } } } } // carried along, no momentum added
    function normals(pos){
      for (let r=0;r<R;r++) for (let c=0;c<C;c++){ const i=r*C+c, l=(c>0?i-1:i)*3, rt=(c<C-1?i+1:i)*3, u=(r>0?i-C:i)*3, dn=(r<R-1?i+C:i)*3;
        const ax=pos[rt]-pos[l], ay=pos[rt+1]-pos[l+1], az=pos[rt+2]-pos[l+2], bx=pos[dn]-pos[u], by=pos[dn+1]-pos[u+1], bz=pos[dn+2]-pos[u+2];
        nrm[i*3]=ay*bz-az*by; nrm[i*3+1]=az*bx-ax*bz; nrm[i*3+2]=ax*by-ay*bx; } }
    function attr(buf,l,size){ gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.vertexAttribPointer(l,size,gl.FLOAT,false,0,0); }
    function proj(x,y,z){ const d=z-cz; return [(W/2+(x-ctr[0])*F/d)*dpr,(H/2+(y-ctr[1])*F/d)*dpr,d]; }
    function draw(){
      gl.viewport(0,0,cv.width,cv.height); gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(loc.cz,cz); gl.disable(gl.DEPTH_TEST);
      gl.uniform1i(loc.mode,0); gl.bindTexture(gl.TEXTURE_2D,plateTex); attr(bPP,loc.p,3); attr(bPU,loc.uv,2); attr(bPN,loc.n,3); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.uniform1i(loc.mode,spec.mode||1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bIdx);
      panels.forEach((P,k)=>{ normals(P.pos);
        gl.bindBuffer(gl.ARRAY_BUFFER,bN); gl.bufferData(gl.ARRAY_BUFFER,nrm,gl.DYNAMIC_DRAW); gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,0,0);
        attr(bUV,loc.uv,2); gl.bindTexture(gl.TEXTURE_2D,clothTex[k]);
        if (fb.th){ // thick cloth: a darker reverse face one thickness behind, so curled edges and the hem show body
          const T=P.px.w*fb.th; for (let i=0;i<C*R;i++){ const a=i*3; let nx=nrm[a], ny=nrm[a+1], nz=nrm[a+2]; const l=Math.hypot(nx,ny,nz)||1; if (nz<0){nx=-nx;ny=-ny;nz=-nz;}
            back[a]=P.pos[a]+nx/l*T; back[a+1]=P.pos[a+1]+ny/l*T+T*.35; back[a+2]=P.pos[a+2]+nz/l*T; }
          gl.uniform1f(loc.shade,.42); gl.bindBuffer(gl.ARRAY_BUFFER,bP); gl.bufferData(gl.ARRAY_BUFFER,back,gl.DYNAMIC_DRAW); gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,0,0);
          gl.drawElements(gl.TRIANGLES,(R-1)*(C-1)*6,gl.UNSIGNED_SHORT,0); gl.uniform1f(loc.shade,1); }
        gl.bindBuffer(gl.ARRAY_BUFFER,bP); gl.bufferData(gl.ARRAY_BUFFER,P.pos,gl.DYNAMIC_DRAW); gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,0,0);
        gl.drawElements(gl.TRIANGLES,(R-1)*(C-1)*6,gl.UNSIGNED_SHORT,0); });
      if (ictx){ ictx.clearRect(0,0,ink.width,ink.height); ictx.lineJoin="round"; ictx.lineCap="round"; ictx.strokeStyle="#111";
        for (const P of panels){ const pos=P.pos, pts=[];
          for (let r=0;r<R;r++) pts.push(r*C); for (let c=1;c<C;c++) pts.push((R-1)*C+c); for (let r=R-2;r>=0;r--) pts.push(r*C+C-1);
          const q=pts.map(i=>proj(pos[i*3],pos[i*3+1],pos[i*3+2])); if (q.some(v=>v[2]<20)) continue;
          ictx.lineWidth=3*dpr*F/Math.max(20,-cz); ictx.beginPath(); q.forEach((v,j)=>j?ictx.lineTo(v[0],v[1]):ictx.moveTo(v[0],v[1])); ictx.stroke();
          ictx.lineWidth=1.2*dpr; ictx.globalAlpha=.55; for (const c of [Math.round(C*.33),Math.round(C*.7)]){ ictx.beginPath();
            for (let r=Math.round(R*.25);r<R-1;r++){ const v=proj(pos[(r*C+c)*3],pos[(r*C+c)*3+1],pos[(r*C+c)*3+2]); r===Math.round(R*.25)?ictx.moveTo(v[0],v[1]):ictx.lineTo(v[0],v[1]); } ictx.stroke(); }
          ictx.globalAlpha=1; } }
    }
    const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
    function frame(){
      if (!alive) return;      if (walk && push){ const e=(performance.now()-walk.t0)/walk.ms, P=walk.P, px=P.px;
        /* a person walks through: the leading hand/shoulder presses the cloth inward (it bulges away from you),
           the body follows at shoulder height, the cloth slides over one shoulder and falls closed behind */
        const s=Math.min(1,Math.max(.6,px.h/600)), zs=x=>x*s;
        const fol=walk.x!=null, mx=fol?walk.x:px.x+px.w*.5; // follow: centred where you clicked, about one noren wide
        const cx=mx+px.w*.1*Math.sin(e*3), body0=-zs(260), body1=zs(900);
        const bz=body0+(body1-body0)*Math.min(1,e*1.05);
        const zmax=Math.min(px.w*.75,px.h*.32); // how far the cloth may be pushed in: it stays hanging, about 20-25° from vertical
        body={x:cx, y:px.top+px.h*1.2, z:bz, rx:fol?px.w*.5:Math.max(px.w*.36,px.h*.17), ry:px.h*.78, rz:Math.max(px.w*.3,px.h*.2), zmax, side:walk.side, hold:e>.3}; // head at ~0.42h; from 30% on, the cloth stays held aside until you are inside
        const hz=bz+zs(90)+zs(40)*Math.min(1,e*3), hr=Math.max(px.w*.17,px.h*.09); // the hand leads the body
        hand=e<.6?{x:mx-px.w*.04, y:px.top+px.h*.5, z:hz, rx:hr, ry:hr*1.3, rz:hr, zmax:zmax*.7, side:walk.side}:null;
        const ce=Math.min(1,Math.max(0,(e-.1)/.9)), cee=ce<.45?ce*ce*1.2:ease(ce); // a slow step in, then through
        cz=-F+Math.min(1,cee)*(F-30);
        ctr[0]=W/2+(mx-W/2)*Math.min(1,cee)*.95; ctr[1]=H*.5+(px.top+px.h*.55-H*.5)*Math.min(1,cee)*.95; gl.uniform2f(loc.ctr,ctr[0],ctr[1]);
        if (e>=.78 && !walk.fired){ walk.fired=true; onIn&&onIn(); }
        if (e>=1){ walk=null; body=null; hand=null; running(false); }
      } else if (walk){ const e=(performance.now()-walk.t0)/walk.ms, P=walk.P;
        const zs=Math.min(1,Math.max(.6,(P.px.h||400)/600)), zb=(-220+Math.min(1,e*1.1)*820)*zs; // shorter noren, shorter stride
        const bx=walk.x??(P.px.x+P.px.w/2); // follow: the person is centred where you clicked, about one noren wide
        body={x:bx, y:P.px.top+P.px.h*1.0, z:zb, rx:walk.x!=null?P.px.w*.5:Math.max(P.px.w*.3,P.px.h*.16), ry:P.px.h*.55, rz:Math.max(P.px.w*.28,P.px.h*.3)};
        const ce=ease(Math.min(1,Math.max(0,(e-.28)/.72)));
        cz=-F+ce*(F-30);
        ctr[0]=W/2+(bx-W/2)*ce*.95; ctr[1]=H*.5+(P.px.top+P.px.h*.5-H*.5)*ce*.95; // stays inside the plate
        gl.uniform2f(loc.ctr,ctr[0],ctr[1]);
        if (e>=.72 && !walk.fired){ walk.fired=true; onIn&&onIn(); }
        if (e>=1){ walk=null; body=null; running(false); }
      }
      for (let s=0;s<2;s++) step(1/120);
      draw();
      raf=0; if ((visible||walk) && alive && !stopped) raf=requestAnimationFrame(frame);
    }
    let stopped=false;
    function running(on){ stopped=!on; if (on && !raf){ raf=requestAnimationFrame(frame); } if (!on){ cancelAnimationFrame(raf); raf=0; } }
    // settle the cloth before the first frame
    for (let s=0;s<240;s++) step(1/120);
    let io=null, move=null, leave=null;
    if (opts.still){ draw(); let src=cv;
      if (ink){ src=document.createElement("canvas"); src.width=cv.width; src.height=cv.height; const x=src.getContext("2d"); x.drawImage(cv,0,0); x.drawImage(ink,0,0); }
      const url=src.toDataURL("image/jpeg",.82); destroy(); return {url}; }
    draw();
    io=("IntersectionObserver" in window)?new IntersectionObserver(es=>{ visible=es[0].isIntersecting; if (visible&&!stopped&&!raf) raf=requestAnimationFrame(frame); if(!visible){cancelAnimationFrame(raf); raf=0;} }):null;
    if (io) io.observe(stage);
    if (!reduce) raf=requestAnimationFrame(frame);
    function toWorld(e){ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]; }
    move=e=>{ if (walk||stopped) return; const [x,y]=toWorld(e); const rr=Math.min(W,H)*.075; hand={x,y,z:-rr+Math.min(W,H)*.03,rx:rr,ry:rr,rz:rr}; if(!raf&&!reduce) raf=requestAnimationFrame(frame); };
    leave=()=>{ hand=null; };
    stage.addEventListener("pointermove",move); stage.addEventListener("pointerleave",leave);
    function destroy(){ alive=false; cancelAnimationFrame(raf); if (io) io.disconnect(); if (move){ stage.removeEventListener("pointermove",move); stage.removeEventListener("pointerleave",leave); }
      const ext=gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext(); cv.remove(); if (ink) ink.remove(); }
    return {
      stage,
      panels:()=>panels.map(P=>P.px),
      walk(i,cb,x){ if (walk) return; onIn=cb; hand=null; if (reduce){ cb&&cb(); return; }
        const P=panels[i], fx=(spec.follow && x!=null) ? Math.min(P.px.x+P.px.w*.95, Math.max(P.px.x+P.px.w*.05, x)) : null; // stay on the chosen noren
        // a centred push sends the noren toward the doorframe (left noren to the left, right noren to the right);
        // the middle one goes away from the side you clicked, or to the right
        const side=i===0?-1:i===panels.length-1?1:(fx!=null&&fx>P.px.x+P.px.w/2?-1:1);
        walk={P,x:fx,side,t0:performance.now(),ms:push?2400:1900,fired:false}; running(true); },
      reset(){ walk=null; body=null; cz=-F; ctr[0]=W/2; ctr[1]=H*.5; gl.uniform2f(loc.ctr,ctr[0],ctr[1]); running(true); if (reduce) draw(); },
      destroy
    };
  }
  return {create};
})();
window.Cloth = Cloth;
