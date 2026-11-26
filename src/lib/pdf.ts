import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { formatDisplayVisitDate } from "@/lib/constants";

export async function generateVisitorTicketPdf(params: {
  ticketNumber: string;
  fullName: string;
  collegeName: string;
  courseDepartment: string;
  semesterYear: string;
  visitDate: string;
  location: string;
  qrPayloadString: string;
}): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 portrait

  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const serifRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const sansRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const navyDeep = rgb(0.06, 0.13, 0.24);
  const navyCard = rgb(0.08, 0.17, 0.30);
  const gold = rgb(0.84, 0.68, 0.38);
  const parchment = rgb(0.96, 0.92, 0.84);
  const mutedMist = rgb(0.75, 0.80, 0.85);
  const burgundy = rgb(0.45, 0.06, 0.13);

  // Full background
  page.drawRectangle({
    x: 0,
    y: 0,
    width: 595.28,
    height: 841.89,
    color: navyDeep,
  });

  // Outer gold frame
  page.drawRectangle({
    x: 24,
    y: 24,
    width: 547.28,
    height: 793.89,
    borderColor: gold,
    borderWidth: 2,
    color: navyCard,
  });

  // Inner subtle frame
  page.drawRectangle({
    x: 34,
    y: 34,
    width: 527.28,
    height: 773.89,
    borderColor: rgb(0.55, 0.45, 0.26),
    borderWidth: 0.8,
  });

  // Top Header Banner
  page.drawRectangle({
    x: 34,
    y: 700,
    width: 527.28,
    height: 107.89,
    color: burgundy,
  });

  page.drawText("HOSTED & ORGANIZED BY LJCCA & AiRA LAB", {
    x: 60,
    y: 776,
    size: 10,
    font: sansBold,
    color: gold,
  });

  page.drawText("TECH WIZARD 2027", {
    x: 60,
    y: 740,
    size: 30,
    font: serifBold,
    color: parchment,
  });

  page.drawText("OFFICIAL TECH GALLERY VISITOR INVITATION", {
    x: 60,
    y: 717,
    size: 10.5,
    font: sansBold,
    color: gold,
  });

  // Gold divider
  page.drawLine({
    start: { x: 34, y: 700 },
    end: { x: 561.28, y: 700 },
    thickness: 2,
    color: gold,
  });

  // Parchment ticket panel
  page.drawRectangle({
    x: 56,
    y: 380,
    width: 483.28,
    height: 290,
    color: parchment,
    borderColor: gold,
    borderWidth: 1.5,
  });

  const darkInk = rgb(0.10, 0.10, 0.12);
  const labelInk = rgb(0.45, 0.12, 0.16);

  page.drawText("VISITOR PASS HOLDER", {
    x: 78,
    y: 642,
    size: 9,
    font: sansBold,
    color: labelInk,
  });
  page.drawText(params.fullName.slice(0, 42), {
    x: 78,
    y: 618,
    size: 20,
    font: serifBold,
    color: darkInk,
  });

  page.drawText("INSTITUTION / COLLEGE", {
    x: 78,
    y: 586,
    size: 9,
    font: sansBold,
    color: labelInk,
  });
  page.drawText(params.collegeName.slice(0, 56), {
    x: 78,
    y: 568,
    size: 13,
    font: serifRegular,
    color: darkInk,
  });

  page.drawText("PROGRAM & ACADEMIC YEAR", {
    x: 78,
    y: 536,
    size: 9,
    font: sansBold,
    color: labelInk,
  });
  page.drawText(
    `${params.courseDepartment} • ${params.semesterYear}`.slice(0, 58),
    {
      x: 78,
      y: 518,
      size: 12,
      font: sansRegular,
      color: darkInk,
    }
  );

  // Two-column info row
  page.drawText("TICKET ID", {
    x: 78,
    y: 478,
    size: 9,
    font: sansBold,
    color: labelInk,
  });
  page.drawText(params.ticketNumber, {
    x: 78,
    y: 458,
    size: 14,
    font: sansBold,
    color: darkInk,
  });

  page.drawText("AUTHORIZED VISIT DATE", {
    x: 300,
    y: 478,
    size: 9,
    font: sansBold,
    color: labelInk,
  });
  page.drawText(formatDisplayVisitDate(params.visitDate), {
    x: 300,
    y: 458,
    size: 14,
    font: sansBold,
    color: darkInk,
  });

  page.drawText("VENUE & HOST INSTITUTION", {
    x: 78,
    y: 422,
    size: 9,
    font: sansBold,
    color: labelInk,
  });
  page.drawText(params.location.slice(0, 68), {
    x: 78,
    y: 404,
    size: 11,
    font: sansRegular,
    color: darkInk,
  });

  // QR Code Box
  const qrPngBuffer = await QRCode.toBuffer(params.qrPayloadString, {
    type: "png",
    width: 360,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#102B4C",
      light: "#F4EBD5",
    },
  });
  const qrImage = await pdfDoc.embedPng(qrPngBuffer);

  page.drawRectangle({
    x: 205,
    y: 145,
    width: 185,
    height: 185,
    color: parchment,
    borderColor: gold,
    borderWidth: 2,
  });

  page.drawImage(qrImage, {
    x: 215,
    y: 155,
    width: 165,
    height: 165,
  });

  page.drawText("PRESENT THIS ENCRYPTED QR AT TECH GALLERY CHECK-IN", {
    x: 132,
    y: 120,
    size: 9.5,
    font: sansBold,
    color: gold,
  });

  page.drawText(
    "Valid exclusively on the authorized date shown above. Single-entry verified pass.",
    {
      x: 118,
      y: 96,
      size: 9,
      font: sansRegular,
      color: mutedMist,
    }
  );

  page.drawText(
    "Tech Wizard 2027 • Hosted & Organized by LJCCA and AiRA Lab • Ahmedabad",
    {
      x: 112,
      y: 56,
      size: 9,
      font: serifRegular,
      color: gold,
    }
  );

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}
