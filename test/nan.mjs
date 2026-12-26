import {LINIEN} from '../src/data.js';import {baueRoute} from '../src/route.js';
for(const L of LINIEN){const R=baueRoute(L);for(const k of['X','Z','Y','G','H','K','tz','rw','lane','tief','plat'])for(let i=0;i<R.N;i++)if(!isFinite(R[k][i])){console.log(L.id,k,i,R.N);break}}
