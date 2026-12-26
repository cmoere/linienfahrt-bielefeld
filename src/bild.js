// Bildberechnung: Kontaktschatten aus der Tiefe, Lichtschein, Filmkurve, Schärfe. Güte 1 zeichnet direkt.
import * as THREE from 'three';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const TIEFE=`uniform sampler2D tD;uniform mat4 iP;uniform vec2 nf;
float lz(vec2 q){float d=texture2D(tD,q).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
vec3 ort(vec2 q){float z=lz(q);vec4 p=iP*vec4(q*2.-1.,.5,1.);vec3 r=p.xyz/p.w;return r*(z/-r.z);}`;
const P=(u,f,def)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,defines:def||{}});
const U=v=>({value:v});
export class Bild{
  constructor(r){this.r=r;this.s=new THREE.Scene();this.c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.s.add(this.q);const iP=U(new THREE.Matrix4()),nf=U(new THREE.Vector2()),px=U(new THREE.Vector2());this.u={iP,nf};
    this.ao=P({tD:U(null),iP,nf,px,rad:U(.55),pr:U(1),max1:U(90)},`varying vec2 v;uniform vec2 px;uniform float rad,pr,max1;${TIEFE}
      float ha(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){vec3 p=ort(v);if(-p.z>max1){gl_FragColor=vec4(1.);return;}
        vec3 l=ort(v-vec2(px.x,0.)),r=ort(v+vec2(px.x,0.)),u=ort(v+vec2(0.,px.y)),d=ort(v-vec2(0.,px.y));vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(d.z-p.z)<abs(u.z-p.z)?p-d:u-p;vec3 n=normalize(cross(dx,dy));
        float R=rad*(1.+smoothstep(4.,40.,-p.z)*2.2),s=clamp(R*pr/-p.z,3.*px.y,.16);float w=ha(gl_FragCoord.xy)*6.2832,o=0.;const int N=14;
        for(int i=0;i<N;i++){float k=(float(i)+.5+.5*ha(gl_FragCoord.yx+float(i)))/float(N),a=w+float(i)*2.39996;vec2 q=v+vec2(cos(a),sin(a)*px.y/px.x)*s*k*vec2(1.,1.)*px.x/px.y*vec2(1.,1.);vec3 h=ort(q)-p;float e=dot(h,h),c=max(0.,dot(n,h)/sqrt(e+1e-5)-.09-.0015*-p.z);o+=c*smoothstep(1.,.25,sqrt(e)/R)*step(0.,.5-abs(q.x-.5))*step(0.,.5-abs(q.y-.5));}
        float A=clamp(1.-o*2.1/float(N),0.,1.);gl_FragColor=vec4(mix(A*A,1.,smoothstep(max1*.55,max1,-p.z)),0.,0.,1.);}`);
    this.bl=P({t:U(null),tD:U(null),iP,nf,ri:U(new THREE.Vector2())},`varying vec2 v;uniform sampler2D t;uniform vec2 ri;${TIEFE}void main(){float z=lz(v),a=0.,w=0.;for(int i=-3;i<=3;i++){vec2 q=v+ri*float(i);float k=exp(-float(i*i)*.16)*step(abs(lz(q)-z),.08+.03*z);a+=texture2D(t,q).x*k;w+=k;}gl_FragColor=vec4(a/max(w,1e-3));}`);
    this.ab=P({t:U(null),px:U(new THREE.Vector2()),erst:U(0)},`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float erst;vec3 g(float x,float y){vec3 c=texture2D(t,v+px*vec2(x,y)).rgb;return erst>.5?min(c,vec3(24.))/(1.+dot(min(c,vec3(24.)),vec3(.25))*.35):c;}void main(){vec3 c=g(0.,0.)*.125+(g(-2.,-2.)+g(2.,-2.)+g(-2.,2.)+g(2.,2.))*.03125+(g(0.,-2.)+g(-2.,0.)+g(2.,0.)+g(0.,2.))*.0625+(g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.))*.125;gl_FragColor=vec4(max(c,vec3(0.)),1.);}`);
    this.au=P({t:U(null),px:U(new THREE.Vector2())},`varying vec2 v;uniform sampler2D t;uniform vec2 px;vec3 g(float x,float y){return texture2D(t,v+px*vec2(x,y)).rgb;}void main(){gl_FragColor=vec4((g(0.,0.)*4.+(g(-1.,0.)+g(1.,0.)+g(0.,-1.)+g(0.,1.))*2.+g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.))/16.,1.);}`);this.au.blending=THREE.AdditiveBlending;
    this.en=P({t:U(null),tA:U(null),tB:U(null),px,schein:U(.05),toneMappingExposure:U(1),ko:U(1.06),sat:U(1.05),scharf:U(.22),vig:U(.16),zeit:U(0),aoK:U(1)},`varying vec2 v;uniform sampler2D t,tA,tB;uniform vec2 px;uniform float schein,toneMappingExposure,ko,sat,scharf,vig,zeit,aoK;
      vec3 RRT(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
      vec3 film(vec3 c){const mat3 A=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 B=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c*=toneMappingExposure/.6;return clamp(B*RRT(A*c),0.,1.);}
      vec3 hol(vec2 q){float a=mix(1.,texture2D(tA,q).x,aoK);vec3 c=texture2D(t,q).rgb;return max(c,vec3(0.))*mix(vec3(a),vec3(a)+vec3(.10,.07,.05)*a*(1.-a),1.);}
      vec3 srgb(vec3 c){return mix(1.055*pow(c,vec3(.41666))-.055,c*12.92,step(c,vec3(.0031308)));}
      void main(){vec3 B=texture2D(tB,v).rgb;vec3 c=film(mix(hol(v),B,schein));vec3 n=film(hol(v+vec2(px.x,0.)))+film(hol(v-vec2(px.x,0.)))+film(hol(v+vec2(0.,px.y)))+film(hol(v-vec2(0.,px.y)));c=clamp(c+(c-n*.25)*scharf,0.,1.);
        c=srgb(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=clamp((c-.5)*ko+.5,0.,1.);vec2 q=v-.5;c*=1.-vig*smoothstep(.25,.85,length(q)*1.25);float h=fract(sin(dot(gl_FragCoord.xy+zeit,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(h-.5)/255.*1.6,1.);}`)}
  an=true;
  groesse(w,h,q){this.an=q>1;const k=w+'x'+h+'q'+q;if(k===this.k)return;this.k=k;this.weg();if(!this.an)return;const T=(w,h,o={})=>{const t=new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:THREE.HalfFloatType,depthBuffer:false,...o});t.texture.generateMipmaps=false;return t};const D=new THREE.DepthTexture(w,h);D.type=THREE.UnsignedIntType;D.minFilter=D.magFilter=THREE.NearestFilter;this.H=T(w,h,{depthBuffer:true,depthTexture:D,samples:4});const m=q===3?1:.5;this.a=T(w*m,h*m,{type:THREE.UnsignedByteType});this.b=T(w*m,h*m,{type:THREE.UnsignedByteType});this.m=[];let x=w>>1,y=h>>1;for(let i=0;i<6&&x>4&&y>4;i++){this.m.push(T(x,y));x>>=1;y>>=1}this.w=w;this.h=h;this.p1=new THREE.Vector2(1/w,1/h);this.pa=new THREE.Vector2(1/(w*m),1/(h*m))}
  weg(){for(const t of[this.H,this.a,this.b,...(this.m||[])])if(t){t.depthTexture&&t.depthTexture.dispose();t.dispose()}this.H=null}
  zug(m,z){this.q.material=m;this.r.setRenderTarget(z);this.r.render(this.s,this.c)}
  // o: {nacht, regen, tunnel}
  zeichne(S,C,o={}){const r=this.r;if(!this.an||!this.H){r.setRenderTarget(null);r.render(S,C);return}
    const ac=r.autoClear;r.autoClear=true;r.setRenderTarget(this.H);r.render(S,C);const sm=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;const u=this.u;u.iP.value.copy(C.projectionMatrixInverse);u.nf.value.set(C.near,C.far);const D=this.H.depthTexture;
    const A=this.ao.uniforms;A.tD.value=D;A.px.value=this.pa;A.pr.value=1/Math.tan(C.fov*Math.PI/360)*.5;A.rad.value=o.innen?.42:.6;this.zug(this.ao,this.a);const B=this.bl.uniforms;B.tD.value=D;B.t.value=this.a.texture;B.ri.value.set(this.pa.x,0);this.zug(this.bl,this.b);B.t.value=this.b.texture;B.ri.value.set(0,this.pa.y);this.zug(this.bl,this.a);
    const L=this.ab.uniforms;for(let i=0;i<this.m.length;i++){const q=i?this.m[i-1]:this.H;L.t.value=q.texture;L.px.value.set(1/q.width,1/q.height);L.erst.value=i?0:1;this.zug(this.ab,this.m[i])}r.autoClear=false;const R=this.au.uniforms;for(let i=this.m.length-1;i>0;i--){R.t.value=this.m[i].texture;R.px.value.set(1/this.m[i].width,1/this.m[i].height);this.zug(this.au,this.m[i-1])}r.autoClear=true;
    const E=this.en.uniforms;E.t.value=this.H.texture;E.tA.value=this.a.texture;E.tB.value=this.m[0].texture;E.px.value=this.p1;E.toneMappingExposure.value=r.toneMappingExposure;E.schein.value=(.012+.03*(o.nacht||0)+.008*(o.tunnel||0));E.zeit.value=(E.zeit.value+1)%97;this.zug(this.en,null);r.shadowMap.autoUpdate=sm;r.autoClear=ac}
}
