// Utilidad profesional para imprimir y descargar cuadernos y fichas en formato imprimible PDF / HTML offline
// Garantiza la maquetación bonita, tipografía Fredoka infantil, colores semafóricos y paginación LOMLOE exacta.

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function collectActiveStylesHtml(): string {
  if (typeof document === 'undefined') return '';
  try {
    const nodes = Array.from(
      document.querySelectorAll('style, link[rel="stylesheet"]')
    );
    return nodes
      .map((node) => {
        if (node.tagName === 'LINK') {
          const href = (node as HTMLLinkElement).href;
          return href ? `<link rel="stylesheet" href="${href}">` : '';
        }
        return `<style>${node.textContent || ''}</style>`;
      })
      .filter(Boolean)
      .join('\n  ');
  } catch {
    return '';
  }
}

export function generarDocumentoHtmlCompleto(
  tituloDocumento: string,
  contenidoHtml: string,
  conBarraDescarga: boolean = true,
  extraHeadStyles: string = ''
): string {
  const safeTitle = escapeHtmlText(tituloDocumento);
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
  
  <!-- Tipografías Oficiales Oculux: Fredoka para infantil/primaria y Plus Jakarta Sans -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  
  ${extraHeadStyles}

  <!-- Tailwind CSS CDN para renderizado idéntico de utilidades, tarjetas, gradientes y rejillas en documentos autónomos -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    if (window.tailwind) {
      tailwind.config = {
        theme: {
          extend: {
            fontFamily: {
              fredoka: ['Fredoka', 'cursive', 'sans-serif'],
              sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
            }
          }
        }
      };
    }
  </script>

  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }

    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      color: #0f172a;
      background: ${conBarraDescarga ? '#f1f5f9' : '#ffffff'};
      margin: 0;
      padding: ${conBarraDescarga ? '20px' : '0'};
    }

    .fuente-infantil, [class*="Fredoka"], .font-\\[\\'Fredoka\\'\\] {
      font-family: 'Fredoka', cursive, sans-serif !important;
    }

    .print-container {
      max-width: 210mm;
      margin: 0 auto;
      background: white;
      padding: ${conBarraDescarga ? '16px' : '0'};
      border-radius: ${conBarraDescarga ? '16px' : '0'};
    }

    .barra-descarga {
      max-width: 210mm;
      margin: 0 auto 20px auto;
      background: #0f172a;
      color: white;
      padding: 14px 24px;
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2);
    }

    .btn-imprimir {
      background: #10b981;
      color: #022c22;
      border: none;
      padding: 10px 22px;
      border-radius: 14px;
      font-weight: 800;
      font-size: 14px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
    }

    .btn-imprimir:hover {
      background: #34d399;
      transform: translateY(-1px);
    }

    /* Fallback de rejilla para tarjetas imprimibles (por si se abre sin conexión) */
    .pin-cards-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }

    .pin-card {
      border: 2px dashed #c084fc;
      border-radius: 16px;
      padding: 14px;
      background: #faf5ff;
    }

    /* REGLAS DE IMPRESIÓN Y SALTO DE PÁGINA A4 EXACTO */
    @page {
      size: A4 portrait;
      margin: 10mm 12mm 10mm 12mm;
    }

    @media print {
      body {
        background: white !important;
        padding: 0 !important;
        margin: 0 !important;
      }

      .barra-descarga, .no-print {
        display: none !important;
      }

      .print-container {
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
        border-radius: 0 !important;
      }

      .print-page {
        page-break-after: always !important;
        break-after: page !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        margin: 0 !important;
        padding-bottom: 15mm !important;
        min-height: 255mm !important;
        box-sizing: border-box !important;
      }

      .print-page:last-child {
        page-break-after: auto !important;
        break-after: auto !important;
      }

      .print-avoid-break {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
    }
  </style>
</head>
<body>
  ${
    conBarraDescarga
      ? `
  <div class="barra-descarga no-print">
    <div style="display:flex; align-items:center; gap:12px;">
      <span style="font-size:26px;">🖨️</span>
      <div>
        <strong style="font-size:15px; display:block; font-family:'Fredoka', sans-serif;">${safeTitle}</strong>
        <span style="font-size:12px; opacity:0.85;">Listo para imprimir en papel o guardar en PDF con maquetación completa</span>
      </div>
    </div>
    <button class="btn-imprimir" onclick="window.print()">
      <span>Imprimir / Guardar en PDF</span>
    </button>
  </div>`
      : ''
  }
  <div class="print-container">
    ${contenidoHtml}
  </div>
</body>
</html>`;
}

/**
 * Imprime directamente el elemento del DOM manteniendo el 100% del estilo visual:
 * Aísla el documento en un iframe oculto para evitar interferencias del scroll modal,
 * altura de pantalla max-h-[90vh] o fondos de la aplicación.
 */
export function imprimirElementoDirecto(
  elemento: HTMLElement | null,
  tituloDocumento: string
): boolean {
  if (!elemento) {
    return ejecutarImpresionSegura();
  }

  try {
    const contenidoHtml = elemento.innerHTML;
    const activeStyles = collectActiveStylesHtml();
    const docHtml = generarDocumentoHtmlCompleto(
      tituloDocumento,
      contenidoHtml,
      false,
      activeStyles
    );

    // Reutilizar o crear iframe de impresión aislado
    const iframeId = 'oculux-print-isolated-iframe';
    let printFrame = document.getElementById(iframeId) as HTMLIFrameElement | null;
    if (printFrame && printFrame.parentNode) {
      printFrame.parentNode.removeChild(printFrame);
    }

    printFrame = document.createElement('iframe');
    printFrame.id = iframeId;
    printFrame.style.position = 'fixed';
    printFrame.style.right = '0';
    printFrame.style.bottom = '0';
    printFrame.style.width = '210mm';
    printFrame.style.height = '297mm';
    printFrame.style.border = '0';
    printFrame.style.opacity = '0';
    printFrame.style.pointerEvents = 'none';
    printFrame.style.zIndex = '-9999';
    printFrame.setAttribute('aria-hidden', 'true');
    document.body.appendChild(printFrame);

    const doc = printFrame.contentDocument || printFrame.contentWindow?.document;
    const win = printFrame.contentWindow;
    if (!doc || !win) {
      return ejecutarImpresionSegura();
    }

    let printed = false;
    const iniciarImpresion = () => {
      if (printed) return;
      printed = true;
      try {
        win.focus();
        win.print();
      } catch (err) {
        console.warn('Fallo al imprimir desde iframe, usando fallback nativo:', err);
        ejecutarImpresionSegura();
      }
    };

    printFrame.onload = () => {
      setTimeout(iniciarImpresion, 150);
    };

    doc.open();
    doc.write(docHtml);
    doc.close();

    // Fallback por si onload no dispara en documentos escritos con document.write
    setTimeout(iniciarImpresion, 700);
    return true;
  } catch (err) {
    console.error('Error preparando impresión aislada:', err);
    return ejecutarImpresionSegura();
  }
}

/**
 * Descarga el cuaderno completo o ficha en un archivo .html autónomo
 * que contiene los estilos, tipografías y el botón de imprimir integrado.
 */
export function descargarDocumentoImprimible(
  tituloDocumento: string,
  contenidoHtml: string
): void {
  const activeStyles = collectActiveStylesHtml();
  const estilosCompletos = generarDocumentoHtmlCompleto(
    tituloDocumento,
    contenidoHtml,
    true,
    activeStyles
  );

  try {
    const blob = new Blob([estilosCompletos], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const nombreArchivo = tituloDocumento
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_');
    link.href = url;
    link.download = `${nombreArchivo}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch (err) {
    console.error('Error al descargar archivo:', err);
  }
}

/**
 * Fallback de impresión directa
 */
export function ejecutarImpresionSegura(): boolean {
  try {
    window.print();
    return true;
  } catch (err) {
    console.warn(
      'La ventana de impresión fue bloqueada por el navegador. Usa el botón de descarga HTML/PDF.',
      err
    );
    return false;
  }
}
