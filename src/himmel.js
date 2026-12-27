import * as THREE from 'three';
export function himmel(){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{sun:{value:new THREE.Vector3(0,1,0)},oben:{value:new THREE.Color()},hor:{value:new THREE.Color()},sc:{value:new THREE.Color()},wolk:{value:.4},wc:{value:new THREE.Color()},t:{value:0},nacht:{value:0},klar:{value:1}},
  vertexShader:`varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`varying vec3 d;uniform vec3 sun,oben,hor,sc,wc;uniform float wolk,t,nacht,klar;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,oben,pow(y,.48));float s=max(dot(v,normalize(sun)),0.);c+=sc*(pow(s,5000.)*16.*klar+pow(s,220.)*.42*klar+pow(s,14.)*.17*klar+pow(s,3.)*.08*klar);
  if(nacht>.02&&v.y>.0){vec2 q=v.xz/(v.y+.35)*230.;float st=step(.9975,h(floor(q)))*h(floor(q)+3.)*smoothstep(.05,.4,v.y);c+=vec3(st)*nacht*klar*.8;}
  if(v.y>.01){vec2 p=v.xz/(v.y+.12)*1.15+t*.004;float f=fb(p*1.3);float a=smoothstep(1.-wolk,1.-wolk+.33,f)*smoothstep(.01,.16,v.y);float l=fb(p*1.3+normalize(sun.xz+.001)*.18);vec3 w=wc*(1.05-.42*smoothstep(.2,.9,f+l*.35-.15));c=mix(c,w,a*.93);}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
  const o=new THREE.Mesh(new THREE.SphereGeometry(100,32,20),m);o.frustumCulled=false;o.renderOrder=-10;return o}
