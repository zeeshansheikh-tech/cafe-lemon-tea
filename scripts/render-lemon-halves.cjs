/* Rebuild the preparation turntables from the approved photography with
   node scripts/render-lemon-halves.cjs. The site only decodes the finished WebPs. */
const sharp = require("sharp");
const path = require("node:path");

const target = "public/journey";
const tileWidth = 256, tileHeight = 288, columns = 8, sampling = 2;
const cut = 190, pivot = 124, turnSteps = 32, pressureSteps = 12;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const mix = (a, b, t) => a + (b - a) * t;

async function pixels(file) {
  return sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

function sample(photo, u, v, channel) {
  const {width, height} = photo.info;
  const x = clamp(u, 0, width - 1.001), y = clamp(v, 0, height - 1.001);
  const i = (Math.floor(y) * width + Math.floor(x)) * 4 + channel;
  const fx = x % 1, fy = y % 1, row = width * 4, data = photo.data;
  return mix(mix(data[i], data[i+4], fx), mix(data[i+row], data[i+row+4], fx), fy);
}

function profile(photo) {
  const {width, height} = photo.info;
  return Array.from({length:height}, (_, y) => {
    let l = 0, r = width - 1;
    const alpha = x => photo.data[(y * width + x) * 4 + 3];
    while (l < r && alpha(l) < 105) l++;
    while (r > l && alpha(r) < 105) r--;
    return {center:(l+r+1)/2, radius:(r-l+1)/2};
  });
}

function buildMesh(side, outline) {
  const vertices = [], triangles = [], sectors = 112;
  const addRing = (y, radius, center, face) => {
    const first = vertices.length;
    for (let j=0; j<=sectors; j++) {
      const a = 2*Math.PI*j/sectors, x = center+radius*Math.cos(a), z = radius*Math.sin(a);
      vertices.push({x:x-pivot, y:y-cut, z, u:x, v:y, face});
    }
    return first;
  };
  const connect = (a,b) => {
    for (let j=0; j<sectors; j++) triangles.push([a+j,b+j,b+j+1],[a+j,b+j+1,a+j+1]);
  };
  const rows = side === "stem" ? [cut, ...Array.from({length:cut},(_,i)=>cut-i-1)]
    : Array.from({length:outline.length-cut},(_,i)=>cut+i);
  let previous;
  for (const y of rows) {
    const {center,radius}=outline[y];
    if (radius < 1) break;
    const current=addRing(y,radius,center,false);
    if (previous !== undefined) connect(previous,current);
    previous=current;
  }
  const {radius,center}=outline[cut];
  let outer=addRing(cut,radius,center,true);
  for(let j=1;j<=20;j++) {
    const inner=addRing(cut,radius*(1-j/20),center,true);
    connect(outer,inner);
    outer=inner;
  }
  return {vertices, triangles};
}

async function render(side, index, mesh, peel, citrus, outline) {
  const opening=Math.min(index/turnSteps,1);
  const pressure=Math.max(0,(index-turnSteps)/pressureSteps);
  const angle=(side==="tip"?-0.62:0.55)*opening;
  const c=Math.cos(angle), s=Math.sin(angle);
  const top=side==="stem"?-202:-83;
  if (index === 0) {
    const y = side === "stem" ? 0 : cut;
    const height = side === "stem" ? cut : peel.info.height - cut;
    const original = await sharp(peel.data, {raw: peel.info})
      .extract({left: 0, top: y, width: peel.info.width, height}).png().toBuffer();
    return sharp({create:{width:tileWidth,height:tileHeight,channels:4,background:"#0000"}})
      .composite([{input:original,left:128-pivot,top:y-cut-top}]).png().toBuffer();
  }
  const w=tileWidth*sampling,h=tileHeight*sampling;
  const pixels=Buffer.alloc(w*h*4), depth=new Float32Array(w*h).fill(-Infinity);
  const slice=outline[cut];
  const projected=mesh.vertices.map(v=>{
    const lateral=(v.x-(slice.center-pivot))/slice.radius;
    const squeeze=pressure*(.035+.087*Math.abs(lateral)**1.6)*Math.exp(-((v.y/140)**2));
    const x=v.x*(1-squeeze);
    const y=v.y*(1+.025*pressure)+pressure*3.8*(1-lateral*lateral);
    const z=v.z*(1+.043*pressure);
    return {...v, px:(128+x)*sampling,py:(c*y-s*z-top)*sampling,pz:s*y+c*z};
  });
  for (const indices of mesh.triangles) {
    const [a,b,d]=indices.map(i=>projected[i]);
    const area=(b.py-d.py)*(a.px-d.px)+(d.px-b.px)*(a.py-d.py);
    if(Math.abs(area)<1e-6)continue;
    const left=Math.max(0,Math.floor(Math.min(a.px,b.px,d.px))),right=Math.min(w-1,Math.ceil(Math.max(a.px,b.px,d.px)));
    const start=Math.max(0,Math.floor(Math.min(a.py,b.py,d.py))),end=Math.min(h-1,Math.ceil(Math.max(a.py,b.py,d.py)));
    for(let iy=start;iy<=end;iy++)for(let ix=left;ix<=right;ix++) {
      const xx=ix+.5-d.px, yy=iy+.5-d.py;
      const u=((b.py-d.py)*xx+(d.px-b.px)*yy)/area;
      const v=((d.py-a.py)*xx+(a.px-d.px)*yy)/area, t=1-u-v;
      if(u<0||v<0||t<0)continue;
      const z=u*a.pz+v*b.pz+t*d.pz, offset=iy*w+ix;
      if(z<depth[offset])continue;
      depth[offset]=z;
      const sx=u*a.u+v*b.u+t*d.u, sy=u*a.v+v*b.v+t*d.v;
      const nz=(u*a.z+v*b.z+t*d.z)/slice.radius;
      const nx=(sx-slice.center)/slice.radius;
      // The donor face is elliptical in the photograph. Undo its oblique view.
      // Both faces share these material coordinates, including membrane irregularities.
      const fx=(351+106*nx+13*nz)*citrus.info.width/480;
      const fy=(183-16*nx+77*nz)*citrus.info.width/480;
      const radius=Math.hypot(nx,nz);
      // A mint leaf overlaps one corner of the donor's pith. Borrow the
      // opposing rind at the same radius, feathering only that occluded edge.
      const donorScale=citrus.info.width/480;
      const repair=clamp((321-fx/donorScale)/17,0,1)*clamp((fy/donorScale-211)/16,0,1);
      const exposure=Math.min(1,Math.abs(s)*5)*(1-.20*Math.max(0,(radius-.89)/.11));
      const shade=.93+.055*(-nx)+.025*nz-.05*pressure*Math.abs(nx);
      for(let ch=0;ch<3;ch++) {
        const surface=sample(peel,sx-.5,sy-.5,ch);
        const flesh=a.face?mix(sample(citrus,fx,fy,ch),
          sample(citrus,702*donorScale-fx,366*donorScale-fy,ch),repair):0;
        const value=a.face?mix(surface,flesh*shade,exposure)
          :surface*(1-.065*opening*(1-clamp(nz,0,1)));
        pixels[4*offset+ch]=clamp(Math.round(value),0,255);
      }
      pixels[4*offset+3]=255;
    }
  }
  return sharp(pixels,{raw:{width:w,height:h,channels:4}}).resize(tileWidth,tileHeight).png().toBuffer();
}

(async()=>{
  const peel=await pixels("public/hero/lemon.webp"),citrus=await pixels("public/hero/citrus-sunlit.webp");
  const outline=profile(peel);
  for(const side of ["stem","tip"]) {
    const mesh=buildMesh(side,outline);
    const count=turnSteps+1+(side==="tip"?pressureSteps:0), tiles=[];
    for(let i=0;i<count;i++) tiles.push({
      input:await render(side,i,mesh,peel,citrus,outline),left:(i%columns)*tileWidth,top:Math.floor(i/columns)*tileHeight,
    });
    await sharp({create:{width:columns*tileWidth,height:Math.ceil(count/columns)*tileHeight,channels:4,background:"#0000"}})
      .composite(tiles).webp({quality:92,alphaQuality:100,effort:5}).toFile(path.join(target,"lemon-"+side+"-turn.webp"));
  }
})().catch(error=>{console.error(error);process.exitCode=1});
