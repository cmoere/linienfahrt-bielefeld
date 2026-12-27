// Scheibe mit gerechnetem Innenraum: der Blickstrahl trifft Decke, Boden, Sitze, Köpfe und die Fenster gegenüber. Für Züge und Busse im Verkehr, ohne eigene Bauteile
import * as THREE from 'three';
export const RG={hell:{value:.3}};
// b halbe Breite, bo Fußboden, de Decke, s0 Sitzhöhe, fu/fo Fenster gegenüber, fahr Fahrerplatz [x,z], polster Farbe
export function raumglas({b=1.22,bo=.95,de=3.12,fu=1.70,fo=2.82,fahr=[0,1.15],vorn=0,polster=[.10,.16,.34]}){
  const m=new THREE.MeshStandardMaterial({color:'#04060a',roughness:.05,metalness:.0,envMapIntensity:1.25});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uRH:RG.hell});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRP,vRC,vRN;').replace('#include <begin_vertex>',`#include <begin_vertex>
      mat4 rM=modelMatrix;
      #ifdef USE_INSTANCING
      rM=rM*instanceMatrix;
      #endif
      vRP=position;vRN=normal;vRC=(inverse(rM)*vec4(cameraPosition,1.)).xyz;`);
    const f=v=>v.toFixed(3);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vRP,vRC,vRN;uniform float uRH;
      float rH(float n){return fract(sin(n*127.1)*43758.5453);}
      float kugel(vec3 o,vec3 d,vec3 c,vec3 r){vec3 p=(o-c)/r,q=d/r;float a=dot(q,q),b=dot(p,q),e=dot(p,p)-1.,h=b*b-a*e;return h<0.?-1.:(-b-sqrt(h))/a;}
      vec3 raum(vec3 o,vec3 d){float B=${f(b)},t=9.;vec3 c=vec3(.10);float lk=0.;
        float tx=d.x>0.?(B-o.x)/d.x:(-B-o.x)/d.x,ty=d.y>0.?(${f(de)}-o.y)/d.y:(${f(bo)}-o.y)/d.y;
        if(ty<tx){t=ty;vec3 p=o+d*t;if(d.y>0.){float l=smoothstep(.09,.05,abs(abs(p.x)-.46));c=mix(vec3(.62,.63,.61),vec3(1.9,1.86,1.72),l);}else c=vec3(.13,.135,.14)*(.8+.3*step(.5,fract(p.z*1.2)));}
        else{t=tx;vec3 p=o+d*t;float w=step(${f(fu)},p.y)*step(p.y,${f(fo)})*step(.10,fract(p.z/1.55));c=mix(vec3(.50,.51,.50),vec3(.95,1.05,1.15)*(uRH<.5?1.5:.12),w);}
        // Sitzreihen: zwei Ebenen links und rechts des Gangs
        for(int k=0;k<2;k++){float X=(k==0?1.:-1.)*.52,ts=(X-o.x)/d.x;if(ts>0.02&&ts<t){vec3 p=o+d*ts;float r=floor(p.z/.82),z=fract(p.z/.82)*.82,hr=rH(r*3.+float(k)*17.),frei=step(.16,rH(r+9.));float h0=${f(bo)}+.42,h1=${f(bo)}+1.12;float s1=step(.05,z)*step(z,.17)*step(h0,p.y)*step(p.y,h1)*frei,s2=step(.05,z)*step(z,.55)*step(h0,p.y)*step(p.y,h0+.12)*frei;
            float kop=step(length(vec2((z-.30)/.10,(p.y-h1-.20)/.135)),1.)*step(.52,hr)*frei,rum=step(length(vec2((z-.30)/.17,(p.y-h1+.20)/.36)),1.)*step(.52,hr)*frei;
            if(rum>.5){t=ts;c=mix(vec3(.10,.11,.13),vec3(rH(hr*9.)*.4+.06,rH(hr*5.)*.3+.06,rH(hr*7.)*.35+.07),.8);}if(kop>.5){t=ts;c=p.y>h1+.24?vec3(.10,.07,.05):vec3(.52,.36,.27);}if(s1+s2>.5){t=ts;c=vec3(${polster.map(f).join()})*(.8+.5*rH(floor(p.y*22.)+floor(p.z*31.)));}}}
        // Haltestangen
        {float X=.62*sign(o.x+.001),ts=(X-o.x)/d.x;if(ts>0.02&&ts<t){vec3 p=o+d*ts;if(abs(fract(p.z/2.4)-.5)*2.4<.02){t=ts;c=vec3(.95,.62,.08);}}}
        ${vorn?`if(vRN.z<-.4||o.z<${f(fahr[1]+1.05)}){float k=kugel(o,d,vec3(${f(fahr[0])},${f(bo+1.42)},${f(fahr[1])}),vec3(.095,.13,.115)),r=kugel(o,d,vec3(${f(fahr[0])},${f(bo+.98)},${f(fahr[1]+.04)}),vec3(.24,.36,.16)),p1=(${f(bo+.82)}-o.y)/d.y;vec3 q=o+d*p1;if(p1>0.&&p1<t&&q.z<${f(fahr[1]-.35)}){t=p1;c=vec3(.05,.055,.06);}if(r>0.&&r<t){t=r;c=vec3(.05,.07,.13);}if(k>0.&&k<t){t=k;c=(o+d*k).y>${f(bo+1.47)}?vec3(.07,.05,.04):vec3(.55,.38,.29);}}`:''}
        return c*exp(-t*.10);}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      {vec3 rd=normalize(vRP-vRC);float tu=.62;totalEmissiveRadiance+=raum(vRP-vRN*.02,rd)*uRH*vec3(.80,.90,.88)*tu*(1.-.75*pow(1.-abs(dot(rd,vRN)),4.));}`)};
  m.customProgramCacheKey=()=>'raum'+[b,bo,de,fu,fo,fahr,vorn,polster].join();return m}
