// Made by Beige Studio. Guard mapping, version and subset renumbering without changing geometry.
const assert=require('assert'),P=require('../assets/vendor/pdf-lib.min.js'),zlib=require('zlib');
assert(P.BZArabicCMap && P.BZArabicCMap.enabled, 'Arabic patch is missing');
const fake={glyphCache:{access:()=>[{id:441,codePoints:[0x644,0x623]}]},glyphId:()=>7,bzArabicMap:true};
let text;const context={flateStream:s=>(text=s),register:x=>x};
P.CustomFontEmbedder.prototype.embedUnicodeCmap.call(fake,context);
assert(text.includes('<0007> <06230644>'),'Ligature normalization or subset code mapping failed');
assert.throws(()=>P.CustomFontEmbedder.prototype.embedUnicodeCmap.call({bzArabicMap:true},context),/glyph cache changed/);
console.log('PASS: patch present, lam-alef map corrected, subset IDs respected, incompatible API throws');
