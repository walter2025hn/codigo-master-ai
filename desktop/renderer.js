const $ = (id) => document.getElementById(id);
let stream = null, recorder = null, chunks = [], outputFolder = '';
const status = (text) => $('status').textContent = text;

(async () => {
  outputFolder = await window.cmDesktop.getOutputFolder();
  $('details').textContent = 'Los archivos se guardan en: ' + outputFolder + '. Mantén abierta esta aplicación y la ventana del LIVE.';
})();

$('openLive').onclick = async () => {
  try { await window.cmDesktop.openLive($('url').value.trim()); status('Ventana del LIVE abierta. Espera a que cargue y luego inicia la grabación.'); }
  catch (e) { status(e.message || 'No se pudo abrir el LIVE.'); }
};
$('folder').onclick = () => window.cmDesktop.openOutputFolder();

$('start').onclick = async () => {
  try {
    // Electron resuelve la captura mediante el selector nativo/handler de escritorio.
    stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 60, max: 60 } }, audio: true });
    chunks = [];
    $('preview').srcObject = stream;
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus') ? 'video/webm;codecs=vp9,opus' : 'video/webm';
    recorder = new MediaRecorder(stream, { mimeType: mime });
    recorder.ondataavailable = (event) => { if (event.data && event.data.size) chunks.push(event.data); };
    recorder.onerror = (event) => status('Error de grabación: ' + (event.error?.message || 'desconocido'));
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'CodigoMaster-LIVE-' + new Date().toISOString().replace(/[:.]/g, '-') + '.webm';
      a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      status('Grabación detenida. Se descargó el archivo WebM; muévelo a la carpeta Videos/CodigoMasterAI si el navegador de la app lo solicita.');
      $('start').disabled = false; $('stop').disabled = true;
      if (stream) stream.getTracks().forEach(t => t.stop());
      stream = null;
    };
    recorder.start(1000);
    $('start').disabled = true; $('stop').disabled = false;
    status('GRABANDO. Puedes cerrar la web normal; no cierres esta aplicación ni la ventana del LIVE.');
  } catch (e) {
    status(e.name === 'NotAllowedError' ? 'No se concedió permiso de captura. Vuelve a intentarlo.' : 'No se pudo iniciar: ' + e.message);
  }
};
$('stop').onclick = () => { if (recorder && recorder.state !== 'inactive') recorder.stop(); };
