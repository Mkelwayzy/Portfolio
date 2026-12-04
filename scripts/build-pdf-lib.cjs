// Made by Beige Studio. Pin the vendor and fail loudly on an unreviewed upgrade.
const fs=require('fs'),crypto=require('crypto');
const src=fs.readFileSync('node_modules/pdf-lib/dist/pdf-lib.min.js');
if(crypto.createHash('sha256').update(src).digest('hex')!=='0f9a5cad07941f0826586c94e089d89b918c46e5c17cf2d5a3c6f666e3bc694f') throw new Error('pdf-lib changed: revalidate Arabic CMap patch before building');
fs.writeFileSync('assets/vendor/pdf-lib.min.js',Buffer.concat([src,Buffer.from('\n;\n'),fs.readFileSync('scripts/pdf-arabic-cmap.js')]));
