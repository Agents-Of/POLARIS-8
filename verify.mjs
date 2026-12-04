import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const pages=['index','prologue',...Array.from({length:8},(_,i)=>'chapter-'+String(i+1).padStart(2,'0')),'epilogue'];
const bits=['111','011','101','110','100','001','010','000'];
const perm=a=>a.length?a.flatMap((v,i)=>perm(a.filter((_,j)=>j!==i)).map(p=>[v,...p])):[[]];
const paths=perm([1,2,3,4,5,6]).map(p=>[0,...p,7]);
function defects(p){const result=[0,0,0];for(let i=1;i<p.length;i++){const a=bits[p[i-1]],b=bits[p[i]],rise=[],fall=[];for(let j=0;j<3;j++){if(a[j]==='0'&&b[j]==='1')rise.push(j);if(a[j]==='1'&&b[j]==='0')fall.push(j)}const changed=[...rise,...fall].sort();result[0]+=Number(rise.length>fall.length);result[1]+=Number(rise.length>1||fall.length>1);result[2]+=Number(changed.length===2&&changed[1]-changed[0]===2)}return result}
const monotonic=paths.filter(p=>defects(p)[0]===0),polarity=monotonic.filter(p=>defects(p)[1]===0),strict=polarity.filter(p=>defects(p)[2]===0);
assert.deepEqual([paths.length,monotonic.length,polarity.length,strict.length],[720,36,24,2]);
assert.deepEqual(strict,[[0,1,2,3,4,6,5,7],[0,3,2,1,5,6,4,7]]);
assert.deepEqual(defects([0,1,2,3,4,5,6,7]),[0,0,1]);
const dist=(p,q)=>p.reduce((n,v,i)=>n+p.slice(i+1).filter(w=>q.indexOf(v)>q.indexOf(w)).length,0);
const hist=[0,0,0],near=[0,0,0];for(const p of polarity){const d=defects(p)[2];hist[d]++;if(d===1)near[Math.min(...strict.map(q=>dist(p,q)))]++}
assert.deepEqual(hist,[2,12,10]);assert.deepEqual(near,[0,8,4]);
let states=0;for(let N=2;N<=100;N++){const h=p=>p<N?p+1:2*N-p;for(let p=0;p<2*N;p++){const q=(p+N)%(2*N);assert.equal(h(p)+h(q),N+1);assert.notEqual(p<N,q<N);states++}}
const expectedIds=[[],['rhythms','day'],['bells','glass','wheel'],['trajectory','pair','inversions'],['lines','cube','octagon'],['plot','hist','zig','distanceplot'],['matrix','hex','stitch','body','polarlist'],['tree','clocks','trion','dimensions'],['sense','faculties','planks'],['houses','growth','lenses','options'],['return','direction','visit']];
let scripts=0;for(const [i,page] of pages.entries()){const html=read('./docs/'+page+'.html');const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,page+' duplicate IDs');for(const id of expectedIds[i])assert.ok(ids.includes(id),page+' missing '+id);for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){new vm.Script(m[1],{filename:page+'.html'});scripts++;for(const ref of m[1].matchAll(/\$\(['"]([^'"]+)['"]\)/g))assert.ok(ids.includes(ref[1]),page+' missing script target '+ref[1])}for(const m of html.matchAll(/href="([^"]+\.html)(?:#[^"]*)?"/g)){assert.ok(fs.existsSync(new URL('./docs/'+m[1],import.meta.url)),page+' broken link '+m[1])}}
const chapter=read('./docs/chapter-05.html');const matrix=JSON.parse(chapter.match(/KW=(\[\[.*?\]\])/)[1]);const std=JSON.parse(chapter.match(/std=(\[.*?\])/)[1]);const k=(l,u)=>matrix[std.indexOf(u)][std.indexOf(l)];assert.deepEqual([...matrix.flat()].sort((a,b)=>a-b),Array.from({length:64},(_,i)=>i+1));assert.deepEqual(bits.map((_,i)=>k(i,i)),[1,58,30,57,52,51,29,2]);assert.deepEqual(bits.slice(0,-1).map((_,i)=>k(i,i+1)),[43,38,37,18,62,3,7]);assert.deepEqual(bits.map((_,i)=>k(i,7-i)),[11,60,55,18,53,21,47,12]);
const spec=read('./SPECIFICATION.md');assert.match(spec,/Lake 011/);assert.match(spec,/Wind 110/);
console.log(JSON.stringify({pages:pages.length,compiled_scripts:scripts,oriented_states:states,permutations:paths.length,monotonic:monotonic.length,polarity:polarity.length,strict:strict.length,adjacency_histogram:hist,one_defect_nearest_distance:near,hexagram_cells:64},null,2));
console.log('Static integration and mathematical assertions passed. Browser behavior and historical source accuracy require separate checks.');
