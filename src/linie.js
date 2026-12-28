// Gewählte Linie: Kennung und Fahrtziele je Richtung für alle Texte. Wird beim Aufbau der Strecke gesetzt
export const LN={id:'1',ri:{1:'Senne','-1':'Schildesche'},off:0};
// Linienfarben: 1 blau, 2 hellgrün, 3 gelb, 4 rot (Angabe Corbin, Gelb und Rot auch im Stadtbahn-Wiki). [Fläche, Schrift]
export const LFB={1:['#0a63b0','#ffffff'],2:['#86c440','#12230a'],3:['#ffe100','#111111'],4:['#e30613','#ffffff'],SEV:['#7a3f93','#ffffff']};
export const lfb=id=>LFB[id]||['#555555','#ffffff'];
const RI={1:{1:'Senne','-1':'Schildesche'},2:{1:'Sieker','-1':'Altenhagen'},3:{1:'Dürkopp Tor 6','-1':'Babenhausen Süd'},4:{1:'Stieghorst','-1':'Lohmannshof'}};
export const setzeLinie=(id,off=0)=>{LN.id=String(id||1);LN.ri=RI[LN.id];LN.off=off;return LN};
export const ziele=id=>RI[id];
