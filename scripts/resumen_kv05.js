const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  VerticalAlign, LevelFormat, Header, Footer, TabStopType,
  TabStopPosition, PageBreak
} = require('docx');
const fs = require('fs');

const VERDE = '1A7A4A';
const VERDE_CL = 'E8F5EE';
const NARANJA = 'E8720C';
const NARANJA_CL = 'FEF3EC';
const AZUL = '1D4ED8';
const AZUL_CL = 'EFF6FF';
const ROJO = 'DC2626';
const ROJO_CL = 'FEF2F2';
const GRIS_OSC = '2D2D2D';
const GRIS_MED = '6B7280';
const GRIS_CL = 'F3F4F6';
const BLANCO = 'FFFFFF';
const AMARILLO_CL = 'FFFBEB';
const AMARILLO = 'D97706';

const border = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const borders = { top: border, bottom: border, left: border, right: border };
const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

function cell(text, opts = {}) {
  const { bold = false, color = GRIS_OSC, bg = BLANCO, size = 18, align = AlignmentType.LEFT, width = 2000, italic = false } = opts;
  return new TableCell({
    borders,
    width: { size: width, type: WidthType.DXA },
    shading: { fill: bg, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: align,
      children: [new TextRun({ text: String(text), bold, color, size, font: 'Arial', italics: italic })]
    })]
  });
}

function hdrCell(text, opts = {}) {
  return cell(text, { bold: true, color: BLANCO, bg: GRIS_OSC, size: 16, align: AlignmentType.CENTER, ...opts });
}

function titulo(text, level = HeadingLevel.HEADING_1, color = VERDE) {
  return new Paragraph({
    heading: level,
    children: [new TextRun({ text, bold: true, color, font: 'Arial', size: level === HeadingLevel.HEADING_1 ? 36 : 28 })]
  });
}

function subtitulo(text, color = GRIS_MED) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({ text, color, font: 'Arial', size: 20, italics: true })]
  });
}

function p(text, opts = {}) {
  const { bold = false, color = GRIS_OSC, size = 20, after = 100 } = opts;
  return new Paragraph({
    spacing: { after },
    children: [new TextRun({ text, bold, color, font: 'Arial', size })]
  });
}

function seccion(text) {
  return new Paragraph({
    spacing: { before: 240, after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: VERDE, space: 1 } },
    children: [new TextRun({ text, bold: true, color: VERDE, font: 'Arial', size: 24 })]
  });
}

function bullet(text, color = GRIS_OSC) {
  return new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { after: 80 },
    children: [new TextRun({ text, color, font: 'Arial', size: 19 })]
  });
}

function espacio(n = 120) {
  return new Paragraph({ spacing: { after: n }, children: [new TextRun('')] });
}

function kpiTable(kpis) {
  // kpis = [{label, value, sub, bg, color}]
  const cols = kpis.length;
  const colW = Math.floor(9360 / cols);
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: Array(cols).fill(colW),
    rows: [
      new TableRow({
        children: kpis.map(k => new TableCell({
          borders,
          width: { size: colW, type: WidthType.DXA },
          shading: { fill: k.bg || GRIS_CL, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 120, right: 120 },
          verticalAlign: VerticalAlign.CENTER,
          children: [
            new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: k.label, color: GRIS_MED, font: 'Arial', size: 15 })] }),
            new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: k.value, bold: true, color: k.color || GRIS_OSC, font: 'Arial', size: 32 })] }),
            new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: k.sub || '', color: GRIS_MED, font: 'Arial', size: 15, italics: true })] }),
          ]
        }))
      })
    ]
  });
}

