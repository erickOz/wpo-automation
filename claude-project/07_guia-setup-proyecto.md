# Guía de Setup — Proyecto Claude WPO
**Hype Digital** · Instrucciones internas

---

## Archivos del proyecto

| # | Archivo | Dónde va |
|---|---|---|
| 00 | `00_project-instructions-wpo.md` | **Project Instructions** (pegar como texto, no subir) |
| 01 | `01_brief-cliente-wpo.md` | Project Knowledge (subir archivo) |
| 02 | `02_checklist-auditoria-wpo.md` | Project Knowledge (subir archivo) |
| 03 | `03_plugins-recomendados.md` | Project Knowledge (subir archivo) |
| 04 | `04_snippets-tecnicos.md` | Project Knowledge (subir archivo) |
| 05 | `05_template-informe-ejecutivo.md` | Project Knowledge (subir archivo) |
| 06 | `06_template-propuesta-comercial.md` | Project Knowledge (subir archivo) |

---

## Paso a paso de creación

### Paso 1 — Crear el proyecto
1. Ir a **claude.ai**
2. En el panel izquierdo, hacer clic en **"New Project"** (o el ícono de proyecto)
3. Asignar nombre: `WPO — Hype Digital`
4. Hacer clic en **"Create project"**

---

### Paso 2 — Configurar las Project Instructions
1. Dentro del proyecto, hacer clic en **"Edit project details"** (ícono de lápiz o engranaje junto al nombre del proyecto)
2. Localizar el campo **"Project instructions"**
3. Abrir el archivo `00_project-instructions-wpo.md`
4. **Copiar todo el contenido** y pegarlo en ese campo
5. Guardar

> ⚠️ Este archivo NO se sube como Knowledge — solo se pega su contenido en el campo de instrucciones.

---

### Paso 3 — Subir los archivos de Knowledge
1. Dentro del proyecto, buscar la sección **"Project knowledge"**
2. Hacer clic en **"Add content"** o el botón de subir archivos
3. Subir los 6 archivos restantes (del 01 al 06) uno por uno o en bloque si lo permite
4. Verificar que aparezcan listados en la sección de Knowledge

---

### Paso 4 — Verificar el setup
Crear una conversación de prueba dentro del proyecto y escribir:

```
Hola, estoy iniciando el servicio WPO para un cliente nuevo. 
¿Qué información necesitas para comenzar el diagnóstico?
```

Claude debería responder pidiendo el brief del cliente, demostrando que reconoce el flujo de trabajo configurado.

---

## Cómo usar el proyecto en el día a día

### Para un cliente nuevo

**Conversación nueva dentro del proyecto →**

```
[Pegar el brief completado del cliente aquí]

Con estos datos, genera el diagnóstico inicial priorizado.
```

---

### Para generar una propuesta comercial

```
[Pegar brief o datos del cliente]

Genera la propuesta comercial para este cliente. 
Opción B (diagnóstico + implementación). 
Precio: S/ 1,200 + IGV.
```

---

### Para completar el checklist de auditoría

```
[Pegar datos del cliente + resultados de PSI y GTmetrix]

Completa el checklist de auditoría con los datos disponibles 
e identifica los hallazgos críticos.
```

---

### Para generar el informe ejecutivo

```
[Pegar checklist completado o hallazgos de la auditoría]

Genera el informe ejecutivo para el cliente. 
El contacto es el dueño de la empresa, perfil no técnico.
```

---

## Mantenimiento del proyecto

| Cuándo actualizar | Qué actualizar |
|---|---|
| Cuando cambien umbrales de CWV de Google | `00_project-instructions-wpo.md` → tabla de métricas |
| Cuando descubras nuevos conflictos de plugins | `03_plugins-recomendados.md` → matriz de compatibilidad |
| Cuando tengas nuevos snippets probados | `04_snippets-tecnicos.md` |
| Cuando cambies tu estructura de precios | `06_template-propuesta-comercial.md` |

Para actualizar un archivo: eliminarlo del Knowledge y volver a subirlo con la versión actualizada.

---

## Archivos futuros recomendados (siguiente fase)

| # | Archivo | Propósito |
|---|---|---|
| 07 | `07_escenarios-por-hosting.md` | Patrones de problemas y soluciones por tipo de hosting (SiteGround, Hostinger, Cloudways, etc.) |
| 08 | `08_argumentario-objeciones.md` | Respuestas a objeciones comerciales frecuentes |
| 09 | `09_template-informe-tecnico.md` | Versión del informe para desarrolladores del cliente |
| 10 | `10_template-reporte-seguimiento.md` | Reporte mensual de métricas para clientes en mantenimiento |
