const resume = document.querySelector("#resume");
const wordButton = document.querySelector("#export-word");
const pdfButton = document.querySelector("#export-pdf");

const xmlHeader = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const wNamespace = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const relNamespace = "http://schemas.openxmlformats.org/package/2006/relationships";
const officeRel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const docxType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const clean = value => String(value ?? "").replace(/\s+/g, " ").trim();
const escapeXml = value => String(value ?? "").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
  .replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]);
const textOf = node => clean(node?.textContent);
const run = (value, extra = "") => '<w:r>' + (extra ? '<w:rPr>' + extra + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + escapeXml(value) + '</w:t></w:r>';
function paragraph(value, style = "Normal", bullet = false, raw = false, keepNext = false) {
  return '<w:p><w:pPr><w:pStyle w:val="' + style + '"/>' +
    (keepNext ? '<w:keepNext/>' : '') +
    (bullet ? '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' : '') +
    '</w:pPr>' + (raw ? value : run(value)) + '</w:p>';
}

function cvDocxParts(source) {
  const links = [];
  const contactRuns = [];
  for (const item of source.querySelectorAll("address > *")) {
    if (item.tagName === "A") {
      const href = item.getAttribute("href") || "";
      const label = href.startsWith("mailto:") ? href.slice(7) : href;
      if (/^(https?:\/\/|mailto:)/i.test(href)) {
        const id = "rId" + (links.length + 3);
        links.push('<Relationship Id="' + id + '" Type="' + officeRel + '/hyperlink" Target="' + escapeXml(href) + '" TargetMode="External"/>');
        contactRuns.push('<w:hyperlink r:id="' + id + '">' + run(label, '<w:color w:val="285070"/><w:u w:val="single"/>') + '</w:hyperlink>');
      } else {
        contactRuns.push(run(textOf(item)));
      }
    } else {
      contactRuns.push(run(textOf(item)));
    }
  }
  const paragraphs = [
    paragraph(textOf(source.querySelector("h1")), "Title"),
    paragraph(textOf(source.querySelector(".title")), "Subtitle"),
    paragraph(contactRuns.join(run("  |  ")), "Contact", false, true)
  ];
  for (const section of source.querySelectorAll("section")) {
    for (const child of section.children) {
      if (child.tagName === "H2") paragraphs.push(paragraph(textOf(child), "Heading1"));
      else if (child.tagName === "P") paragraphs.push(paragraph(textOf(child)));
      else if (child.tagName === "UL") {
        for (const item of child.children) paragraphs.push(paragraph(textOf(item), "Bullet", true));
      } else if (child.matches(".job, .education")) {
        const title = textOf(child.querySelector("h3"));
        const company = textOf(child.querySelector(".company"));
        const date = textOf(child.querySelector("time"));
        const detail = textOf(child.querySelector(".detail"));
        const items = [...child.querySelectorAll("li")];
        paragraphs.push(paragraph(title, "Heading2"));
        paragraphs.push(paragraph([company, date].filter(Boolean).join("  |  "), "Company", false, false, !!(detail || items.length)));
        if (detail) paragraphs.push(paragraph(detail));
        for (const item of items) paragraphs.push(paragraph(textOf(item), "Bullet", true));
      }
    }
  }

  const style = (id, name, size, spacing, options = "") =>
    '<w:style w:type="paragraph" w:styleId="' + id + '"' + (id === "Normal" ? ' w:default="1"' : '') + '><w:name w:val="' + name + '"/>' +
    (id === "Normal" ? '' : '<w:basedOn w:val="Normal"/><w:next w:val="Normal"/>') +
    '<w:qFormat/><w:pPr>' + spacing + '</w:pPr><w:rPr>' + options + '<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/></w:rPr></w:style>';
  const styles = xmlHeader + '<w:styles xmlns:w="' + wNamespace + '">' +
    '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:color w:val="202A32"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:widowControl/><w:spacing w:after="55" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
    style("Normal", "Normal", 20, '<w:spacing w:after="55" w:line="240" w:lineRule="auto"/>') +
    style("Title", "Title", 52, '<w:keepNext/><w:spacing w:after="25"/>', '<w:b/>') +
    style("Subtitle", "Subtitle", 26, '<w:keepNext/><w:spacing w:after="60"/>', '<w:color w:val="46545D"/>') +
    style("Contact", "Contact", 19, '<w:keepNext/><w:spacing w:after="100"/>') +
    style("Heading1", "heading 1", 25, '<w:keepNext/><w:spacing w:before="185" w:after="70"/><w:outlineLvl w:val="0"/>', '<w:b/>') +
    style("Heading2", "heading 2", 22, '<w:keepNext/><w:spacing w:before="110" w:after="20"/><w:outlineLvl w:val="1"/>', '<w:b/>') +
    style("Company", "Company", 19, '<w:spacing w:after="55"/>', '<w:color w:val="46545D"/>') +
    style("Bullet", "List Bullet", 20, '<w:spacing w:after="30" w:line="240" w:lineRule="auto"/>') +
    '</w:styles>';
  const numbering = xmlHeader + '<w:numbering xmlns:w="' + wNamespace + '"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:tabs><w:tab w:val="num" w:pos="320"/></w:tabs><w:ind w:left="320" w:hanging="230"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/></w:rPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>';
  return {
    "[Content_Types].xml": xmlHeader + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="' + 'application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>',
    "_rels/.rels": xmlHeader + '<Relationships xmlns="' + relNamespace + '"><Relationship Id="rId1" Type="' + officeRel + '/officeDocument" Target="word/document.xml"/></Relationships>',
    "word/document.xml": xmlHeader + '<w:document xmlns:w="' + wNamespace + '" xmlns:r="' + officeRel + '"><w:body>' + paragraphs.join("") + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:right="850" w:bottom="720" w:left="850" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>',
    "word/styles.xml": styles,
    "word/numbering.xml": numbering,
    "word/_rels/document.xml.rels": xmlHeader + '<Relationships xmlns="' + relNamespace + '"><Relationship Id="rId1" Type="' + officeRel + '/styles" Target="styles.xml"/><Relationship Id="rId2" Type="' + officeRel + '/numbering" Target="numbering.xml"/>' + links.join("") + '</Relationships>'
  };
}

// A small standards-based ZIP writer (stored entries, UTF-8, CRC-32).
const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  return value >>> 0;
});
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}
function makeZip(parts) {
  const encoder = new TextEncoder();
  const local = [], central = [];
  let offset = 0, centralSize = 0;
  for (const [filename, value] of Object.entries(parts)) {
    const name = encoder.encode(filename), data = encoder.encode(value), crc = crc32(data);
    const header = new Uint8Array(30), h = new DataView(header.buffer);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true);
    h.setUint16(12, 0x21, true); h.setUint32(14, crc, true);
    h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
    const entry = new Uint8Array(46), e = new DataView(entry.buffer);
    e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x800, true);
    e.setUint16(14, 0x21, true); e.setUint32(16, crc, true); e.setUint32(20, data.length, true); e.setUint32(24, data.length, true);
    e.setUint16(28, name.length, true); e.setUint32(42, offset, true);
    local.push(header, name, data); central.push(entry, name);
    offset += header.length + name.length + data.length; centralSize += entry.length + name.length;
  }
  const end = new Uint8Array(22), v = new DataView(end.buffer), count = Object.keys(parts).length;
  v.setUint32(0, 0x06054b50, true); v.setUint16(8, count, true); v.setUint16(10, count, true);
  v.setUint32(12, centralSize, true); v.setUint32(16, offset, true);
  return new Blob([...local, ...central, end], { type: docxType });
}

pdfButton.addEventListener("click", () => window.print());
wordButton.addEventListener("click", () => {
  const existingStatus = document.querySelector("#export-status");
  if (existingStatus) existingStatus.textContent = "";
  try {
    const blob = makeZip(cvDocxParts(resume));
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Tutku-Ayavefe-CV.docx";
    document.body.append(link);
    link.click();
    link.remove();
    if (existingStatus) existingStatus.textContent = "Word document prepared.";
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  } catch (error) {
    console.error("Could not export DOCX", error);
    let status = document.querySelector("#export-status");
    if (!status) {
      status = document.createElement("p");
      status.id = "export-status";
      status.setAttribute("role", "alert");
      document.querySelector(".actions").after(status);
    }
    status.textContent = "Word export failed. Please try again or use Export PDF.";
  }
});
