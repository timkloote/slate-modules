import { moduleDetailGroups } from './handoff-module-details.js';

/** Dependency-free OOXML export. The web guide and Word document share handoffData(). */
const xml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[character])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const text = value => `<w:r><w:t xml:space="preserve">${xml(value)}</w:t></w:r>`;
const paragraph = (value, style = 'Normal') => `<w:p><w:pPr><w:pStyle w:val="${style}"/></w:pPr>${text(value)}</w:p>`;
const heading = (value, level = 1) => paragraph(value, `Heading${level}`);
const pageBreak = () => '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
const cell = (values, width, header = false) => `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${header ? '<w:shd w:fill="E9EDF1"/>' : ''}<w:vAlign w:val="top"/></w:tcPr>${values.map(value => paragraph(value, header ? 'TableHeader' : 'TableText')).join('')}</w:tc>`;
const table = (headers, rows, widths) => `<w:tbl><w:tblPr><w:tblW w:w="9360" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:bottom w:val="single" w:sz="4" w:color="DCE1E6"/><w:insideH w:val="single" w:sz="4" w:color="DCE1E6"/></w:tblBorders><w:tblCellMar><w:top w:w="90" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(width => `<w:gridCol w:w="${width}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:tblHeader/></w:trPr>${headers.map((header, index) => cell([header], widths[index], true)).join('')}</w:tr>${rows.map(row => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${row.map((values, index) => cell(Array.isArray(values) ? values : [values], widths[index])).join('')}</w:tr>`).join('')}</w:tbl>${paragraph('')}`;

