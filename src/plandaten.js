// Fahrplandaten der Linie 1, gültig ab 20.07.2026 (moBiel). Eigenes Paket, lässt sich getrennt aktualisieren
const A_TAG=[0,1,2,3,5,7,9,11,12,13,15,17,18,19,21,23,24,26,27,29,30,31], A_RAND=[0,1,2,3,4,6,8,10,11,12,14,16,17,18,20,21,22,24,25,27,28,29];
const B_TAG=[0,1,2,3,5,7,8,10,12,13,14,16,19,20,21,23,25,27,29,30,31,32], B_RAND=[0,1,2,3,5,7,8,10,12,13,14,16,18,19,20,22,24,25,27,28,29,30];
const m=t=>{const[h,q]=t.split('.').map(Number);return (h<4?h+24:h)*60+q};
const folge=(a,b,d,p)=>{const o=[];for(let t=m(a);t<=m(b);t+=d)o.push([t,p]);return o};
const sort=l=>l.sort((x,y)=>x[0]-y[0]);
export {ANDERE} from './andereplan.js';
export const PLAN={ // Richtung 1: Schildesche → Senne, -1: Senne → Schildesche
 1:{mf:sort([...folge('4.58','5.28',15,A_RAND),...folge('5.41','19.41',10,A_TAG),[m('7.14'),A_TAG,'S'],[m('13.35'),A_TAG,'S'],...folge('19.58','0.28',15,A_RAND)]),
    sa:sort([...folge('6.43','10.28',15,A_RAND),...folge('10.41','19.41',10,A_TAG),...folge('19.58','0.28',15,A_RAND)]),
    so:folge('8.43','0.28',15,A_RAND)},
 '-1':{mf:sort([...folge('4.45','5.30',15,B_RAND),...folge('5.45','19.15',10,B_TAG),[m('7.56'),B_TAG,'S'],[m('13.52'),B_TAG,'S'],...folge('19.30','0.15',15,B_RAND)]),
    sa:sort([...folge('6.45','10.30',15,B_RAND),...folge('10.45','19.35',10,B_TAG),...folge('19.45','0.15',15,B_RAND)]),
    so:folge('8.45','0.15',15,B_RAND)}};
