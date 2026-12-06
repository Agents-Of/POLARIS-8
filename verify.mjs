import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const pages=['index','prologue',...Array.from({length:8},(_,i)=>'chapter-'+String(i+1).padStart(2,'0')),'epilogue','partitioned-oracle'];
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
const expectedIds=[[],["dawn","sky"],["bells","bellread","tx","cx","px","all","clear","period","ordinal","wheel","wheelread","countrecords","countnext","countgap","countreset","countresult","countanswer","countcheck","wheelvisits","wheelstep","wheelreturn"],["N","mode","trajectory","states","read","prev","next","reset","tick","offset","phase","pair","pairread","step","testN","testH","testD","inversions","velocity","reflection","lightframes","lightread"],["lines","sign","atlas","cube","relation","relations","arrange","path","octagon"],["m","q","a","total","pick","plot","metrics","chosen","perfect","hist","distancebase","distanceplot","distread","zig","zigmode"],["matrix","hex","hexread","swap","comp","reverse","nuclear","journey","pairing","stitch","stitchread","body","frame","back","advance","zero","where","faculties","attention","compare","polarlist"],["daat","contiguous","mapping","tree","mapread","founding","clocks","clockread","both","inner","outer","reset","common","trion","expand","collapse","trionread","casting","dimensions","castread","civilclock","civilhours","civiladvance","civilreturn","civilreset","civilread"],["request","install","hidden","duplicate","recover","reset","sense","world","seen","belief","faculties","facread","planks","inspect","lose","restore","repair","shipread","signalcontrols","signalobserve","signaladdress","signaldeliver","signalwake","signalpath","signalread"],["houses","lens","question","counter","visits","size","growth","growthread","scenario","lenses","purpose","facts","values","limits","evidence","authority","backup","options"],["return","direction","reading","advance","visit"],["n","pane","buttons","read","association","fiberword","fibers","fibertotal"]];
let scripts=0;for(const [i,page] of pages.entries()){const html=read('./docs/'+page+'.html');const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,page+' duplicate IDs');for(const id of expectedIds[i])assert.ok(ids.includes(id),page+' missing '+id);for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){new vm.Script(m[1],{filename:page+'.html'});scripts++;for(const ref of m[1].matchAll(/\$\(['"]([^'"]+)['"]\)/g))assert.ok(ids.includes(ref[1]),page+' missing script target '+ref[1])}for(const m of html.matchAll(/href="([^"]+\.html)(?:#[^"]*)?"/g)){assert.ok(fs.existsSync(new URL('./docs/'+m[1],import.meta.url)),page+' broken link '+m[1])}}
// Exercise Chapter I handlers against a minimal DOM double; not a browser test.
const chapterOne=read('./docs/chapter-01.html'),nodes=Object.fromEntries([...chapterOne.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],{value:'',innerHTML:'',textContent:'',disabled:false}]));
nodes.period.value='8';nodes.ordinal.value='17';
vm.runInNewContext(chapterOne.match(/<script>([\s\S]*?)<\/script>/)[1],{document:{getElementById:id=>nodes[id]}});
const judge=a=>{nodes.countanswer.value=a;nodes.countcheck.onclick();return nodes.countresult.textContent};
assert.match(judge('0'),/^Correct/);
nodes.countnext.onclick();nodes.countnext.onclick();assert.match(judge('0'),/^Correct/);
nodes.countnext.onclick();assert.match(judge('1'),/^Correct/);
nodes.countnext.onclick();assert.match(judge('2'),/^Not quite/);assert.match(judge('1'),/^Correct/);
nodes.countnext.onclick();assert.match(judge('2'),/^Correct/);
nodes.countgap.onclick();assert.match(judge('2'),/^Not quite/);assert.match(judge('unknown'),/^Correct/);assert.equal(nodes.countnext.disabled,true);
nodes.countreset.onclick();assert.match(judge('0'),/^Correct/);
assert.match(nodes.wheelvisits.textContent,/1, 9, 17$/);
nodes.wheelreturn.onclick();assert.equal(Number(nodes.ordinal.value),25);assert.match(nodes.wheelvisits.textContent,/1, 9, 17, 25$/);
nodes.wheelstep.onclick();assert.equal(Number(nodes.ordinal.value),26);assert.match(nodes.wheelvisits.textContent,/2, 10, 18, 26$/);
// Exercise the actual sensory-chain handler in isolation against DOM doubles.
const seven=read('./docs/chapter-07.html'),signalNodes=Object.fromEntries(['signalobserve','signaladdress','signaldeliver','signalwake','signalpath','signalread'].map(id=>[id,{checked:false,innerHTML:'',textContent:''}]));
const signalScript=seven.match(/function signalpath\(\)[\s\S]*?signalpath\(\);<\/script>/)[0].replace('</script>','');
vm.runInNewContext(signalScript,{$:id=>signalNodes[id]});
const signalIds=['signalobserve','signaladdress','signaldeliver','signalwake'];
for(let mask=0;mask<16;mask++){signalIds.forEach((id,i)=>signalNodes[id].checked=Boolean(mask&(1<<i)));signalNodes.signalwake.onchange();const first=signalIds.findIndex(id=>!signalNodes[id].checked);assert.match(signalNodes.signalread.textContent,first<0?/All stipulated conditions/:new RegExp('Chain stops at '+['Observe','Address','Deliver','Invoke'][first]));}
const chapter=read('./docs/chapter-05.html');const matrix=JSON.parse(chapter.match(/KW=(\[\[.*?\]\])/)[1]);const std=JSON.parse(chapter.match(/std=(\[.*?\])/)[1]);const k=(l,u)=>matrix[std.indexOf(u)][std.indexOf(l)];assert.deepEqual([...matrix.flat()].sort((a,b)=>a-b),Array.from({length:64},(_,i)=>i+1));assert.deepEqual(bits.map((_,i)=>k(i,i)),[1,58,30,57,52,51,29,2]);assert.deepEqual(bits.slice(0,-1).map((_,i)=>k(i,i+1)),[43,38,37,18,62,3,7]);assert.deepEqual(bits.map((_,i)=>k(i,7-i)),[11,60,55,18,53,21,47,12]);
const cat=n=>{let c=1;for(let i=0;i<n;i++)c=c*2*(2*i+1)/(i+2);return Math.round(c)};
const memo=new Map();function fiber(w){if(w.length===1)return 1;if(memo.has(w))return memo.get(w);let v=/^0+$/.test(w)?cat(w.length-1)**2:0;for(let i=1;i<w.length;i++)v+=fiber(w.slice(0,i))*fiber(w.slice(i));memo.set(w,v);return v}
assert.deepEqual(bits.map(fiber),[2,2,2,2,3,3,2,8]);
for(const [n,total] of [[2,5],[3,24],[4,146],[6,7880],[8,597725]])assert.equal(Array.from({length:2**n},(_,i)=>fiber(i.toString(2).padStart(n,'0'))).reduce((a,b)=>a+b,0),total);
for(const h of [0,24,168]){assert.equal(h%24,0);assert.equal(h%168,h===24?24:0)}
for(const b of [0,.3,.6,.9]){const g=1/Math.sqrt(1-b*b);assert.ok(Math.abs(g*g-(1+b*b*g*g))<1e-10)}
const spec=read('./SPECIFICATION.md');assert.match(spec,/Lake 011/);assert.match(spec,/Wind 110/);
console.log(JSON.stringify({pages:pages.length,compiled_scripts:scripts,oriented_states:states,permutations:paths.length,monotonic:monotonic.length,polarity:polarity.length,strict:strict.length,adjacency_histogram:hist,one_defect_nearest_distance:near,hexagram_cells:64},null,2));
console.log('Static integration and mathematical assertions passed. Browser behavior and historical source accuracy require separate checks.');