export function handoffWordParts(guide) {
  let body = paragraph('2027 release', 'Subtitle') + paragraph('Slate portal handoff guide', 'Title') + paragraph('Northeastern University', 'Subtitle') + paragraph('Graduate admissions portal') + paragraph(guide.intro) + paragraph(`${guide.status} | Content updated ${guide.updatedLabel}`, 'Caption');
  body += paragraph(`${guide.views.length} audited views | ${guide.modules.length} module records | ${guide.families.length} component families`);
  body += heading('Before release approval', 2) + paragraph('Capture and verify Slate filters, confirm live behavior, and assign the release owner and approver before signoff. This guide documents the project implementation; it is not Technolutions platform documentation.');
  body += heading('Using this document', 2) + paragraph('Use the Word Navigation Pane to jump between sections and Find to search module names, component classes, source paths, or stable part IDs. The component directory summarizes shared treatments. The view directory lists every audited module for precise feedback.');
  body += heading('Contents', 2) + ['Start here', 'Make a change', 'Understand previews', 'Component directory', 'View directory', 'Filters and visibility', 'Prepare the release'].map(title => paragraph(title, 'Contents')).join('');
  const narrative = section => heading(section.title) + paragraph(section.summary, 'Subtitle') + section.articles.map(article => heading(article.title, 2) + article.body.map(value => paragraph(value)).join('') + paragraph(`Source reference: ${article.source}`, 'Caption')).join('');
  for (const section of guide.sections.slice(0, 3)) body += pageBreak() + narrative(section);
  body += pageBreak() + heading('Component directory') + paragraph('Families are grouped by proposed wrapper class. Shared classes do not establish shared filters or behavior. Match the exact part ID in the view directory.');
  body += table(['Component class', 'Inventory usage'], guide.families.map(family => [[family.title, family.name], [family.purpose, `Review focus: ${family.review}`, `${family.modules.length} modules across ${new Set(family.modules.map(module => module.viewSlug)).size} views.\n${[...new Set(family.modules.map(module => module.view))].join('; ')}`]]), [3250, 6110]);
  body += pageBreak() + heading('View directory') + paragraph('Every module includes a plain-language description, source-based implementation role, audited identity, handoff notes and source details. Dependencies and Liquid logic are documented from repository source; live behavior and visibility still require Slate validation. Use the Word Navigation Pane to move between views and individual modules.');
  for (const view of guide.views) {
    body += heading(view.name, 2) + paragraph(`${view.modules.length} modules | Audit status: ${view.status}`, 'Caption');
    for (const module of view.modules) {
      const detail = module.handoff;
      body += heading(`${module.order} ${module.name}`, 3);
      body += paragraph(detail.role, 'ModuleRole') + paragraph(detail.description);
      body += paragraph(`Part ID: ${module.id}`, 'DetailText');
      body += paragraph(`Audit status: ${module.status} | Slate module type: ${module.type}`, 'DetailText');
      body += paragraph(`Proposed classes: ${module.classes || 'None proposed'}`, 'DetailText');
      body += paragraph(`Modern source: ${module.source || 'Not available'}`, 'DetailText');
      body += paragraph(`Original name: ${module.legacyName} | Original classes: ${module.originalClasses || 'None recorded'}`, 'DetailText');
      body += paragraph(`Source mapping: ${module.sourceView} | Source order ${module.sourceOrder} | Workbook row ${module.sourceRow}`, 'DetailText');
      body += paragraph(`Preview: ${module.needsCapture ? 'Live widget capture required' : module.hasFixture ? 'Captured rendered markup available' : 'Source markup available; live behavior requires Slate review'}`, 'DetailText');
      body += paragraph(`Visibility filters: ${guide.rules.some(rule => rule.partId === module.id || (!rule.partId && rule.viewSlug === module.viewSlug)) ? 'See filter register and verification status' : 'Not supplied'}`, 'DetailText');
      if (!detail.reviewCurrent) body += paragraph(`Source review needed: ${detail.reviewStatus}`);
      if (detail.notes.length) body += paragraph('Handoff notes', 'DetailLabel') + detail.notes.map(note => paragraph(note, 'DetailText')).join('');
      body += paragraph('Source details and dependencies', 'DetailLabel');
      for (const group of moduleDetailGroups(module)) body += paragraph(group.title, 'DetailLabel') + group.items.map(item => paragraph(item, 'DetailText')).join('');
      if (module.notes) body += paragraph(`Workbook note for reference only: ${module.notes}`, 'DetailText');
    }
  }
  for (const section of guide.sections.slice(3)) {
    body += pageBreak() + narrative(section);
    if (section.id === 'filters') {
      body += heading('Filter register', 2);
      body += guide.rules.length ? guide.rules.map(rule => heading(rule.name, 3) + paragraph(`${rule.viewSlug} | ${rule.partId || 'View rule'} | ${rule.status}`, 'Caption') + paragraph(rule.summary) + paragraph(rule.expression, 'Code') + rule.scenarios.map(item => paragraph(`${item.scenario} | Expected: ${item.expected}`)).join('') + paragraph(`Reviewer: ${rule.reviewer || 'Not recorded'} | Review date: ${rule.reviewedOn || 'Not recorded'}`) + (rule.evidence ? paragraph(rule.evidence) : '')).join('') : paragraph('No filter rules supplied yet. Visibility remains undocumented until the exact rules have been copied from Slate and reviewed.');
    }
  }
  body += paragraph(`Inventory source: ${guide.inventorySource}`, 'Caption');
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rIdFooter"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1440" w:bottom="1080" w:left="1440" w:header="360" w:footer="540"/></w:sectPr></w:body></w:document>`;
  const style = (id, name, props, run, outline) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr>${outline !== undefined ? `<w:keepNext/><w:outlineLvl w:val="${outline}"/>` : ''}${props}</w:pPr><w:rPr>${run}</w:rPr></w:style>`;
  const styles = `<?xml version="1.0" encoding="UTF-8"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="21"/><w:color w:val="202429"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="280" w:lineRule="auto"/><w:widowControl/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${style('Title', 'Title', '<w:spacing w:before="240" w:after="260"/>', '<w:sz w:val="64"/><w:color w:val="000000"/>')}${style('Subtitle', 'Subtitle', '<w:spacing w:after="200"/>', '<w:sz w:val="24"/><w:color w:val="55616D"/>')}${[1, 2, 3].map(level => style(`Heading${level}`, `heading ${level}`, `<w:spacing w:before="${level === 1 ? 120 : 220}" w:after="120"/>`, `<w:b/><w:sz w:val="${level === 1 ? 36 : level === 2 ? 26 : 23}"/><w:color w:val="${level === 1 ? '202429' : '970D2D'}"/>`, level - 1)).join('')}${style('Contents', 'Contents', '<w:spacing w:after="30"/>', '<w:sz w:val="21"/>')}${style('Caption', 'Caption', '<w:spacing w:after="150"/>', '<w:sz w:val="18"/><w:color w:val="55616D"/>')}${style('TableText', 'Table Text', '<w:spacing w:after="40" w:line="220" w:lineRule="auto"/>', '<w:sz w:val="18"/>')}${style('TableHeader', 'Table Header', '<w:spacing w:after="50"/>', '<w:b/><w:sz w:val="19"/>')}${style('ModuleRole', 'Module Role', '<w:keepNext/><w:spacing w:after="80"/>', '<w:b/><w:sz w:val="21"/><w:color w:val="970D2D"/>')}${style('DetailLabel', 'Detail Label', '<w:keepNext/><w:spacing w:before="120" w:after="50"/>', '<w:b/><w:sz w:val="19"/>')}${style('DetailText', 'Detail Text', '<w:spacing w:after="45" w:line="230" w:lineRule="auto"/>', '<w:sz w:val="18"/>')}${style('Code', 'Code', '<w:spacing w:after="150"/>', '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="19"/>')}</w:styles>`;
  return {
    '[Content_Types].xml': '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>',
    '_rels/.rels': '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>',
    'word/document.xml': document, 'word/styles.xml': styles,
    'word/_rels/document.xml.rels': '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/><Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>',
    'word/settings.xml': '<?xml version="1.0"?><w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:zoom w:percent="100"/><w:updateFields w:val="true"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>',
    'word/footer1.xml': '<?xml version="1.0"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t>2027 Slate portal handoff  |  </w:t></w:r><w:fldSimple w:instr=" PAGE " w:dirty="true"><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>',
    'docProps/core.xml': `<?xml version="1.0"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${xml(guide.title)}</dc:title><dc:subject>2027 graduate admissions portal handoff</dc:subject><dc:creator>Northeastern University</dc:creator><dc:description>${xml(guide.status)}</dc:description></cp:coreProperties>`,
  };
}

