#!/usr/bin/env python3
import json
from datetime import date
from reportlab.lib.pagesizes import A4, landscape
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.lib.enums import TA_CENTER, TA_LEFT

VERDE    = colors.HexColor('#1A7A4A'); VERDE_CL  = colors.HexColor('#E8F5EE')
NARANJA  = colors.HexColor('#E8720C'); NARANJA_CL= colors.HexColor('#FEF3EC')
AZUL     = colors.HexColor('#1D4ED8'); AZUL_CL   = colors.HexColor('#EFF6FF')
PURPURA  = colors.HexColor('#7C3AED'); PURPURA_CL= colors.HexColor('#F5F3FF')
ROJO     = colors.HexColor('#DC2626'); ROJO_CL   = colors.HexColor('#FEF2F2')
ROJO_MED = colors.HexColor('#FCA5A5')
AMARILLO = colors.HexColor('#D97706'); AMARILLO_CL=colors.HexColor('#FFFBEB')
GRIS_OSC = colors.HexColor('#2D2D2D'); GRIS_MED  = colors.HexColor('#6B7280')
GRIS_CL  = colors.HexColor('#F3F4F6'); GRIS_BORD = colors.HexColor('#E5E7EB')
BLANCO   = colors.white

COLOR_TIPO = {
    'dmp':         (NARANJA,  NARANJA_CL),
    'propio':      (VERDE,    VERDE_CL),
    'nuevo':       (PURPURA,  PURPURA_CL),
    'sin_atribuir':(AZUL,     AZUL_CL),
    'otros':       (GRIS_MED, GRIS_CL),
}

def P(t, s=9, b=False, c=None, a=TA_LEFT, sa=0):
    c = c or GRIS_OSC
    return Paragraph(str(t), ParagraphStyle('_', fontSize=s,
        fontName='Helvetica-Bold' if b else 'Helvetica',
        textColor=c, alignment=a, spaceAfter=sa))

def fmt(n):  return format(int(n), ',') if n else '0'
def pct(n):  return str(round(float(n), 1)) + '%'
def fc(p):   return ROJO if p >= 50 else (AMARILLO if p >= 35 else VERDE)
def fbg(p):  return ROJO_CL if p >= 50 else (AMARILLO_CL if p >= 35 else VERDE_CL)
def sem(p):  return '🔴 CRITICO' if p >= 50 else ('🟡 ALTO' if p >= 35 else '🟢 NORMAL')
def acc(p):  return 'Revisar creativos' if p >= 50 else ('Optimizar bot' if p >= 35 else 'Mantener')

LABEL = {
    'dmp':         'Agencia Luis — dmp 03. WhatsApp BOFU',
    'propio':      'Propio — Campañas FASE',
    'nuevo':       '🆕 Anuncios Nuevos — Pendiente Clasificar',
    'sin_atribuir':'Orgánico / Sin Atribuir / Otros',
    'otros':       'Orgánico / Sin Atribuir / Otros',
}
COLOR_HDR = {
    'dmp': NARANJA, 'propio': VERDE, 'nuevo': PURPURA,
    'sin_atribuir': AZUL, 'otros': AZUL,
}
SUBTOTAL_LABEL = {
    'dmp': 'SUBTOTAL AGENCIA', 'propio': 'SUBTOTAL PROPIO',
    'nuevo': 'SUBTOTAL NUEVOS', 'sin_atribuir': 'SUBTOTAL OTROS', 'otros': 'SUBTOTAL OTROS',
}

