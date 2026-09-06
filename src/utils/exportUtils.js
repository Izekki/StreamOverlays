import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import gifshot from 'gifshot';

// Opciones globales para evitar errores de CORS/SecurityError con Google Fonts externas en html-to-image
const exportOptions = {
  quality: 0.95,
  cacheBust: false,
  fontEmbedCSS: '', // Evita el SecurityError al intentar leer cssRules de fonts.googleapis.com
  filter: (_node) => {
    // Excluir elementos invisibles o scripts si los hubiera
    return true;
  }
};

/**
 * Captura un elemento del DOM y lo descarga como una imagen PNG de alta resolución (1920x1080)
 */
export async function exportElementToPng(element, filename = 'overlay.png') {
  if (!element) return;
  try {
    const dataUrl = await toPng(element, {
      ...exportOptions,
      pixelRatio: 1,
      style: {
        transform: 'scale(1)',
        transformOrigin: 'top left',
      }
    });
    saveAs(dataUrl, filename);
    return dataUrl;
  } catch (error) {
    console.error('Error al exportar PNG:', error);
    throw error;
  }
}

/**
 * Genera y descarga un GIF animado capturando fotogramas del elemento en tiempo real
 */
export async function exportElementToGif(element, filename = 'animated-overlay.gif', onProgress) {
  if (!element) return;
  
  const frames = [];
  const totalFrames = 15; // 15 fotogramas para bucle fluido
  const intervalMs = 150;  // 150ms entre fotogramas

  try {
    for (let i = 0; i < totalFrames; i++) {
      if (onProgress) onProgress(`Capturando fotograma ${i + 1}/${totalFrames}...`);
      
      const frameDataUrl = await toPng(element, {
        ...exportOptions,
        quality: 0.85,
        pixelRatio: 0.8,
      });
      frames.push(frameDataUrl);
      
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }

    if (onProgress) onProgress('Procesando y codificando GIF animado...');

    return new Promise((resolve, reject) => {
      gifshot.createGIF({
        images: frames,
        gifWidth: 960,
        gifHeight: 540,
        interval: intervalMs / 1000,
        numFrames: totalFrames,
        sampleInterval: 10,
        numWorkers: 2,
      }, (obj) => {
        if (!obj.error) {
          const gifDataUrl = obj.image;
          saveAs(gifDataUrl, filename);
          resolve(gifDataUrl);
        } else {
          console.error('Error en Gifshot:', obj.error);
          reject(new Error(obj.error));
        }
      });
    });
  } catch (err) {
    console.error('Error al generar GIF:', err);
    throw err;
  }
}

/**
 * Genera un archivo ZIP con todos los assets (PNG estáticos y GIFs animados) de todas las escenas
 */
export async function exportAllScenesZip(scenesMap, onProgress) {
  const zip = new JSZip();
  const folderPng = zip.folder('Overlays_PNG_Estaticos');
  const folderGif = zip.folder('Overlays_GIF_Animados');

  const sceneKeys = Object.keys(scenesMap);
  let step = 0;
  const totalSteps = sceneKeys.length;

  for (const sceneKey of sceneKeys) {
    step++;
    const { name, element, hasAnimation } = scenesMap[sceneKey];
    if (!element) continue;

    if (onProgress) {
      onProgress(`[${step}/${totalSteps}] Exportando ${name}...`);
    }

    // 1. Exportar versión PNG estática
    try {
      const pngDataUrl = await toPng(element, exportOptions);
      const base64Png = pngDataUrl.replace(/^data:image\/png;base64,/, "");
      folderPng.file(`${name}.png`, base64Png, { base64: true });
    } catch (e) {
      console.warn(`No se pudo exportar PNG de ${name}:`, e);
    }

    // 2. Si la escena es animada, generar la versión GIF animada
    if (hasAnimation) {
      try {
        const frames = [];
        const numFrames = 10;
        for (let f = 0; f < numFrames; f++) {
          const fDataUrl = await toPng(element, { ...exportOptions, quality: 0.8, pixelRatio: 0.7 });
          frames.push(fDataUrl);
          await new Promise((r) => setTimeout(r, 150));
        }

        await new Promise((resolve) => {
          gifshot.createGIF({
            images: frames,
            gifWidth: 800,
            gifHeight: 450,
            interval: 0.15,
            numFrames: numFrames,
          }, (obj) => {
            if (!obj.error) {
              const gifBase64 = obj.image.replace(/^data:image\/gif;base64,/, "");
              folderGif.file(`${name}_animado.gif`, gifBase64, { base64: true });
            }
            resolve();
          });
        });
      } catch (e) {
        console.warn(`No se pudo exportar GIF de ${name}:`, e);
      }
    }
  }

  if (onProgress) onProgress('Comprimiendo paquete ZIP completo...');
  
  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, 'ROLERO_Stream_Package.zip');
}
