const resume = document.querySelector("#resume");

document.querySelector("#export-pdf").addEventListener("click", () => {
  window.print();
});

document.querySelector("#export-word").addEventListener("click", () => {
  const style = `
    body { font-family: Arial, sans-serif; color: #202a32; }
    .resume { max-width: 760px; margin: auto; }
    h1 { font-size: 30pt; margin-bottom: 4pt; }
    .title { color: #5b6870; }
    .header { display: block; border-bottom: 1px solid #cfd6da; padding-bottom: 14pt; }
    address { display: block; margin-top: 10pt; font-style: normal; line-height: 1.5; text-align: left; }
    section { margin-top: 18pt; }
    h2 { font-size: 11pt; text-transform: uppercase; border-bottom: 1px solid #d8dfe2; padding-bottom: 5pt; }
    h3 { font-size: 10.5pt; margin-bottom: 0; }
    p, li { font-size: 9.5pt; line-height: 1.45; }
    .company, time { color: #52616a; }
    .job-heading, .education { display: table; width: 100%; }
    .job-heading > div, .education > div { display: table-cell; vertical-align: top; }
    .job-heading > time, .education > time { display: table-cell; width: 90pt; text-align: right; vertical-align: top; }
    li { margin-bottom: 3pt; }
    footer { margin-top: 20pt; border-top: 1px solid #d8dfe2; padding-top: 7pt; color: #7b858a; }
  `;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${style}</style></head><body>${resume.outerHTML}</body></html>`;
  const blob = new Blob(["\ufeff", html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Tutku-Ayavefe-CV.doc";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});