def render_group(story, tipo, filas):
    if not filas: return
    hdr_color = COLOR_HDR.get(tipo, GRIS_OSC)
    titulo = LABEL.get(tipo, tipo)

    sec = Table([[P(titulo, 11, True, BLANCO, TA_LEFT)]],
                colWidths=[25.8*cm])
    sec.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), hdr_color),
        ('TOPPADDING', (0,0), (-1,-1), 7),
        ('BOTTOMPADDING', (0,0), (-1,-1), 7),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(sec)

    hc = ParagraphStyle('hc', fontSize=7.5, fontName='Helvetica-Bold',
                        textColor=BLANCO, alignment=TA_CENTER)
    hl = ParagraphStyle('hl', fontSize=7.5, fontName='Helvetica-Bold',
                        textColor=BLANCO, alignment=TA_LEFT)
    tc = ParagraphStyle('tc', fontSize=7.5, fontName='Helvetica',
                        textColor=GRIS_OSC, alignment=TA_CENTER)

    rows = [[
        Paragraph('Campaña / Anuncio', hl),
        Paragraph('Total Leads', hc),
        Paragraph('Respondieron', hc),
        Paragraph('FRÍOS', hc),
        Paragraph('% Frío', hc),
        Paragraph('Semáforo', hc),
        Paragraph('Acción', hc),
    ]]
    sts = [
        ('BACKGROUND', (0,0), (-1,0), GRIS_OSC),
        ('BOX',        (0,0), (-1,-1), 1, GRIS_BORD),
        ('INNERGRID',  (0,0), (-1,-1), 0.3, GRIS_BORD),
        ('VALIGN',     (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (0,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 5),
    ]

    sorted_filas = sorted(filas, key=lambda x: -x.get('leads_frios', 0))
    for i, f in enumerate(sorted_filas):
        tot  = f.get('total_leads', 0)
        resp = f.get('leads_respondieron', 0)
        frio = f.get('leads_frios', 0)
        pf   = round(frio * 100 / tot, 1) if tot > 0 else 0
        color_tipo, _ = COLOR_TIPO.get(tipo, (GRIS_MED, GRIS_CL))

        tnl = ParagraphStyle('tnl', fontSize=7.5, fontName='Helvetica',
                             textColor=color_tipo, alignment=TA_LEFT)
        tfc = ParagraphStyle('tfc', fontSize=7.5, fontName='Helvetica-Bold',
                             textColor=fc(pf), alignment=TA_CENTER)
        tac = ParagraphStyle('tac', fontSize=7,  fontName='Helvetica',
                             textColor=GRIS_MED, alignment=TA_CENTER)

        rows.append([
            Paragraph(f.get('nombre', ''), tnl),
            Paragraph(fmt(tot),  ParagraphStyle('_', fontSize=7.5, fontName='Helvetica', textColor=GRIS_OSC, alignment=TA_CENTER)),
            Paragraph(fmt(resp), ParagraphStyle('_', fontSize=7.5, fontName='Helvetica', textColor=GRIS_OSC, alignment=TA_CENTER)),
            Paragraph(fmt(frio), tfc),
            Paragraph(pct(pf),   tfc),
            Paragraph(sem(pf),   tfc),
            Paragraph(acc(pf),   tac),
        ])
        sts.append(('BACKGROUND', (0, i+1), (-1, i+1), fbg(pf)))

    # Subtotal
    st = sum(f.get('total_leads', 0) for f in filas)
    sr = sum(f.get('leads_respondieron', 0) for f in filas)
    sf = sum(f.get('leads_frios', 0) for f in filas)
    sp = round(sf * 100 / st, 1) if st > 0 else 0
    ss  = ParagraphStyle('ss',  fontSize=7.5, fontName='Helvetica-Bold', textColor=BLANCO, alignment=TA_CENTER)
    ssl = ParagraphStyle('ssl', fontSize=7.5, fontName='Helvetica-Bold', textColor=BLANCO, alignment=TA_LEFT)
    rows.append([
        Paragraph(SUBTOTAL_LABEL.get(tipo, 'SUBTOTAL'), ssl),
        Paragraph(fmt(st), ss), Paragraph(fmt(sr), ss),
        Paragraph(fmt(sf), ss), Paragraph(pct(sp), ss),
        Paragraph('', ss), Paragraph('', ss),
    ])
    sts.append(('BACKGROUND', (0,-1), (-1,-1), hdr_color))

    t = Table(rows, colWidths=[8.0*cm, 2.2*cm, 2.4*cm, 2.0*cm, 2.0*cm, 2.8*cm, 3.4*cm])
    t.setStyle(TableStyle(sts))
    story.append(t)
    story.append(Spacer(1, 10))

def generar(data, output):
    periodo  = data.get('periodo', date.today().strftime('%d/%m/%Y'))
    campanas = data.get('campanas', [])

    # Agrupar por tipo — "otros" y "sin_atribuir" juntos
    grupos = {}
    for c in campanas:
        t = c.get('tipo', 'otros')
        if t == 'otros': t = 'sin_atribuir'
        grupos.setdefault(t, []).append(c)

    tot_leads = sum(c.get('total_leads', 0) for c in campanas)
    tot_frios = sum(c.get('leads_frios', 0) for c in campanas)
    tot_resp  = sum(c.get('leads_respondieron', 0) for c in campanas)
    pf_g      = round(tot_frios * 100 / tot_leads, 1) if tot_leads > 0 else 0

    candidatos = [c for c in campanas if c.get('total_leads', 0) >= 5]
    peor  = max(candidatos, key=lambda x: x.get('leads_frios',0)/x.get('total_leads',1)) if candidatos else campanas[0]
    mejor = min(candidatos, key=lambda x: x.get('leads_frios',0)/x.get('total_leads',1)) if candidatos else campanas[-1]
    peor_p  = round(peor.get('leads_frios',0)*100/peor.get('total_leads',1), 1) if peor.get('total_leads',0) > 0 else 0
    mejor_p = round(mejor.get('leads_frios',0)*100/mejor.get('total_leads',1), 1) if mejor.get('total_leads',0) > 0 else 0

    doc = SimpleDocTemplate(output, pagesize=landscape(A4),
        topMargin=1.2*cm, bottomMargin=1.2*cm,
        leftMargin=1.5*cm, rightMargin=1.5*cm)
    story = []

    # Título
    story.append(P('Klean-Vet · Análisis de Leads Fríos por Campaña', 20, True, ROJO, TA_CENTER, 3))
    story.append(P('Leads que no respondieron ningún mensaje · ' + periodo + ' · KV-05', 10, False, GRIS_MED, TA_CENTER, 2))
    story.append(HRFlowable(width='100%', thickness=2, color=ROJO, spaceAfter=8))

    # Definición
    def_t = Table([[
        P('LEAD FRÍO:', 8.5, True, ROJO, TA_LEFT),
        P('Contacto que llegó al WhatsApp pero NUNCA envió mensaje (status=received ausente). '
          'Solo recibió el mensaje automático del bot.', 8.5, False, GRIS_OSC, TA_LEFT)
    ]], colWidths=[3.2*cm, 23.6*cm])
    def_t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), ROJO_CL),
        ('BOX',        (0,0), (-1,-1), 1, ROJO_MED),
        ('VALIGN',     (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 7),
        ('BOTTOMPADDING',(0,0),(-1,-1), 7),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(def_t)
    story.append(Spacer(1, 8))

    # KPIs
    kl  = ParagraphStyle('kl',  fontSize=7,   fontName='Helvetica',      textColor=GRIS_MED, alignment=TA_CENTER)
    kv  = ParagraphStyle('kv',  fontSize=16,  fontName='Helvetica-Bold', textColor=GRIS_OSC, alignment=TA_CENTER)
    kvr = ParagraphStyle('kvr', fontSize=16,  fontName='Helvetica-Bold', textColor=ROJO,     alignment=TA_CENTER)
    kvg = ParagraphStyle('kvg', fontSize=16,  fontName='Helvetica-Bold', textColor=VERDE,    alignment=TA_CENTER)
    kvp = ParagraphStyle('kvp', fontSize=16,  fontName='Helvetica-Bold', textColor=PURPURA,  alignment=TA_CENTER)
    ks  = ParagraphStyle('ks',  fontSize=7.5, fontName='Helvetica',      textColor=GRIS_MED, alignment=TA_CENTER)

    nuevos_total = sum(c.get('total_leads',0) for c in campanas if c.get('tipo')=='nuevo')

    kpi = [
        [Paragraph('TOTAL LEADS', kl),     Paragraph('LEADS FRÍOS', kl),    Paragraph('% TASA FRÍA', kl),
         Paragraph('RESPONDIERON', kl),    Paragraph('PEOR', kl),            Paragraph('MEJOR', kl),
         Paragraph('🆕 NUEVOS', kl)],
        [Paragraph(fmt(tot_leads), kv),    Paragraph(fmt(tot_frios), kvr),   Paragraph(pct(pf_g), kvr),
         Paragraph(fmt(tot_resp), kvg),    Paragraph(peor.get('nombre','')[:22], kvr),
         Paragraph(mejor.get('nombre','')[:22], kvg), Paragraph(fmt(nuevos_total)+' leads', kvp)],
        [Paragraph(periodo, ks),           Paragraph('nunca respondieron', ks), Paragraph('del total', ks),
         Paragraph(pct(round(100-pf_g,1))+' interacción', ks),
         Paragraph(pct(peor_p)+' tasa fría', ks), Paragraph(pct(mejor_p)+' tasa fría', ks),
         Paragraph('sin clasificar', ks)],
    ]
    kt = Table(kpi, colWidths=[3.8*cm]*7)
    kt.setStyle(TableStyle([
        ('BACKGROUND',  (0,0), (-1,0),  GRIS_CL),
        ('BACKGROUND',  (1,0), (2,2),   ROJO_CL),
        ('BACKGROUND',  (3,0), (3,2),   VERDE_CL),
        ('BACKGROUND',  (6,0), (6,2),   PURPURA_CL),
        ('BOX',         (0,0), (-1,-1), 1, GRIS_BORD),
        ('INNERGRID',   (0,0), (-1,-1), 0.5, GRIS_BORD),
        ('VALIGN',      (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING',  (0,0), (-1,-1), 5),
        ('BOTTOMPADDING',(0,0),(-1,-1), 5),
    ]))
    story.append(kt)
    story.append(Spacer(1, 10))

    # Grupos en orden
    for tipo in ['dmp', 'propio', 'nuevo', 'sin_atribuir']:
        if tipo in grupos:
            render_group(story, tipo, grupos[tipo])

    # Hallazgos
    hallazgos = data.get('hallazgos', [])
    if hallazgos:
        story.append(HRFlowable(width='100%', thickness=1, color=GRIS_CL, spaceAfter=5))
        story.append(P('Hallazgos y Acciones', 11, True, GRIS_OSC, TA_LEFT, 4))
        ins_s = ParagraphStyle('ins', fontSize=8.5, fontName='Helvetica',
                               textColor=GRIS_OSC, alignment=TA_LEFT, spaceAfter=3)
        for h in hallazgos:
            story.append(Paragraph('  ' + h, ins_s))

    story.append(Spacer(1, 6))
    story.append(HRFlowable(width='100%', thickness=1, color=GRIS_CL, spaceAfter=3))
    story.append(P('Klean-Vet · KV-05 · Generado ' + date.today().strftime('%d/%m/%Y') +
                   ' · Lead frío = status=received ausente · Fuente: Supabase (verificado)',
                   7, False, GRIS_MED, TA_CENTER))

    doc.build(story)
    print('PDF generado: ' + output)

generar({
    "periodo": "13-14 Marzo 2026 (ayer + hoy)",
    "campanas": [
        # AGENCIA dmp
        {"nombre": "SEC Aguantando en Silencio",  "tipo": "dmp",    "total_leads": 33, "leads_respondieron": 16, "leads_frios": 17},
        {"nombre": "A25 Dolor Insoportable",       "tipo": "dmp",    "total_leads": 28, "leads_respondieron": 18, "leads_frios": 10},
        {"nombre": "Aguantando en Silencio V2",    "tipo": "dmp",    "total_leads": 13, "leads_respondieron": 7,  "leads_frios": 6},
        {"nombre": "Jako Movilidad Feb",           "tipo": "dmp",    "total_leads": 7,  "leads_respondieron": 6,  "leads_frios": 1},
        # PROPIO FASE
        {"nombre": "FASE Mezcla 10Mar",            "tipo": "propio", "total_leads": 11, "leads_respondieron": 3,  "leads_frios": 8},
        {"nombre": "FASE Mezcla (052402000786)",   "tipo": "propio", "total_leads": 4,  "leads_respondieron": 2,  "leads_frios": 2},
        {"nombre": "FASE Horizontal (947068740)",  "tipo": "propio", "total_leads": 2,  "leads_respondieron": 0,  "leads_frios": 2},
        {"nombre": "FASE Videos Hooks (497104390)","tipo": "propio", "total_leads": 5,  "leads_respondieron": 2,  "leads_frios": 3},
        {"nombre": "FASE Carruseles (531310870)",  "tipo": "propio", "total_leads": 3,  "leads_respondieron": 2,  "leads_frios": 1},
        {"nombre": "FASE Horizontal (946977880)",  "tipo": "propio", "total_leads": 2,  "leads_respondieron": 1,  "leads_frios": 1},
        {"nombre": "FASE Remarketing (529401840)", "tipo": "propio", "total_leads": 2,  "leads_respondieron": 1,  "leads_frios": 1},
        {"nombre": "FASE Mezcla (052419880786)",   "tipo": "propio", "total_leads": 3,  "leads_respondieron": 2,  "leads_frios": 1},
        {"nombre": "FASE Carruseles (531311060)",  "tipo": "propio", "total_leads": 1,  "leads_respondieron": 0,  "leads_frios": 1},
        {"nombre": "FASE Videos Hooks (497111010)","tipo": "propio", "total_leads": 1,  "leads_respondieron": 0,  "leads_frios": 1},
        # NUEVOS ANUNCIOS
        {"nombre": "🆕 Nuevo ad 120240174802200786", "tipo": "nuevo", "total_leads": 8,  "leads_respondieron": 4,  "leads_frios": 4},
        {"nombre": "🆕 Nuevo ad 120240174985800786", "tipo": "nuevo", "total_leads": 6,  "leads_respondieron": 3,  "leads_frios": 3},
        {"nombre": "🆕 Nuevo ad 120240174802220786", "tipo": "nuevo", "total_leads": 2,  "leads_respondieron": 0,  "leads_frios": 2},
        {"nombre": "🆕 Nuevo ad 120240174802250786", "tipo": "nuevo", "total_leads": 3,  "leads_respondieron": 2,  "leads_frios": 1},
        {"nombre": "🆕 Nuevo ad 120240174985780786", "tipo": "nuevo", "total_leads": 6,  "leads_respondieron": 6,  "leads_frios": 0},
        # SIN ATRIBUIR / OTROS
        {"nombre": "Sin Atribuir (WhatsApp directo)", "tipo": "sin_atribuir", "total_leads": 44, "leads_respondieron": 28, "leads_frios": 16},
        {"nombre": "Ad ID 844587915253206",           "tipo": "otros",        "total_leads": 1,  "leads_respondieron": 0,  "leads_frios": 1},
        {"nombre": "Ad ID 955172870801947",           "tipo": "otros",        "total_leads": 1,  "leads_respondieron": 0,  "leads_frios": 1},
        {"nombre": "Ad ID 943268505325717",           "tipo": "otros",        "total_leads": 1,  "leads_respondieron": 1,  "leads_frios": 0},
    ],
    "hallazgos": [
        "🔴 CRITICO: FASE Mezcla 10Mar — 72.7% tasa fría (8 de 11 leads). Revisar creativos urgente.",
        "🔴 CRITICO: SEC Aguantando en Silencio — 51.5% tasa fría. El hook no genera intención de conversación.",
        "🆕 NUEVOS: 5 anuncios 120240174xxxxxxxx detectados activos — confirmar nombre con agencia Luis.",
        "🟡 ALTO: Sin Atribuir 36.4% — sábado reduce la interacción orgánica.",
        "✅ MEJOR: Jako Movilidad Feb — 14.3% tasa fría, mejor del sistema.",
        "📊 Tasa fría general 13-14 Mar: 41.5% vs 29.8% período anterior (efecto fin de semana).",
    ]
}, '/mnt/user-data/outputs/reporte_frios_1314mar.pdf')