const doc = new Document({
  numbering: {
    config: [
      {
        reference: 'bullets',
        levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 540, hanging: 360 } } } }]
      }
    ]
  },
  styles: {
    default: { document: { run: { font: 'Arial', size: 20 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 36, bold: true, font: 'Arial', color: VERDE },
        paragraph: { spacing: { before: 240, after: 160 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 26, bold: true, font: 'Arial', color: GRIS_OSC },
        paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 1 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 }
      }
    },
    headers: {
      default: new Header({
        children: [
          new Paragraph({
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: VERDE, space: 1 } },
            spacing: { after: 80 },
            tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
            children: [
              new TextRun({ text: 'Klean-Vet · Sistema de Inteligencia de Ventas', bold: true, color: VERDE, font: 'Arial', size: 18 }),
              new TextRun({ text: '\t', font: 'Arial' }),
              new TextRun({ text: 'Resumen Ejecutivo KV-05', color: GRIS_MED, font: 'Arial', size: 18 }),
            ]
          })
        ]
      })
    },
    footers: {
      default: new Footer({
        children: [
          new Paragraph({
            border: { top: { style: BorderStyle.SINGLE, size: 4, color: GRIS_CL, space: 1 } },
            spacing: { before: 80 },
            tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
            children: [
              new TextRun({ text: 'Confidencial · Klean-Vet · Marzo 2026', color: GRIS_MED, font: 'Arial', size: 16 }),
              new TextRun({ text: '\tMarzo 2026', color: GRIS_MED, font: 'Arial', size: 16 }),
            ]
          })
        ]
      })
    },
    children: [

      // ─── PORTADA ───
      espacio(400),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [new TextRun({ text: '🏥 KLEAN-VET', bold: true, color: VERDE, font: 'Arial', size: 52 })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [new TextRun({ text: 'Sistema de Inteligencia de Ventas', color: GRIS_MED, font: 'Arial', size: 28 })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 320 },
        children: [new TextRun({ text: 'Resumen Ejecutivo · Módulo KV-05 · META Ads Intelligence', bold: true, color: GRIS_OSC, font: 'Arial', size: 24 })]
      }),

      // Línea divisora verde
      new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: VERDE, space: 1 } },
        spacing: { after: 320 },
        children: [new TextRun('')]
      }),

      // KPIs portada
      kpiTable([
        { label: 'PERÍODO ANALIZADO', value: '3–13 Mar 2026', sub: '10 días calendario', bg: VERDE_CL, color: VERDE },
        { label: 'TOTAL LEADS', value: '1,460', sub: 'todos los orígenes', bg: GRIS_CL, color: GRIS_OSC },
        { label: 'VENTAS ATRIBUIDAS', value: '54', sub: 'tags confirmados', bg: VERDE_CL, color: VERDE },
        { label: 'CONVERSIÓN GLOBAL', value: '3.7%', sub: 'vs 1.89% sem anterior', bg: VERDE_CL, color: VERDE },
      ]),
      espacio(160),
      kpiTable([
        { label: 'GASTO META TOTAL', value: '$11.65M', sub: 'agencia + propio COP', bg: NARANJA_CL, color: NARANJA },
        { label: 'CPL META', value: '$6,365', sub: 'costo por lead WhatsApp', bg: GRIS_CL, color: GRIS_OSC },
        { label: 'LEADS FRÍOS', value: '435', sub: '29.8% — nunca respondieron', bg: ROJO_CL, color: ROJO },
        { label: 'MEJOR CANAL', value: 'Sin Atribuir', sub: '9.9% conv · 0 gasto pauta', bg: VERDE_CL, color: VERDE },
      ]),
      espacio(320),

      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Módulo KV-05 completado · 13 de marzo de 2026', color: GRIS_MED, font: 'Arial', size: 18, italics: true })]
      }),
      espacio(80),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Fuentes: META Ads API · Supabase · Callbell · Charlie (VPS OpenClaw)', color: GRIS_MED, font: 'Arial', size: 16, italics: true })]
      }),

      // ─── PAGE BREAK ───
      new Paragraph({ children: [new PageBreak()] }),

      // ─── SECCIÓN 1: CONTEXTO ───
      seccion('1. Contexto y Objetivo del Módulo'),
      espacio(80),
      p('KV-05 es el quinto módulo del Sistema de Inteligencia de Ventas de Klean-Vet. Su objetivo es proveer visibilidad completa sobre el rendimiento de las campañas META Ads: cuánto se gasta, cuántos leads llegan, cuántos compran, y cuántos nunca interactúan.', { after: 120 }),

      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2200, 7160],
        rows: [
          new TableRow({ children: [hdrCell('MÓDULO', { width: 2200 }), hdrCell('DESCRIPCIÓN', { width: 7160, align: AlignmentType.LEFT })] }),
          new TableRow({ children: [cell('KV-00', { bg: GRIS_CL, bold: true, width: 2200 }), cell('Infraestructura base · Supabase + Callbell + N8N', { width: 7160 })] }),
          new TableRow({ children: [cell('KV-01', { bg: GRIS_CL, bold: true, width: 2200 }), cell('Pipeline de datos · Webhook Callbell → Supabase', { width: 7160 })] }),
          new TableRow({ children: [cell('KV-02', { bg: GRIS_CL, bold: true, width: 2200 }), cell('Dashboard Looker Studio · vistas en tiempo real', { width: 7160 })] }),
          new TableRow({ children: [cell('KV-03', { bg: GRIS_CL, bold: true, width: 2200 }), cell('Charlie · Agente IA en VPS · Deepseek + Telegram', { width: 7160 })] }),
          new TableRow({ children: [cell('KV-04', { bg: GRIS_CL, bold: true, width: 2200 }), cell('Sales Intelligence · Scorecard, Clientes Esperando, Leads Abandonados', { width: 7160 })] }),
          new TableRow({ children: [cell('KV-05 ✅', { bg: VERDE_CL, bold: true, color: VERDE, width: 2200 }), cell('META Ads Intelligence · Análisis de campañas, leads fríos, reportes PDF', { bg: VERDE_CL, width: 7160 })] }),
          new TableRow({ children: [cell('KV-06 ⏳', { bg: AMARILLO_CL, bold: true, color: AMARILLO, width: 2200 }), cell('Automatización N8N → Notion · Alertas automáticas por hora', { bg: AMARILLO_CL, width: 7160 })] }),
        ]
      }),

      espacio(200),

      // ─── SECCIÓN 2: RESULTADOS POR ORIGEN ───
      seccion('2. Resultados por Origen (3–13 Marzo 2026)'),
      espacio(80),

      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2400, 900, 900, 900, 1200, 1080, 1080, 900],
        rows: [
          new TableRow({ children: [
            hdrCell('Origen', { width: 2400, align: AlignmentType.LEFT }),
            hdrCell('Leads', { width: 900, align: AlignmentType.CENTER }),
            hdrCell('Ventas', { width: 900, align: AlignmentType.CENTER }),
            hdrCell('Conv%', { width: 900, align: AlignmentType.CENTER }),
            hdrCell('Gasto COP', { width: 1200, align: AlignmentType.CENTER }),
            hdrCell('Fríos', { width: 1080, align: AlignmentType.CENTER }),
            hdrCell('% Frío', { width: 1080, align: AlignmentType.CENTER }),
            hdrCell('Activos', { width: 900, align: AlignmentType.CENTER }),
          ]})
          ,
          new TableRow({ children: [
            cell('Agencia dmp (Luis)', { bg: NARANJA_CL, color: NARANJA, bold: true, width: 2400 }),
            cell('774', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 900 }),
            cell('18', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 900 }),
            cell('2.3%', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 900 }),
            cell('$8,841,500', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('233', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 1080 }),
            cell('30.1%', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 1080 }),
            cell('541', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 900 }),
          ]}),
          new TableRow({ children: [
            cell('Propio FASE (campañas)', { bg: VERDE_CL, color: VERDE, bold: true, width: 2400 }),
            cell('298', { bg: VERDE_CL, align: AlignmentType.CENTER, width: 900 }),
            cell('7', { bg: VERDE_CL, align: AlignmentType.CENTER, width: 900 }),
            cell('2.3%', { bg: VERDE_CL, align: AlignmentType.CENTER, width: 900 }),
            cell('$2,812,801', { bg: VERDE_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('121', { bg: ROJO_CL, color: ROJO, bold: true, align: AlignmentType.CENTER, width: 1080 }),
            cell('40.6% 🔴', { bg: ROJO_CL, color: ROJO, bold: true, align: AlignmentType.CENTER, width: 1080 }),
            cell('177', { bg: VERDE_CL, align: AlignmentType.CENTER, width: 900 }),
          ]}),
          new TableRow({ children: [
            cell('Sin Atribuir (WA directo)', { bg: AZUL_CL, color: AZUL, bold: true, width: 2400 }),
            cell('233', { bg: AZUL_CL, align: AlignmentType.CENTER, width: 900 }),
            cell('23', { bg: VERDE_CL, color: VERDE, bold: true, align: AlignmentType.CENTER, width: 900 }),
            cell('9.9% 🟢', { bg: VERDE_CL, color: VERDE, bold: true, align: AlignmentType.CENTER, width: 900 }),
            cell('—', { bg: AZUL_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('53', { bg: AZUL_CL, align: AlignmentType.CENTER, width: 1080 }),
            cell('22.7%', { bg: AZUL_CL, align: AlignmentType.CENTER, width: 1080 }),
            cell('180', { bg: AZUL_CL, align: AlignmentType.CENTER, width: 900 }),
          ]}),
          new TableRow({ children: [
            cell('Orgánico Instagram', { width: 2400 }),
            cell('100', { align: AlignmentType.CENTER, width: 900 }),
            cell('5', { align: AlignmentType.CENTER, width: 900 }),
            cell('5.0%', { align: AlignmentType.CENTER, width: 900 }),
            cell('—', { align: AlignmentType.CENTER, width: 1200 }),
            cell('21', { align: AlignmentType.CENTER, width: 1080 }),
            cell('21.0%', { align: AlignmentType.CENTER, width: 1080 }),
            cell('79', { align: AlignmentType.CENTER, width: 900 }),
          ]}),
          new TableRow({ children: [
            cell('Messenger', { width: 2400 }),
            cell('29', { align: AlignmentType.CENTER, width: 900 }),
            cell('0', { align: AlignmentType.CENTER, width: 900 }),
            cell('0.0%', { align: AlignmentType.CENTER, width: 900 }),
            cell('—', { align: AlignmentType.CENTER, width: 1200 }),
            cell('0', { align: AlignmentType.CENTER, width: 1080 }),
            cell('0.0%', { align: AlignmentType.CENTER, width: 1080 }),
            cell('29', { align: AlignmentType.CENTER, width: 900 }),
          ]}),
          new TableRow({ children: [
            cell('Otros Anuncios', { width: 2400 }),
            cell('26', { align: AlignmentType.CENTER, width: 900 }),
            cell('1', { align: AlignmentType.CENTER, width: 900 }),
            cell('3.8%', { align: AlignmentType.CENTER, width: 900 }),
            cell('—', { align: AlignmentType.CENTER, width: 1200 }),
            cell('7', { align: AlignmentType.CENTER, width: 1080 }),
            cell('26.9%', { align: AlignmentType.CENTER, width: 1080 }),
            cell('19', { align: AlignmentType.CENTER, width: 900 }),
          ]}),
          new TableRow({ children: [
            cell('TOTAL GENERAL', { bg: GRIS_OSC, color: BLANCO, bold: true, width: 2400 }),
            cell('1,460', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 900 }),
            cell('54', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 900 }),
            cell('3.7%', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 900 }),
            cell('$11,654,301', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('435', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 1080 }),
            cell('29.8%', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 1080 }),
            cell('1,025', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 900 }),
          ]}),
        ]
      }),

      espacio(200),

      // ─── SECCIÓN 3: LEADS FRÍOS ───
      seccion('3. Análisis de Leads Fríos por Campaña dmp'),
      espacio(80),
      p('Un lead frío es un contacto que llegó al WhatsApp pero NUNCA envió un mensaje (status=received ausente). Solo recibió el mensaje automático del bot. Son leads perdidos sin oportunidad de conversión.', { after: 140 }),

      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [3400, 1200, 1200, 1200, 1200, 1160],
        rows: [
          new TableRow({ children: [
            hdrCell('Campaña / Anuncio', { width: 3400, align: AlignmentType.LEFT }),
            hdrCell('Total Leads', { width: 1200, align: AlignmentType.CENTER }),
            hdrCell('Respondieron', { width: 1200, align: AlignmentType.CENTER }),
            hdrCell('Fríos', { width: 1200, align: AlignmentType.CENTER }),
            hdrCell('% Frío', { width: 1200, align: AlignmentType.CENTER }),
            hdrCell('Semáforo', { width: 1160, align: AlignmentType.CENTER }),
          ]}),
          new TableRow({ children: [
            cell('A25 Dolor Insoportable', { color: NARANJA, bold: true, bg: NARANJA_CL, width: 3400 }),
            cell('295', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('204', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('91', { bg: NARANJA_CL, color: NARANJA, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('30.8%', { bg: NARANJA_CL, color: NARANJA, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('🟡 ALTO', { bg: NARANJA_CL, color: NARANJA, bold: true, align: AlignmentType.CENTER, width: 1160 }),
          ]}),
          new TableRow({ children: [
            cell('SEC Aguantando en Silencio', { color: NARANJA, bold: true, bg: NARANJA_CL, width: 3400 }),
            cell('249', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('176', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('73', { bg: NARANJA_CL, color: NARANJA, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('29.3%', { bg: NARANJA_CL, color: NARANJA, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('🟡 ALTO', { bg: NARANJA_CL, color: NARANJA, bold: true, align: AlignmentType.CENTER, width: 1160 }),
          ]}),
          new TableRow({ children: [
            cell('Aguantando en Silencio V2', { color: NARANJA, bold: true, bg: NARANJA_CL, width: 3400 }),
            cell('141', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('95', { bg: NARANJA_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('46', { bg: NARANJA_CL, color: NARANJA, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('32.6%', { bg: NARANJA_CL, color: NARANJA, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('🟡 ALTO', { bg: NARANJA_CL, color: NARANJA, bold: true, align: AlignmentType.CENTER, width: 1160 }),
          ]}),
          new TableRow({ children: [
            cell('Jako Movilidad Feb', { color: VERDE, bold: true, bg: VERDE_CL, width: 3400 }),
            cell('83', { bg: VERDE_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('66', { bg: VERDE_CL, align: AlignmentType.CENTER, width: 1200 }),
            cell('17', { bg: VERDE_CL, color: VERDE, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('20.5%', { bg: VERDE_CL, color: VERDE, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('🟢 NORMAL', { bg: VERDE_CL, color: VERDE, bold: true, align: AlignmentType.CENTER, width: 1160 }),
          ]}),
          new TableRow({ children: [
            cell('SUBTOTAL AGENCIA', { bg: GRIS_OSC, color: BLANCO, bold: true, width: 3400 }),
            cell('768', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('541', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('227', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('29.6%', { bg: GRIS_OSC, color: BLANCO, bold: true, align: AlignmentType.CENTER, width: 1200 }),
            cell('', { bg: GRIS_OSC, width: 1160 }),
          ]}),
        ]
      }),

      espacio(200),

      // ─── SECCIÓN 4: HALLAZGOS ───
      seccion('4. Hallazgos Clave'),
      espacio(80),

      titulo('4.1 El canal orgánico supera a la pauta', HeadingLevel.HEADING_2),
      bullet('Sin Atribuir (WhatsApp directo) convierte al 9.9% — 4.3x más que la agencia (2.3%) con cero gasto en pauta.'),
      bullet('Instagram orgánico convierte al 5.0% — también supera a la agencia sin inversión publicitaria.'),
      bullet('Acción: invertir en SEO, contenido orgánico y reputación en Instagram para potenciar estos canales.'),
      espacio(120),

      titulo('4.2 Propio FASE tiene la peor tasa fría', HeadingLevel.HEADING_2),
      bullet('40.6% de los leads de campañas propias nunca responden — 4 de cada 10 leads son fríos.'),
      bullet('Campañas FASE | Advantage | Videos Hooks muestran tasas de hasta 52% de fríos.'),
      bullet('El hook del video atrae clicks pero no genera intención de compra real.'),
      bullet('Acción: revisar creativos y mensajes de apertura del bot para estas campañas.'),
      espacio(120),

      titulo('4.3 Jako Movilidad es el mejor anuncio de la agencia', HeadingLevel.HEADING_2),
      bullet('Solo 20.5% tasa fría — el mejor rendimiento de todos los anuncios dmp.'),
      bullet('Acción: escalar presupuesto en Jako Movilidad y replicar su enfoque en nuevos anuncios.'),
      espacio(120),

      titulo('4.4 Messenger no convierte', HeadingLevel.HEADING_2),
      bullet('29 leads, 0 ventas, 0% conversión. Canal sin retorno en este período.'),
      bullet('Acción: evaluar si vale la pena mantener activo el canal Messenger Leads.'),
      espacio(200),

      // ─── SECCIÓN 5: INFRAESTRUCTURA ───
      new Paragraph({ children: [new PageBreak()] }),
      seccion('5. Infraestructura Técnica Implementada'),
      espacio(80),

      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2800, 3280, 3280],
        rows: [
          new TableRow({ children: [
            hdrCell('Componente', { width: 2800, align: AlignmentType.LEFT }),
            hdrCell('Descripción', { width: 3280, align: AlignmentType.LEFT }),
            hdrCell('Estado', { width: 3280, align: AlignmentType.LEFT }),
          ]}),
          new TableRow({ children: [
            cell('Scripts PDF Python', { bold: true, bg: VERDE_CL, color: VERDE, width: 2800 }),
            cell('reporte_meta_completo.py · reporte_leads_frios.py · reporte_agencia_vs_propio.py', { width: 3280 }),
            cell('✅ Instalados en /home/charlie/reports/', { color: VERDE, width: 3280 }),
          ]}),
          new TableRow({ children: [
            cell('ReportLab', { bold: true, width: 2800 }),
            cell('Librería Python para generación de PDFs profesionales', { width: 3280 }),
            cell('✅ pip install --break-system-packages', { color: VERDE, width: 3280 }),
          ]}),
          new TableRow({ children: [
            cell('KLEANVET_V2.md', { bold: true, bg: VERDE_CL, color: VERDE, width: 2800 }),
            cell('Instrucciones KV-05 integradas: queries, clasificación dinámica, reglas críticas', { width: 3280 }),
            cell('✅ Actualizado con 11 reglas críticas', { color: VERDE, width: 3280 }),
          ]}),
          new TableRow({ children: [
            cell('Clasificación Dinámica', { bold: true, width: 2800 }),
            cell('Charlie consulta META API antes de clasificar — nunca usa listas hardcodeadas', { width: 3280 }),
            cell('✅ Regla 11 en KLEANVET_V2.md', { color: VERDE, width: 3280 }),
          ]}),
          new TableRow({ children: [
            cell('Notion META Ads Intelligence', { bold: true, bg: AMARILLO_CL, color: AMARILLO, width: 2800 }),
            cell('3 bases de datos: Campañas, Resumen Semanal, Resumen Mensual', { width: 3280 }),
            cell('⏳ Schema creado · pendiente poblar con datos reales', { color: AMARILLO, width: 3280 }),
          ]}),
          new TableRow({ children: [
            cell('N8N → META → Supabase', { bold: true, bg: AMARILLO_CL, color: AMARILLO, width: 2800 }),
            cell('Tabla meta_ads_daily para acceso directo de Claude sin token', { width: 3280 }),
            cell('⏳ Pendiente fin de semana con Germán', { color: AMARILLO, width: 3280 }),
          ]}),
        ]
      }),

      espacio(200),

      // ─── SECCIÓN 6: PENDIENTES ───
      seccion('6. Pendientes para Próxima Sesión'),
      espacio(80),

      titulo('Prioridad Alta 🔴', HeadingLevel.HEADING_2),
      bullet('Poblar bases de datos Notion META Ads Intelligence con datos reales verificados en Supabase.'),
      bullet('Germán: configurar N8N → META API → tabla Supabase meta_ads_daily (Opción A).'),
      bullet('Agregar filtro mínimo de 10 leads en reporte_leads_frios.py para eliminar ruido.'),
      bullet('Renovar token META antes del 11 de mayo de 2026 (Charlie avisa 7 días antes).'),
      espacio(120),

      titulo('Prioridad Media 🟡', HeadingLevel.HEADING_2),
      bullet('Corregir RPC get_agent_scorecard_v4: leads reales 992, no 1,112 (bug rango fecha).'),
      bullet('N8N: flujo de re-enganche automático a las 2 horas para leads sin status=received.'),
      bullet('Evaluar unir reporte_meta_completo.py + reporte_leads_frios.py en un solo PDF de 2 páginas.'),
      bullet('Capacitar equipo en etiquetas PAG_ y PAGA_PRIMERO para mejorar cobertura de ventas (41% actual).'),
      espacio(120),

      titulo('KV-06: Próximo Módulo', HeadingLevel.HEADING_2),
      bullet('Automatización N8N → Notion: alertas automáticas cada hora con datos de Supabase.'),
      bullet('Claude con acceso directo a META desde Supabase (tabla meta_ads_daily).'),
      bullet('Validar y poblar las 3 bases de datos de META Ads Intelligence en Notion.'),
      espacio(200),

      // ─── SECCIÓN 7: REGLAS CRÍTICAS ───
      seccion('7. Reglas Críticas del Sistema (Referencia Permanente)'),
      espacio(80),

      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [500, 8860],
        rows: [
          new TableRow({ children: [hdrCell('#', { width: 500, align: AlignmentType.CENTER }), hdrCell('Regla', { width: 8860, align: AlignmentType.LEFT })] }),
          ...[
            ['1', 'NUNCA inventar números — solo datos exactos de COUNT() en Supabase.'],
            ['2', 'NUNCA usar date_preset en META API — siempre time_range explícito {"since":"YYYY-MM-DD","until":"YYYY-MM-DD"}.'],
            ['3', 'Rango semanal correcto: lunes a lunes (ej: 2026-03-03 a 2026-03-10). Lunes a domingo causa undercounting.'],
            ['4', 'Tags de venta válidos: VENDIDO, PAGA_PRIMERO, RECOMPRA_SEGUIMIENTO, VENTA_BOT, PAG_50_50, PAG_SOLIDARIO, PAG_CONTRAENTREGA.'],
            ['5', 'NO incluir PAG_CONTADO ni PAG_CREDITO en conteo de ventas — evitan doble conteo.'],
            ['6', 'Excluir siempre: canal Klean Med 301 6146442 y usuarios alejandro + abogadoscalderonyasociados.'],
            ['7', 'Campo de interacción del cliente: status = received. direction siempre es received para todos los mensajes.'],
            ['8', 'Join en callbell_messages es por contact_uuid — no conversation_uuid (no existe).'],
            ['9', 'Looker Studio: no soporta DISTINCT ON ni window functions — usar vistas Supabase pre-construidas.'],
            ['10', 'cpv = 0 o omitir si ventas = 0 — nunca dividir por cero.'],
            ['11', 'Cruce ad_id exacto: whatsapp_source en callbell_contacts ES el ad_id de META. Nunca asignar nombres por orden o posición.'],
          ].map(([n, r], i) => new TableRow({
            children: [
              cell(n, { bg: i % 2 === 0 ? GRIS_CL : BLANCO, bold: true, align: AlignmentType.CENTER, width: 500 }),
              cell(r, { bg: i % 2 === 0 ? GRIS_CL : BLANCO, width: 8860 }),
            ]
          }))
        ]
      }),

      espacio(200),

      // ─── PIE FINAL ───
      new Paragraph({
        border: { top: { style: BorderStyle.SINGLE, size: 6, color: VERDE, space: 1 } },
        spacing: { before: 160, after: 80 },
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Klean-Vet · Sistema de Inteligencia de Ventas · Módulo KV-05 Completado · 13 Marzo 2026', color: GRIS_MED, font: 'Arial', size: 16 })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Próximo: KV-06 · Automatización N8N → Notion · Alertas en Tiempo Real', bold: true, color: VERDE, font: 'Arial', size: 18 })]
      }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('/mnt/user-data/outputs/Resumen_Ejecutivo_KV05.docx', buffer);
  console.log('✅ Resumen Ejecutivo KV-05 generado');
});
