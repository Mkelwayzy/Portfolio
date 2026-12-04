// Made by Beige Studio. Duplicate suffixes must not collide with existing names.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('src/js/file-namer.js','utf8');
const fn=src.slice(src.indexOf('  function names() {'),src.indexOf('  var list, outBox, msg;'));
for(const assets of [['logo','logo-2','logo'],['logo','logo','logo-2'],['Logo','logo','logo-2'],Array(30).fill('logo')]){
 const ctx={S:{client:'',project:'',pat:2,sep:0,ver:1,date:false,rows:assets.map(asset=>({asset,variant:'',ext:'png'}))},T:{},part:s=>s||'',pad:n=>String(n),dstr:()=> '20261204'};
 vm.createContext(ctx);vm.runInContext(fn+';result=names()',ctx);
 const names=ctx.result.map(x=>x.name.toLowerCase());assert.equal(new Set(names).size,names.length);
}
console.log('PASS: suffix collisions, case-insensitive collisions, and 30 repeated names');
