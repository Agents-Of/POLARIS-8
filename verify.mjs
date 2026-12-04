import fs from 'node:fs';import vm from 'node:vm';
const html=fs.readFileSync(new URL('./docs/index.html',import.meta.url),'utf8'),js=fs.readFileSync(new URL('./docs/app.js',import.meta.url),'utf8');
for(const id of ['clockplot','pathplot','matrix','treeplot','worldlog','belief'])if(!html.includes(`id="${id}"`))throw Error(`missing ${id}`);
const T=['111','110','101','011','100','001','010','000'];function p(a){return a.length?a.flatMap((v,i)=>p(a.filter((_,j)=>i!==j)).map(x=>[v,...x])):[[]]}const all=p([1,2,3,4,5,6]).map(x=>[0,...x,7]);if(all.length!==720)throw Error('permutation count');
function d(path){let z=[0,0,0];for(let i=1;i<8;i++){let a=T[path[i-1]],b=T[path[i]],u=0,v=0,c=[];for(let j=0;j<3;j++)if(a[j]!==b[j]){c.push(j);b[j]==='1'?u++:v++}if(u>v)z[0]++;if(u>1||v>1)z[1]++;if(c.length>1&&c.at(-1)-c[0]!==c.length-1)z[2]++}return z}const strict=all.filter(x=>d(x).every(v=>v===0));
const kw=[[1,10,13,25,44,6,33,12],[43,58,49,17,28,47,31,45],[14,38,30,21,50,64,56,35],[34,54,55,51,32,40,62,16],[9,61,37,42,57,59,53,20],[5,60,63,3,48,29,39,8],[26,41,22,27,18,4,52,23],[11,19,36,24,46,7,15,2]].flat();if(new Set(kw).size!==64||Math.min(...kw)!==1||Math.max(...kw)!==64)throw Error('King Wen matrix is not a permutation');
console.log(JSON.stringify({permutations:all.length,strict_paths:strict.length,king_wen_unique:new Set(kw).size,source_bytes:html.length+js.length},null,2));