/** ZIP STORE packaging, with CRC checksums and UTF-8 filenames. No runtime dependencies. */
export function zipParts(parts) {
  const encoder = new TextEncoder();
  const records = []; const directory = []; let offset = 0;
  const pack = (size, values) => { const bytes = new Uint8Array(size); const view = new DataView(bytes.buffer); for (const [position, value, width] of values) width === 2 ? view.setUint16(position, value, true) : view.setUint32(position, value, true); return bytes; };
  const crc32 = bytes => { let crc = 0xffffffff; for (const byte of bytes) { crc ^= byte; for (let bit = 0; bit < 8; bit++) crc = crc >>> 1 ^ (crc & 1 ? 0xedb88320 : 0); } return (crc ^ 0xffffffff) >>> 0; };
  for (const [name, content] of Object.entries(parts)) {
    const filename = encoder.encode(name); const bytes = encoder.encode(content); const crc = crc32(bytes);
    const local = pack(30, [[0, 0x04034b50], [4, 20, 2], [6, 0x800, 2], [12, 0x21, 2], [14, crc], [18, bytes.length], [22, bytes.length], [26, filename.length, 2]]);
    records.push(local, filename, bytes);
    const central = pack(46, [[0, 0x02014b50], [4, 20, 2], [6, 20, 2], [8, 0x800, 2], [14, 0x21, 2], [16, crc], [20, bytes.length], [24, bytes.length], [28, filename.length, 2], [42, offset]]);
    directory.push(central, filename); offset += local.length + filename.length + bytes.length;
  }
  const directorySize = directory.reduce((total, bytes) => total + bytes.length, 0);
  const count = Object.keys(parts).length;
  const end = pack(22, [[0, 0x06054b50], [8, count, 2], [10, count, 2], [12, directorySize], [16, offset]]);
  const result = new Uint8Array(offset + directorySize + end.length); let position = 0;
  for (const bytes of [...records, ...directory, end]) { result.set(bytes, position); position += bytes.length; }
  return result;
}
export const handoffWord = guide => zipParts(handoffWordParts(guide));
