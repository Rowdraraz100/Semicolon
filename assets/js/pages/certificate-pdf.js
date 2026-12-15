// Build one A4 landscape page at a fixed resolution, independent of the viewport.
// Canvas keeps the existing script fonts, emoji and Unicode names in the download.
const PDF_LIB = "https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js";
const PAPER = { width: 990, height: 700, scale: 3 };
const INK = "#1f2433", GOLD = "#b8862b", MUTED = "#5d6170";

function loadPdfLibrary() {
  if (window.jspdf?.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = PDF_LIB;
    script.crossOrigin = "anonymous";
    script.onload = () => {
      script.remove();
      if (window.jspdf?.jsPDF) resolve(window.jspdf.jsPDF);
      else reject(new Error("PDF library unavailable"));
    };
    script.onerror = () => { script.remove(); reject(new Error("PDF library unavailable")); };
    document.head.append(script);
  });
}

async function makeImage(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

function drawCertificate(paper, logo, seal) {
  const { width, height, scale } = PAPER;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.textBaseline = "middle";

  function label(value, x, y, font, color = INK, align = "center", max = 780) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y, max);
  }

  function rule(x, y, length, color = GOLD) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, length, 1);
  }

  const value = selector => paper.querySelector(selector).textContent.trim();
  const middle = width / 2;
  ctx.fillStyle = "#fffdf6";
  ctx.fillRect(0, 0, width, height);
  const wash = ctx.createRadialGradient(middle, 320, 0, middle, 320, 500);
  wash.addColorStop(0, "#fff");
  wash.addColorStop(1, "#fffdf6");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#b8862b0c";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = 0; x < width + height; x += 12) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x - height, height);
  }
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.strokeRect(20, 20, width - 40, height - 40);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(31, 31, width - 62, height - 62);
  ctx.lineWidth = .6;
  ctx.strokeRect(35, 35, width - 70, height - 70);
  ctx.lineWidth = 3;
  for (const [x, y, dx, dy] of [[43, 43, 1, 1], [width - 43, 43, -1, 1], [43, height - 43, 1, -1], [width - 43, height - 43, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * 47);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * 47, y);
    ctx.stroke();
  }

  label(";", middle, 348, '800 380px "Baloo 2", sans-serif', "#b8862b10");
  ctx.drawImage(logo, 73, 60, 29, 29);
  label("Semicolon", 110, 75, '800 24px "Baloo 2", sans-serif', INK, "left");
  label("CERTIFICATE NO. " + value("#certId"), 918, 75, "700 13px Nunito, sans-serif", MUTED, "right");

  label("C E R T I F I C A T E", middle, 150, '700 51px "Playfair Display", Georgia, serif');
  label("of Completion", middle, 204, 'italic 28px "Playfair Display", Georgia, serif', GOLD);
  rule(middle - 221, 204, 116);
  rule(middle + 105, 204, 116);
  label("THIS CERTIFICATE IS PROUDLY PRESENTED TO", middle, 260, "700 15px Nunito, sans-serif", MUTED);
  const name = value("#certName");
  label(name, middle, 328, '76px "Pinyon Script", "Great Vibes", Georgia, serif');
  rule(middle - 260, 375, 520);
  label("FOR SUCCESSFULLY COMPLETING THE COURSE", middle, 408, "700 14px Nunito, sans-serif", MUTED);
  label(value(".cert-course"), middle, 452, '800 33px "Baloo 2", Nunito, sans-serif');
  label(value("#certLessons"), middle, 482, "600 15px Nunito, sans-serif", MUTED);

  ctx.drawImage(seal, middle - 63, 514, 126, 145);
  label(value("#certTime"), 245, 610, "700 18px Nunito, sans-serif");
  label("Semicolon", 745, 606, '36px "Great Vibes", Georgia, serif', "#1f3b77");
  rule(132, 626, 226, INK);
  rule(632, 626, 226, INK);
  label("DATE OF COMPLETION", 245, 642, "700 12px Nunito, sans-serif", MUTED);
  label("SEMICOLON LEARNING TEAM", 745, 642, "700 12px Nunito, sans-serif", MUTED);
  return canvas;
}

export async function prepareCertificatePdf(paper) {
  const sealNode = paper.querySelector(".cert-seal").cloneNode(true);
  sealNode.setAttribute("width", "200");
  sealNode.setAttribute("height", "230");
  const sealImage = new XMLSerializer().serializeToString(sealNode);
  const [JsPDF, logo, seal] = await Promise.all([
    loadPdfLibrary(),
    makeImage(paper.querySelector(".cert-logo img").src),
    makeImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(sealImage)),
    document.fonts?.ready
  ]);

  return () => {
    const canvas = drawCertificate(paper, logo, seal);
    const pdf = new JsPDF({ orientation: "landscape", unit: "mm", format: [297, 210] });
    pdf.addImage(canvas.toDataURL("image/jpeg", .94), "JPEG", 0, 0, 297, 210);
    const url = URL.createObjectURL(pdf.output("blob"));
    const download = document.createElement("a");
    download.href = url;
    download.download = "Semicolon-Certificate-" + paper.querySelector("#certId").textContent + ".pdf";
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
}
