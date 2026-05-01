# KV-07 — Departamento Legal

Módulo del sistema Klean-Vet CEO dedicado a la gestión legal de la empresa, con acceso completo desde escritorio y celular vía la app de Notion.

## Objetivo

Centralizar la información legal de Klean-Vet (contratos, proveedores, cumplimiento, casos, vencimientos) en una base de datos de Notion conectada al ecosistema existente (KV-00 a KV-06), accesible desde cualquier dispositivo.

## Acceso desde Celular

1. Instalar la app **Notion** (iOS / Android).
2. Iniciar sesión con la cuenta del workspace de Klean-Vet.
3. Marcar como favorita la página **"KV-07 Departamento Legal"**.
4. Activar notificaciones push para alertas de vencimientos y nuevos casos.

## Estructura de Bases de Datos en Notion

### 1. Contratos (`NOTION_DB_LEGAL_CONTRATOS`)
Campos:
- Nombre del contrato (Title)
- Contraparte (Text)
- Tipo: Cliente / Proveedor / Laboral / NDA / Arrendamiento / Otro (Select)
- Fecha de firma (Date)
- Fecha de vencimiento (Date)
- Estado: Vigente / Por vencer / Vencido / Renovado / Terminado (Select)
- Responsable (Person)
- Archivo PDF (Files)
- Notas (Text)

### 2. Casos y Litigios (`NOTION_DB_LEGAL_CASOS`)
Campos:
- Caso (Title)
- Tipo: Civil / Laboral / Mercantil / Administrativo / Sanitario (Select)
- Estado: Abierto / En proceso / Cerrado / Apelación (Select)
- Prioridad: Alta / Media / Baja (Select)
- Fecha de apertura (Date)
- Próxima audiencia (Date)
- Abogado asignado (Person)
- Resumen (Text)
- Documentos (Files)

### 3. Cumplimiento Normativo (`NOTION_DB_LEGAL_COMPLIANCE`)
Campos:
- Obligación (Title)
- Categoría: Sanitaria (COFEPRIS) / Fiscal / Laboral / Protección de datos / Municipal (Select)
- Frecuencia: Única / Mensual / Trimestral / Anual (Select)
- Próxima fecha (Date)
- Estado: Cumplido / Pendiente / Vencido (Select)
- Responsable (Person)
- Evidencia (Files)

### 4. Alertas Legales (`NOTION_DB_LEGAL_ALERTAS`)
Vista filtrada que agrupa todo lo que vence en los próximos 30 días desde las tres bases anteriores.

## Variables de Entorno

Agregar al `.env`:

```
NOTION_DB_LEGAL_CONTRATOS=your-db-id
NOTION_DB_LEGAL_CASOS=your-db-id
NOTION_DB_LEGAL_COMPLIANCE=your-db-id
NOTION_DB_LEGAL_ALERTAS=your-db-id
```

## Roles y Permisos

- **CEO**: Acceso total (lectura/escritura en todas las DBs).
- **Abogado externo**: Acceso a Contratos y Casos (lectura/escritura), solo lectura en Compliance.
- **Administración**: Lectura en Contratos y Compliance, escritura en evidencias.

## Sistema de Etiquetas (alineado con v2.1)

- `#legal-contrato`
- `#legal-caso`
- `#legal-compliance`
- `#legal-vencimiento`
- `#legal-urgente`

## Integración con Otros Módulos

- **KV-06 (Alertas Notion)**: dispara notificaciones cuando un contrato u obligación está a ≤7 días de vencer.
- **Charlie (OpenClaw)**: puede consultar estado de contratos vía comando `/legal status [contraparte]`.

## Próximos Pasos

1. Crear el workspace "KV-07 Departamento Legal" en Notion.
2. Configurar las 4 bases de datos descritas.
3. Compartir las páginas con los miembros del equipo legal.
4. Confirmar acceso desde la app móvil de Notion.
5. Configurar workflow en n8n para alertas automáticas (KV-06).
