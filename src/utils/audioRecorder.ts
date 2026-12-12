// Utilidades para grabación de audio y análisis del micrófono en navegador
// Con tolerancia completa a fallos de permisos (Permission Denied), ausencia de hardware y modo simulado

export interface GrabacionResultado {
  audioBlob: Blob;
  audioBase64: string;
  audioMimeType: string;
  duracionSegundos: number;
  transcript?: string;
}

/**
 * Genera un Blob WAV silencioso válido en memoria para entornos donde
 * el micrófono no está permitido o no existe hardware de entrada.
 */
function generarWavSilencioso(duracionSegundos: number = 1): Blob {
  const sampleRate = 8000;
  const numChannels = 1;
  const bytesPerSample = 2;
  const duracionReal = Math.max(1, duracionSegundos);
  const totalSamples = sampleRate * duracionReal;
  const dataSize = totalSamples * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM sin compresión
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);

  return new Blob([buffer], { type: 'audio/wav' });
}

export class GestorGrabacionAudio {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private animFrameId: number | null = null;
  private simIntervalId: any = null;
  private startTime: number = 0;
  private recognition: any = null;

  public transcript: string = '';
  public esSimulado: boolean = false;
  public errorOriginal: any = null;

  async iniciar(
    onNivelVolumen?: (volumen: number) => void,
    onWaveformBands?: (bands: number[]) => void
  ): Promise<boolean> {
    this.startTime = Date.now();
    this.audioChunks = [];
    this.transcript = '';

    // Iniciar SpeechRecognition si está soportado en el navegador (Chrome, Edge, Safari)
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.lang = 'es-ES';
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.onresult = (event: any) => {
          let full = '';
          for (let i = 0; i < event.results.length; i++) {
            full += event.results[i][0].transcript + ' ';
          }
          this.transcript = full.trim();
        };
        this.recognition.onerror = () => {};
        this.recognition.start();
      }
    } catch {
      // SpeechRecognition opcional
    }

    // 1. Comprobar si el navegador soporta navigator.mediaDevices
    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.warn('El entorno actual no soporta navigator.mediaDevices. Activando audio simulado.');
      this.esSimulado = true;
      this.iniciarStreamSintetico(onNivelVolumen, onWaveformBands);
      return true;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      this.esSimulado = false;

      // Configurar analizador de volumen y ondas en tiempo real con micrófono real
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.audioContext = new AudioCtx();
          const source = this.audioContext.createMediaStreamSource(this.stream);
          this.analyser = this.audioContext.createAnalyser();
          this.analyser.fftSize = 128;
          source.connect(this.analyser);

          const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
          const medirVolumen = () => {
            if (!this.analyser) return;
            this.analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const promedio = sum / dataArray.length;
            const normalizado = Math.min(100, Math.round((promedio / 128) * 100));
            if (onNivelVolumen) {
              onNivelVolumen(normalizado);
            }
            if (onWaveformBands) {
              const bandsCount = 16;
              const step = Math.max(1, Math.floor(dataArray.length / bandsCount));
              const bands: number[] = [];
              for (let b = 0; b < bandsCount; b++) {
                let sliceSum = 0;
                for (let k = 0; k < step; k++) {
                  sliceSum += dataArray[Math.min(dataArray.length - 1, b * step + k)] || 0;
                }
                const avgBand = sliceSum / step;
                bands.push(Math.max(14, Math.min(100, Math.round((avgBand / 150) * 100))));
              }
              onWaveformBands(bands);
            }
            this.animFrameId = requestAnimationFrame(medirVolumen);
          };
          medirVolumen();
        }
      } catch (e) {
        console.warn('AudioContext no disponible para visualizador:', e);
      }

      this.configurarMediaRecorder();
      return true;
    } catch (err: any) {
      // Manejo seguro de "Permission denied", "NotFoundError" o restricciones de iframe
      console.warn('Acceso al micrófono no concedido o no disponible. Activando modo simulado:', err?.message || err);
      this.esSimulado = true;
      this.errorOriginal = err;
      this.iniciarStreamSintetico(onNivelVolumen, onWaveformBands);
      return true;
    }
  }

  private configurarMediaRecorder() {
    if (!this.stream || typeof MediaRecorder === 'undefined') return;

    const mimeTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', 'audio/wav', 'audio/mp4'];
    let selectedMime = '';
    for (const mime of mimeTypes) {
      if (MediaRecorder.isTypeSupported(mime)) {
        selectedMime = mime;
        break;
      }
    }

    try {
      const options = selectedMime ? { mimeType: selectedMime } : undefined;
      this.mediaRecorder = new MediaRecorder(this.stream, options);

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.start(250);
    } catch (e) {
      console.warn('MediaRecorder no se pudo inicializar directamente:', e);
    }
  }

  private iniciarStreamSintetico(
    onNivelVolumen?: (volumen: number) => void,
    onWaveformBands?: (bands: number[]) => void
  ) {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.audioContext = new AudioCtx();
        // Generar un stream de audio sintético mediante MediaStreamDestination (sin requerir permisos de hardware)
        const dest = this.audioContext.createMediaStreamDestination();
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, this.audioContext.currentTime);
        gain.gain.setValueAtTime(0.0001, this.audioContext.currentTime); // volumen prácticamente inaudible
        osc.connect(gain);
        gain.connect(dest);
        osc.start();

        this.stream = dest.stream;
        this.configurarMediaRecorder();
      }
    } catch (e) {
      console.warn('AudioContext sintético no soportado en este entorno:', e);
    }

    // Simular pulso suave de volumen y ondas de lectura para que el indicador visual se mueva amigablemente
    if (onNivelVolumen || onWaveformBands) {
      let tick = 0;
      this.simIntervalId = setInterval(() => {
        tick++;
        const base = 35 + Math.sin(tick * 0.4) * 15;
        const jitter = Math.random() * 10;
        const vol = Math.round(base + jitter);
        if (onNivelVolumen) onNivelVolumen(vol);
        if (onWaveformBands) {
          const bands = Array.from({ length: 16 }, (_, i) => {
            const wave = Math.sin(tick * 0.45 + i * 0.6) * 22 + 45;
            return Math.max(16, Math.min(95, Math.round(wave + Math.random() * 12)));
          });
          onWaveformBands(bands);
        }
      }, 150);
    }
  }

  detener(): Promise<GrabacionResultado> {
    return new Promise((resolve) => {
      const duracionSegundos = Math.max(1, Math.round((Date.now() - this.startTime) / 1000));
      const transcriptDetectado = this.transcript;

      if (this.recognition) {
        try {
          this.recognition.stop();
        } catch {}
      }

      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.onstop = async () => {
          try {
            const mimeType = this.mediaRecorder?.mimeType || 'audio/webm';
            let audioBlob: Blob;

            if (this.audioChunks.length > 0) {
              audioBlob = new Blob(this.audioChunks, { type: mimeType });
            } else {
              audioBlob = generarWavSilencioso(duracionSegundos);
            }
            // Privacidad RGPD-K: vaciar chunks inmediatamente de memoria tras construir el Blob efímero
            this.audioChunks = [];

            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = () => {
              const base64Data = (reader.result as string).split(',')[1] || '';
              this.limpiar();
              resolve({
                audioBlob,
                audioBase64: base64Data,
                audioMimeType: audioBlob.type || 'audio/wav',
                duracionSegundos,
                transcript: transcriptDetectado,
              });
            };
            reader.onerror = () => {
              this.limpiar();
              const wav = generarWavSilencioso(duracionSegundos);
              resolve({
                audioBlob: wav,
                audioBase64: '',
                audioMimeType: 'audio/wav',
                duracionSegundos,
                transcript: transcriptDetectado,
              });
            };
          } catch (e) {
            this.limpiar();
            const wav = generarWavSilencioso(duracionSegundos);
            resolve({
              audioBlob: wav,
              audioBase64: '',
              audioMimeType: 'audio/wav',
              duracionSegundos,
              transcript: transcriptDetectado,
            });
          }
        };

        try {
          this.mediaRecorder.stop();
        } catch {
          this.limpiar();
          const wav = generarWavSilencioso(duracionSegundos);
          resolve({
            audioBlob: wav,
            audioBase64: '',
            audioMimeType: 'audio/wav',
            duracionSegundos,
            transcript: transcriptDetectado,
          });
        }
      } else {
        // Si no había MediaRecorder o ya estaba inactivo, devolver WAV válido generado
        this.limpiar();
        const wav = generarWavSilencioso(duracionSegundos);
        const reader = new FileReader();
        reader.readAsDataURL(wav);
        reader.onloadend = () => {
          const base64Data = (reader.result as string).split(',')[1] || '';
          resolve({
            audioBlob: wav,
            audioBase64: base64Data,
            audioMimeType: 'audio/wav',
            duracionSegundos,
            transcript: transcriptDetectado,
          });
        };
        reader.onerror = () => {
          resolve({
            audioBlob: wav,
            audioBase64: '',
            audioMimeType: 'audio/wav',
            duracionSegundos,
            transcript: transcriptDetectado,
          });
        };
      }
    });
  }

  limpiar() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {}
      this.recognition = null;
    }
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.simIntervalId) {
      clearInterval(this.simIntervalId);
      this.simIntervalId = null;
    }
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
    if (this.stream) {
      try {
        this.stream.getTracks().forEach((track) => track.stop());
      } catch {}
      this.stream = null;
    }
    this.mediaRecorder = null;
    this.analyser = null;
  }

  async start(onNivelVolumen?: (volumen: number) => void): Promise<boolean> {
    return this.iniciar(onNivelVolumen);
  }

  async stop(): Promise<Blob> {
    const res = await this.detener();
    return res.audioBlob;
  }

  async stopResult(): Promise<GrabacionResultado> {
    return this.detener();
  }
}

// Clase exportada para compatibilidad de tipo y constructor
export class AudioRecorder extends GestorGrabacionAudio {}
