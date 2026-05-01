# Klean-Vet CEO Intelligence Tool

Sistema de Inteligencia de Ventas y Herramienta CEO para monitoreo de campañas de META, auditorías de Call Center y generación de reportes automatizados.

## Estructura del Proyecto

- `docs/` - Documentación oficial, manuales, sistema de etiquetas y resúmenes ejecutivos.
- `scripts/` - Scripts de automatización y generación de reportes (Python, Node.js).
- `n8n/` - Configuraciones y workflows exportados de n8n.
- `reports/` - Carpeta (o salida) para reportes generados.

## Requisitos

- **Python 3+**: Para ejecución de scripts `.py` (`pip install -r requirements.txt`)
- **Node.js**: Para ejecución de scripts `.js` (`npm install`)
- **Git**: Para sincronización entre equipos.

## Módulos Activos

- **KV-00 al KV-04**: Infraestructura (Supabase, Callbell, n8n webhook basico, Looker Studio), Charlie (OpenClaw) y métricas de ventas.
- **KV-05**: Informes de Inteligencia META Ads (Scripts en Node.js y Python).
- **KV-06**: Alertas automatizadas en Notion (En desarrollo).
- **KV-07**: Departamento Legal — gestión de contratos, casos y compliance en Notion, con acceso desde celular (ver `docs/KV07_Departamento_Legal.md`).

## Configuración

1. Clonar el repositorio.
2. Copiar `.env.example` a `.env` y llenar con los tokens/keys (Supabase, Meta, Notion, Callbell).
3. Instalar dependencias con `npm install` y `pip install -r requirements.txt`.
