/* Made by Beige Studio. Arabic extraction patch for pdf-lib 1.17.1.
 * Rendering stays unchanged. Arabic glyphs are emitted in visual order, but fontkit's
 * ligature codePoints are logical within a glyph. Readers reverse those characters a
 * second time. Normalize presentation forms and reverse only Arabic multi-letter maps.
 * Always use embedder.glyphId: subset embedders renumber glyph IDs. Never assume raw IDs.
 * Opt in per font. Compatibility guards throw rather than silently writing a bad map.
 */
(function (P) {
  'use strict';
  if (!P || !P.CustomFontEmbedder || !P.CustomFontSubsetEmbedder) throw new Error('Arabic CMap: unsupported pdf-lib');
  var proto = P.CustomFontEmbedder.prototype;
  if (typeof proto.embedUnicodeCmap !== 'function' || typeof proto.glyphId !== 'function') throw new Error('Arabic CMap: embedder API changed');
  var original = proto.embedUnicodeCmap;
  proto.embedUnicodeCmap = function (context) {
    if (!this.bzArabicMap) return original.call(this, context);
    if (!this.glyphCache || typeof this.glyphCache.access !== 'function') throw new Error('Arabic CMap: glyph cache changed');
    var self = this, rows = this.glyphCache.access().map(function (glyph) {
      var id = self.glyphId(glyph), points = glyph.codePoints;
      if (!Number.isInteger(id) || id < 0 || id > 65535 || !Array.isArray(points)) throw new Error('Arabic CMap: invalid glyph mapping');
      var text = String.fromCodePoint.apply(String, points).normalize('NFKC');
      if (Array.from(text).length > 1 && /[\u0600-\u06ff]/.test(text)) text = Array.from(text).reverse().join('');
      return '<' + ('0000' + id.toString(16)).slice(-4) + '> <' + P.PDFHexString.fromText(text).asString().slice(4) + '>';
    });
    var out = ['/CIDInit /ProcSet findresource begin','12 dict begin','begincmap','/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def','/CMapName /Adobe-Identity-UCS def','/CMapType 2 def','1 begincodespacerange','<0000> <FFFF>','endcodespacerange'];
    for (var i = 0; i < rows.length; i += 100) { var chunk = rows.slice(i, i + 100); out.push(chunk.length + ' beginbfchar'); Array.prototype.push.apply(out, chunk); out.push('endbfchar'); }
    out.push('endcmap','CMapName currentdict /CMap defineresource pop','end','end');
    return context.register(context.flateStream(out.join('\n')));
  };
  P.BZArabicCMap = { enabled: true, enable: function (font) {
    if (!this.enabled) return font;
    if (!font || !font.embedder || typeof font.embedder.embedUnicodeCmap !== 'function') throw new Error('Arabic CMap: font embedder changed');
    font.embedder.bzArabicMap = true;
    return font;
  }};
})(typeof PDFLib !== 'undefined' ? PDFLib : module.exports);
