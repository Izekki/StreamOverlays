# 🎨 ROLERO - Stream Overlays System (16:9 & TikTok 9:16)

Sistema integral de overlays, escenas dinámicas y estudio interactivo para streaming multiplataforma (Twitch, YouTube, Facebook y TikTok Live Studio), optimizado para ejecutarse de forma 100% autónoma en OBS Studio mediante fuentes de navegador (CEF).

---

## 🌟 Características Principales

* **Resolución Dual Multiplataforma**:
  * **Horizontal 16:9 (1920x1080 Full HD)**: Para Twitch, YouTube y transmisiones de escritorio.
  * **Vertical 9:16 (1080x1920)**: Para TikTok Live Studio, YouTube Shorts e Instagram Live.
* **Escenas de Transmisión Completas**:
  * **Starting Soon (配信準備中)**: Mascota interactiva Rimuru (con máscara de Shizue), wordmark majestuoso gigante y física reactiva al clic.
  * **Just Chatting**: Marco de cámara 16:9 + chat en vivo integrado (Twitch / Streamlabs Socket API).
  * **Gameplay Overlay**: Ventana de juego 16:9 transparente + webcam 16:9 transparente + chat en directo y footer *NOW PLAYING*.
  * **Be Right Back (ちょっと休憩)**: Pantalla de receso con mascota Rimuru y olas decorativas SVG.
  * **Ending Stream (またね！)**: Agradecimiento final animado con enlaces a redes sociales.
  * **Intermission (インターバル)**: Pausa corta de transición.
  * **Alertas Live**: Sistema reactivo a eventos de Streamlabs (Follow, Sub, Raid, Host, Donación) con sintetizador de audio Web Audio API nativo.
  * **Webcam Frame**: Marco transparente aislado con retículas técnicas y placa de creador.
  * **VTuber Studio 2D**: Avatar reactivo al micrófono con análisis de frecuencias (lip-sync y apertura ocular).
* **Mascota Rimuru Interactiva**:
  * 4 paletas de color (Branding Lavanda, Pink Pastel, Cyan Accent, Original Anime).
  * 3 animaciones autónomas: Salto elástico, saludo con brazo extendido y derretimiento en charco plano.
  * Modos de frecuencia automática configurables para stream.
* **Extractor de URLs para OBS con 1-Clic**:
  * Generador instantáneo de URLs con parámetros de configuración para OBS Studio (`?scene=...&obs=true&aspect=...`).
* **Descarga de Recursos**:
  * Exportación directa a PNG de alta resolución, GIF animado y paquete completo ZIP.

---

## 🚀 Inicio Rápido

### Requisitos
* [Node.js](https://nodejs.org/) (v18+)
* [pnpm](https://pnpm.io/) (recomendado)

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/Izekki/StreamOverlays.git
cd StreamOverlays

# Instalar dependencias
pnpm install

# Configurar variables de entorno
cp .env.example .env

# Iniciar servidor de desarrollo
pnpm run dev
```

---

## 🔐 Configuración de Variables de Entorno

Copia el archivo `.env.example` a `.env` y configura tus credenciales:

```env
# Token de Streamlabs Socket API para alertas y chat en vivo
# Consíguelo en: https://streamlabs.com/dashboard#/settings/api-settings -> "API Tokens" -> "Socket API Token"
VITE_STREAMLABS_SOCKET_TOKEN=tu_token_aqui_de_streamlabs

# Nombre de tu canal de Twitch para el chat
VITE_TWITCH_CHANNEL=tu_canal_de_twitch
```

> [!IMPORTANT]
> El archivo `.env` se encuentra excluido en `.gitignore` para proteger tus claves y tokens de acceso. **Nunca subas tus tokens a repositorios públicos.**

---

## 📺 Integración en OBS Studio

No es necesario mantener ningún navegador abierto en Windows. OBS ejecuta cada escena a través de su motor Chromium interno.

1. En OBS, agrega una fuente de tipo **Navegador (Browser)**.
2. Ingresa la URL de tu aplicación (local o desplegada en Vercel/Netlify):
   * **Starting Soon (16:9)**: `https://tu-dominio.vercel.app/?scene=starting&obs=true` (1920 x 1080)
   * **Starting Soon (Vertical TikTok)**: `https://tu-dominio.vercel.app/?scene=starting&obs=true&aspect=vertical` (1080 x 1920)
   * **Gameplay (Vertical TikTok)**: `https://tu-dominio.vercel.app/?scene=gameplay&obs=true&aspect=vertical` (1080 x 1920)
   * **Alertas**: `https://tu-dominio.vercel.app/?scene=alerts&obs=true` (1920 x 1080)
3. En las propiedades de la fuente de OBS:
   * **Controlar audio vía OBS**: Opcional (el audio se sintetiza automáticamente).
   * **Apagar fuente cuando no sea visible**: Desmarcado (para mantener conexión de alertas y chat en segundo plano).

---

## 🛠️ Tecnologías

* [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
* [Tailwind CSS](https://tailwindcss.com/)
* [Framer Motion](https://www.framer.com/motion/)
* [Socket.io Client](https://socket.io/) (Streamlabs Socket API)
* [html2canvas](https://html2canvas.hertzen.com/) & [JSZip](https://stuk.github.io/jszip/)
* [Oxlint](https://oxc.rs/)
