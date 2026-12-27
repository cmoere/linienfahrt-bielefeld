// Licht sparen: Lampen, die einen Bildpunkt nicht erreichen, und Schatten auf abgewandten Flächen werden nicht berechnet. Ferne Schatten mit vier statt sechzehn Abfragen.
import * as THREE from 'three';
{const C=THREE.ShaderChunk;let a=C.lights_fragment_begin;const i=a.indexOf('DirectionalLight directionalLight');let v=a.slice(0,i),d=a.slice(i);const RE='RE_Direct( directLight,';
  v=v.split(RE).join('if( directLight.visible ) '+RE);
  d=d.replace(RE,'if( dirAn ) '+RE).replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirAn = dot( geometryNormal, directLight.direction ) > 0.0;').replace('( directLight.visible && receiveShadow ) ? getShadow(','( directLight.visible && receiveShadow && dirAn ) ? getSonne(').replace('DirectionalLight directionalLight;','DirectionalLight directionalLight;\n\tbool dirAn;');
  if(!d.includes('getSonne(')||!d.includes('if( dirAn )'))console.warn('Lichtsparen passt nicht zu dieser three-Fassung');else{C.lights_fragment_begin=v+d;
    C.shadowmap_pars_fragment+=`
#if NUM_DIR_LIGHT_SHADOWS > 0
#ifdef USE_SHADOWMAP
	float getSonne( sampler2D m, vec2 g, float st, float bias, float rad, vec4 c ) {
		if ( vViewPosition.z < 34.0 ) return getShadow( m, g, st, bias, rad, c );
		vec3 q = c.xyz / c.w; q.z += bias;
		if ( q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 || q.z > 1.0 ) return 1.0;
		vec2 t = 1.0 / g, f = fract( q.xy * g + 0.5 ), u = q.xy - f * t;
		float s = mix( mix( texture2DCompare( m, u, q.z ), texture2DCompare( m, u + vec2( t.x, 0.0 ), q.z ), f.x ), mix( texture2DCompare( m, u + vec2( 0.0, t.y ), q.z ), texture2DCompare( m, u + t, q.z ), f.x ), f.y );
		vec2 r = abs( q.xy - 0.5 ) * 2.0; return mix( mix( 1.0, s, st ), 1.0, smoothstep( 0.86, 1.0, max( r.x, r.y ) ) );
	}
#endif
#endif
`}}
