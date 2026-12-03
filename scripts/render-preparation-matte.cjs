/* Produce a synchronized foreground matte without altering either filmed rendition.
   Pass the local ffmpeg executable as the first argument. */
const {execFileSync} = require("node:child_process");
const sharp = require("sharp");
const ffmpeg=process.argv[2] || "ffmpeg";
const width=256,height=144,columns=16,rows=19;
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const stops=require("../src/components/journey/glass-rim.json");
function rim(n) {
  for(let i=1;i<stops.length;i++){
    const [end,b]=stops[i], [start,a]=stops[i-1];
    if(n<=end)return a+(b-a)*Math.max(0,(n-start)/(end-start));
  }
  return stops.at(-1)[1];
}
(async()=>{
  const frames=execFileSync(ffmpeg,["-loglevel","error","-i","public/journey/preparation.mp4","-vf","scale=256:144","-pix_fmt","rgb24","-f","rawvideo","pipe:1"],{maxBuffer:48e6});
  const count=frames.length/(width*height*3);
  const atlasWidth=columns*width, atlas=Buffer.alloc(atlasWidth*height*rows*4);
  for(let n=34;n<count;n++){
    const f=frames.subarray(n*width*height*3), a=new Uint8Array(width*height), yRim=rim(n);
    const zoom=smooth((n-87)/81), cx=.502, half=.185+.032*zoom;
    const stone=yRim+.446;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const u=(x+.5)/width,v=(y+.5)/height,i=y*width+x;
      const r=f[i*3],g=f[i*3+1],b=f[i*3+2];
      // Restrict the colour key to the actual paths of the pour, slices, mint and steam.
      // This excludes the original moving wall shadows around the photographed action.
      let item=0;
      if(n>=82 && u>.22 && u<.81 && v<yRim+.01) {
        const left=(y*width+Math.floor(width*.19))*3, right=(y*width+Math.floor(width*.86))*3;
        const mix=(u-.19)/.67;
        const wallChroma=(f[left]-f[left+2])*(1-mix)+(f[right]-f[right+2])*mix;
        const yellow=smooth(((r-b)-wallChroma-8)/18);
        const green=smooth((g-r+3)/13);
        const inner=n<184?smooth((.12-Math.abs(u-.553))/.035):1;
        item=Math.max(yellow,green)*inner;
        // Preserve the last pale steam, only inside the narrow plume above the glass.
        if(n>265){
          const glow=(r+g+b-(f[left]+f[left+1]+f[left+2])*(1-mix)-(f[right]+f[right+1]+f[right+2])*mix)/3;
          item=Math.max(item,smooth((glow-4)/17)*smooth((.099-Math.abs(u-.53))/.03)*smooth((v-.12)/.1));
        }
      }
      const h=(v-yRim)/.49;
      const bodyWidth=half*(1-.30*Math.pow(Math.max(0,h),1.5));
      const body=smooth((bodyWidth+.014-Math.abs(u-cx))/.015)*smooth((v-yRim+.014)/.012);
      const hx=cx+half+.03, hy=yRim+.197;
      const handleRing=Math.hypot((u-hx)/.089,(v-hy)/.163);
      const handle=smooth((1.12-handleRing)/.14)*smooth((handleRing-.53)/.19)*smooth((u-cx-half+.027)/.022);
      const surface=smooth((v-stone+.016)/.021);
      a[i]=Math.round(255*Math.max(body,handle,surface,item));
    }
    const tx=n%columns*width,ty=Math.floor(n/columns)*height;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=y*width+x;
      const alpha=Math.max(a[i],.88*(a[i-1]||0),.88*(a[i+1]||0),.88*(a[i-width]||0),.88*(a[i+width]||0));
      const margin=smooth(Math.min(x,width-1-x)/17)*smooth((height-1-y)/6);
      const p=((ty+y)*atlasWidth+tx+x)*4;
      atlas[p]=atlas[p+1]=atlas[p+2]=255;atlas[p+3]=Math.round(alpha*margin);
    }
  }
  const raw={width:atlasWidth,height:rows*height,channels:4};
  for(const [file,w] of [["preparation-matte",4096],["preparation-matte-small",3072]]) {
    await sharp(atlas,{raw}).resize(w).webp({quality:75,alphaQuality:96,effort:5}).toFile("public/journey/"+file+".webp");
  }
})();
