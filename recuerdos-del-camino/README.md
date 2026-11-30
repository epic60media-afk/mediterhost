# Recuerdos del Camino

**Camina · Descubre · Colecciona**

Web app (instalable en el móvil) para peregrinos del Camino Francés entre **Sarria y Santiago**. Al llegar a cada lugar, el peregrino pulsa **«Recoger recuerdo»**, la web comprueba su ubicación en ese momento y le entrega una **carta coleccionable** con ilustración, fotos, historia, curiosidades y una recomendación local. Todo se guarda en su álbum **«Mi Camino»**.

- 7 lugares · 14 recuerdos (7 principales, 6 secundarios y la **Concha dorada**, que se gana sola al conseguir 5).
- En **español, inglés y gallego**.
- Funciona en PC y móvil, también con poca cobertura (las páginas ya vistas se guardan).
- Coste cero: todo funciona en tu Mac mini, sin servicios de pago.

---

## Índice

1. [Instalación en el Mac mini (una sola vez)](#1-instalación-en-el-mac-mini-una-sola-vez)
2. [Publicar el enlace con HTTPS (Tailscale Funnel)](#2-publicar-el-enlace-con-https-tailscale-funnel)
3. [Que el Mac no se duerma](#3-que-el-mac-no-se-duerma)
4. [Cómo entrar](#4-cómo-entrar)
5. [Crear usuarios](#5-crear-usuarios)
6. [Modo demo y guion de presentación (5 minutos)](#6-modo-demo-y-guion-de-presentación-5-minutos)
7. [Editar un hito o recuerdo](#7-editar-un-hito-o-recuerdo)
8. [Arrancar, parar, ver estado y actualizar](#8-arrancar-parar-ver-estado-y-actualizar)
9. [Copias de seguridad](#9-copias-de-seguridad)
10. [Si el enlace no carga](#10-si-el-enlace-no-carga)
11. [Privacidad](#11-privacidad)
12. [Para técnicos](#12-para-técnicos)

---

## 1. Instalación en el Mac mini (una sola vez)

Necesitas: el Mac mini con macOS, conexión a Internet y tu contraseña del Mac. Tarda unos 15 minutos.

**Paso 1 · Descarga el proyecto** (elige una opción):

- **Opción A · ZIP (la más sencilla):** descarga `recuerdos-del-camino.zip` en la carpeta **Descargas** y haz doble clic para descomprimirlo. Tendrás la carpeta `Descargas/recuerdos-del-camino`.
- **Opción B · Git:** abre **Terminal** (Aplicaciones › Utilidades › Terminal), pega esta línea y pulsa Intro:

  ```bash
  git clone -b claude/recuerdos-del-camino-mvp-wf4s6i https://github.com/epic60media-afk/mediterhost.git ~/Downloads/recuerdos-codigo
  ```

  > Si te pide instalar las «herramientas de línea de comandos», acepta, espera a que acaben y repite la línea.

**Paso 2 · Ejecuta el instalador.** Abre **Terminal** y pega la línea que corresponda (en Terminal, la carpeta Descargas se llama `~/Downloads`):

```bash
# Opción A (ZIP):
bash ~/Downloads/recuerdos-del-camino/instalar.command
# Opción B (Git):
bash ~/Downloads/recuerdos-codigo/recuerdos-del-camino/instalar.command
```

El instalador, paso a paso:

1. Comprueba macOS, el chip, las herramientas de Xcode, Homebrew y Node.js (instala Node 22 si falta).
   - Si falta **Homebrew**, te dirá la línea exacta que debes pegar tú (pide tu contraseña porque instala software en el sistema).
2. **Copia** (no mueve) el proyecto a su carpeta propia `~/SD-box/recuerdos-del-camino/`, independiente de tus otros proyectos. Si el código ya está dentro de una carpeta `SD-box`, se instala ahí mismo.
3. Instala las dependencias, crea la base de datos, carga los 14 recuerdos y crea los usuarios.
4. **Te muestra UNA SOLA VEZ las contraseñas** del administrador y de dos usuarios de prueba (`presentador`, con modo demo, y `peregrino`, sin modo demo). **Cópialas en un lugar seguro.** La del administrador también queda guardada en `~/SD-box/recuerdos-del-camino/.env.local`.
5. Compila la web y la deja arrancando sola cada vez que inicias sesión en el Mac (y se reinicia sola si falla).
6. Programa una copia de seguridad diaria (03:30).
7. Instala la app gratuita de **Tailscale** para el enlace público.

> Puedes volver a ejecutar el instalador cuando quieras: **no borra datos, ni usuarios, ni copias**.
> Si al hacer doble clic en un `.command` macOS dice que «no se puede abrir», haz **clic derecho › Abrir**, o ejecútalo en Terminal con `bash nombre.command`.

## 2. Publicar el enlace con HTTPS (Tailscale Funnel)

El HTTPS es obligatorio para que el móvil permita usar el GPS. Tailscale Funnel te da un enlace fijo y gratuito del tipo `https://nombre-del-mac.algo.ts.net`.

1. Abre la app **Tailscale** (icono en la barra de menús, arriba a la derecha) y pulsa **Log in**. Crea una cuenta gratuita si no tienes.
2. Haz doble clic en **`configurar-tailscale.command`** (en `~/SD-box/recuerdos-del-camino/`).
3. La primera vez, Tailscale mostrará un enlace para **habilitar HTTPS y Funnel** en tu cuenta: ábrelo, pulsa **Enable** y vuelve a la ventana.
4. Al terminar verás tu enlace: **`https://….ts.net`**. Es fijo y sobrevive a reinicios.
5. **Pruébalo en el móvil con datos móviles (sin Wi-Fi).** Debe aparecer la pantalla de acceso.

**Independiente de tus otros proyectos:** la web usa su propio puerto (3000, o uno libre entre 3101 y 3199 si otro proyecto ya usa el 3000; queda anotado en `.env.local`). Al publicarla, el script no toca lo que otros proyectos tengan ya en Tailscale: si el enlace principal está ocupado, usa el puerto público 8443 (o el 10000) y el enlace queda como `https://….ts.net:8443`. El enlace queda guardado en el archivo `.public-url` y lo muestra `ver-estado.command`.

**Para pasárselo a alguien:** crea un usuario para esa persona (apartado 5) y envíale el enlace con su usuario y contraseña. Lo abre en cualquier navegador, de Windows, Mac o móvil, sin instalar nada. El enlace funciona mientras el Mac mini esté encendido.

## 3. Que el Mac no se duerma

Ajustes del Sistema › **Energía**: activa «Evitar el reposo automático cuando la pantalla está apagada», «Despertar para acceso a la red» y «Arrancar automáticamente tras un corte de luz».

O en Terminal (te pedirá tu contraseña porque cambia un ajuste del sistema):

```bash
sudo pmset -a sleep 0 disksleep 0 womp 1 autorestart 1
```

Activa también el **inicio de sesión automático** de tu usuario (Ajustes › Usuarios y grupos) para que, tras un corte de luz, la web vuelva sola.

## 4. Cómo entrar

- Abre tu enlace `https://….ts.net` (o `http://localhost:3000` en el propio Mac).
- Usuario y contraseña. Sin ellos no se ve nada más que la pantalla de acceso, y la web no aparece en buscadores.
- Al primer acceso se sugiere cambiar la contraseña (Perfil › Cambiar contraseña).
- ¿Contraseña olvidada? El administrador la restablece en **Backoffice › Usuarios › Restablecer contraseña** (la nueva se muestra una sola vez).
- Tras **5 intentos fallidos**, la cuenta se bloquea 15 minutos (el admin puede desbloquearla antes).
- En el móvil, **añádela a la pantalla de inicio** (iPhone: Compartir › «Añadir a pantalla de inicio»; Android: menú ⋮ › «Instalar aplicación»).

## 5. Crear usuarios

**Desde la web (recomendado):** entra como admin › icono ⚙️ (arriba) › **Usuarios** › «Nuevo usuario». Elige nombre, idioma y si puede usar el modo demo. La contraseña inicial aparece **una sola vez**: cópiala y pásasela al peregrino.

Desde ahí también puedes **desactivar**, **restablecer contraseña**, **desbloquear** o cambiar el rol de cualquier usuario.

**Desde el Mac:** doble clic en **`crear-usuario.command`** y responde a las preguntas.

## 6. Modo demo y guion de presentación (5 minutos)

El modo demo permite enseñar todo el recorrido **sin estar en el Camino**. Solo lo ven los usuarios con el permiso «Puede usar modo demo» (por ejemplo `presentador` o el admin).

**Abrirlo (discreto, no sale en capturas normales):**
- mantén pulsado **2 segundos el logotipo** de arriba a la izquierda, **o**
- toca el pequeño icono ▷ del pie de página.

En el panel tienes:
- **Ubicación simulada:** cualquier lugar del Camino, «Fuera del Camino», «Señal regular» (enseña la segunda lectura del GPS) y «Señal pobre».
- **Escenarios de progreso:** Empezando (0), Primeras etapas, Mitad del Camino (4/7), Casi en Santiago (6/7) y Camino completado.
- **Reiniciar demo:** deja la cuenta como nueva. Las recogidas de la demo van marcadas como «demo» y **no cuentan en las métricas**.

**Guion sugerido:**

| Min. | Qué enseñar |
|---|---|
| 0:00 | Antes de empezar: entra como `presentador`, abre el panel y pulsa **Reiniciar demo**. Pantalla de acceso: logo y lema. |
| 0:30 | Portada: «Camina · Descubre · Colecciona», el **mapa ilustrado** de Sarria a Santiago y el **listado** (pestañas en móvil). |
| 1:15 | Toca un hito: vista previa con estado (recogido, disponible, por descubrir). Abre **El puente** bloqueado: adelanto, cómo conseguirlo y qué desbloquea. |
| 2:00 | Panel demo › Ubicación simulada: **Portomarín · El puente**. Pulsa **Recoger recuerdo de Portomarín**: la carta gira de gris a color con confeti. |
| 2:45 | Muestra el recuerdo: fotos con autoría, historia, curiosidades, «Un pueblo trasladado piedra a piedra» y recomendación. |
| 3:15 | Panel demo › **Mitad del Camino (4/7)**. Ve a **Mi Camino**: 9/14, etapas, categorías, la **Concha dorada** desbloqueada y las cartas pendientes en gris. |
| 3:45 | Panel demo › **Camino completado**: «Recuerdo de Santiago» con fechas, días caminando y el sello **Colección completada**. Pulsa **Compartir mi álbum**. |
| 4:20 | Errores amables: ubicación **Fuera del Camino** › «Estás a 25 km de Sarria». Cambia el idioma a **GL** y **EN**. |
| 4:45 | Backoffice (⚙️): cambiar el radio de un hito y desactivarlo; métricas y exportación CSV. Al acabar, **Reiniciar demo**. |

**Para producción:** edita `~/SD-box/recuerdos-del-camino/.env.local`, cambia `DEMO_MODE_ENABLED=true` por `DEMO_MODE_ENABLED=false` y ejecuta **`actualizar.command`**. El modo demo desaparece por completo (y las recogidas demo dejan de mostrarse).

## 7. Editar un hito o recuerdo

Backoffice (⚙️ arriba) › **Hitos y recuerdos**. En la lista puedes **Activar/Desactivar** (temporal), **Archivar** (lo oculta; nunca se borra) y **Duplicar**. Pulsa **Editar**:

1. **General:** número, categoría, rareza, localidad, nombre del lugar, ilustración.
2. **Ubicación:** toca el **mini-mapa** (arriba todo el Camino, abajo el detalle) o escribe latitud y longitud. Ajusta el **radio** con la barra y mira el círculo. Si estás en el sitio, pulsa **«Usar mi ubicación actual»**. Puedes añadir **puntos alternativos** (otras coordenadas válidas).
3. **Reglas:** estado, fechas de activación y caducidad, repetición (una vez / una al día / sin límite) y requisitos («tener N recuerdos antes»).
4. **Textos:** pestañas **Español / English / Galego** para título, historia, curiosidades (una por línea), contenido extra, quiz y recomendación.
5. **Fotos:** sube JPG/PNG (se optimizan solas a WebP), sustituye imágenes, edita autoría y licencia u oculta fotos.

Cada bloque tiene su botón **Guardar cambios**. **Textos de la web** cambia la portada, la bienvenida y «Cómo funciona». **Ajustes** cambia la precisión GPS exigida (50 m), la segunda lectura (100 m), la velocidad máxima (30 km/h) y los intentos por minuto (6).

**Métricas:** Backoffice › Resumen: usuarios activos, recogidas por hito, intentos rechazados por motivo y exportación **CSV** (se abre con cualquier hoja de cálculo).

## 8. Arrancar, parar, ver estado y actualizar

Todo en `~/SD-box/recuerdos-del-camino/` (doble clic):

| Script | Para qué |
|---|---|
| `arrancar.command` | Arranca la web (y la deja arrancando sola). |
| `parar.command` | La para (no volverá a arrancar sola hasta usar `arrancar`). |
| `ver-estado.command` | Comprueba web, arranque automático, copias, modo demo, Tailscale y muestra tu enlace. |
| `actualizar.command` | Hace una copia, recompila y reinicia. Úsalo tras cambiar `.env.local` o el código. |
| `crear-usuario.command` | Crea un usuario y muestra su contraseña. |
| `copia-ahora.command` | Copia de seguridad inmediata. |
| `configurar-tailscale.command` | Activa el enlace público HTTPS. |

**Instalar una versión nueva del código:** descarga la versión nueva (paso 1 de la instalación, en otra carpeta) y ejecuta su `instalar.command`. Copia el código nuevo encima, conserva datos, usuarios y copias, y recompila. Cada instalación o actualización queda guardada en un historial local (git) dentro de la carpeta.

Registros: `logs/app.log`, `logs/app-error.log`, `logs/build.log` y `logs/backup.log`.

## 9. Copias de seguridad

- Cada día a las **03:30** se copia la base de datos y las imágenes subidas a `~/SD-box/recuerdos-del-camino/backups/AAAA-MM-DD/` (también antes de cada `actualizar.command`).
- **Nunca se borran copias antiguas.** Tamaño orientativo: la base de datos ocupa ~0,3 MB con el catálogo y crece unos pocos KB por cada usuario activo; cada copia diaria del piloto ocupará **menos de 1 MB** más las fotos que subas (≤ 200 KB cada una). Un año de copias diarias rondará los **100-400 MB**. `ver-estado.command` te muestra el total.
- **Restaurar:** ejecuta `parar.command`, copia `backups/AAAA-MM-DD/recuerdos.db` sobre `data/recuerdos.db` (y la carpeta `uploads` sobre `data/uploads`) y ejecuta `arrancar.command`.

## 10. Si el enlace no carga

1. Ejecuta **`ver-estado.command`** y sigue lo que indique.
2. ¿La web no responde en el Mac? `arrancar.command`. Si sigue fallando, mira `logs/app-error.log` y prueba `actualizar.command`.
3. ¿Funciona en el Mac (`http://localhost:3000`) pero no fuera? Abre la app Tailscale y comprueba que estás conectado; luego `configurar-tailscale.command`.
4. ¿El Mac estaba dormido o se reinició? Revisa el apartado 3 (energía e inicio de sesión automático).
5. ¿El móvil no deja usar la ubicación? Tiene que ser el enlace **https**. En iPhone: Ajustes › Privacidad › Localización › Safari: «Al usar la app». En Android: candado junto a la dirección › Permisos › Ubicación.
6. ¿Puerto ocupado? Reinicia el Mac: todo arranca solo al iniciar sesión.

## 11. Privacidad

- La ubicación **solo** se pide al pulsar «Recoger recuerdo»; nunca al abrir la web ni en segundo plano.
- **No se guardan coordenadas** ni recorridos: solo usuario, recuerdo, fecha/hora y la calidad de la señal en tramos («buena»/«aceptable»). Las coordenadas se usan para validar y se descartan.
- Sin cookies de terceros, sin analítica externa, sin publicidad. Solo una cookie de sesión y otra de idioma.
- Conservación: **12 meses** desde la última actividad. Cada noche, tras la copia de seguridad, se borran solas las cuentas de peregrino inactivas más de 12 meses (con su historial) y los registros de intentos antiguos; las cuentas de administrador nunca se borran solas. El plazo se cambia con `RETENTION_DAYS` en `.env.local`.
- El administrador puede borrar a un peregrino y todo su historial si lo pide: Backoffice › Usuarios › «Borrar usuario e historial».
- Las copias de seguridad guardan datos antiguos (no se borran nunca solas): destrúyelas al terminar el piloto.
- Cada peregrino puede **borrar su cuenta e historial** desde Perfil.
- Las páginas **Privacidad** y **Créditos** están en los tres idiomas (pie de página).

## 12. Para técnicos

- **Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 · SQLite (`better-sqlite3`) + Drizzle ORM · `next-intl` (ES/EN/GL) · contraseñas con Argon2id · sesión en cookie `httpOnly` + `sameSite=lax` (+ `secure` en HTTPS) · PWA con service worker propio · mapa SVG ilustrado propio (sin servicios de mapas).
- **Comandos:** `npm run dev` · `npm run build` · `npm start` · `npm test` (Vitest, motor geográfico y colecciones) · `npm run test:e2e` (Playwright: iPhone 14 y escritorio 1440 px; requiere `npm run build` antes) · `npm run seed` (solo añade lo que falte) · `npm run seed -- --reset` (vacía y recarga el catálogo, pide confirmación) · `npm run setup` · `npm run backup` · `npm run purge` (borrado por inactividad).
- **Variables (`.env.local`):** `ADMIN_USERNAME`, `ADMIN_INITIAL_PASSWORD`, `SESSION_SECRET`, `DEMO_MODE_ENABLED`, `DATABASE_PATH`, `PORT` y, opcionales, `RETENTION_DAYS` (365 por defecto) y `COOKIE_SECURE` (`auto` por defecto: cookie `secure` cuando la petición llega por HTTPS a través del túnel).
- **Estructura:** `src/lib/geo/engine.ts` (validación: Haversine, precisión y doble lectura, fechas, requisitos, repetición, límite de intentos, viaje imposible, puntos alternativos) · `src/lib/collection/progress.ts` (progreso, insignias, resumen) · `src/app/api/collect` (validación en servidor) · `src/app/admin` (backoffice) · `src/content` (contenidos y fotos del seed) · `scripts/` (seed, instalación, copias, generación de logo, iconos e ilustraciones) · `scripts/mac/` (LaunchAgents y utilidades).
- **Contenidos:** redactados a partir de fuentes abiertas (Wikipedia en español, gallego e inglés, Wikidata y descripciones de Wikimedia Commons). Las fotos son de Wikimedia Commons con licencias CC0, CC BY o CC BY-SA, verificadas con la API (`extmetadata`); autoría y licencia se muestran bajo cada foto y en Créditos.
