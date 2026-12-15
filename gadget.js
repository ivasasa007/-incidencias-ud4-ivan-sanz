(() => {
  'use strict';

  const clave = 'ud5-gadget-accesibilidad';
  const base = { fuente: 'normal', texto: 'normal', color: 'normal', foco: false };
  const fuentes = ['normal', 'lexend', 'atkinson'];
  const tamanos = ['normal', '1', '2', '3'];
  const colores = ['normal', 'oscuro', 'contraste'];
  const raiz = document.documentElement;

  if (document.getElementById('ud5-a11y-panel')) return;

  // El gadget se monta fuera de main para conservar su posición y sus colores.
  const interfaz = document.createElement('div');
  interfaz.className = 'ud5-a11y';
  interfaz.innerHTML = `
    <button class="ud5-a11y__abrir" type="button" aria-label="Abrir opciones de accesibilidad"
            aria-expanded="false" aria-controls="ud5-a11y-panel">
      <span class="ud5-a11y__icono" aria-hidden="true">♿&#xfe0e;</span>
      <span class="ud5-a11y__indicador" aria-hidden="true" hidden></span>
    </button>
    <dialog id="ud5-a11y-panel" class="ud5-a11y__panel" role="dialog" aria-labelledby="ud5-a11y-titulo">
      <header class="ud5-a11y__cabecera">
        <h2 id="ud5-a11y-titulo" tabindex="-1">Accesibilidad</h2>
        <button class="ud5-a11y__cerrar" type="button" aria-label="Cerrar opciones de accesibilidad">×</button>
      </header>
      <form class="ud5-a11y__ajustes">
        <fieldset>
          <legend>Tipografía</legend>
          <div class="ud5-a11y__opciones ud5-a11y__opciones--fuente">
            <label><input type="radio" name="fuente" value="normal" checked> Predeterminada</label>
            <label><input type="radio" name="fuente" value="lexend"> Lexend</label>
            <label><input type="radio" name="fuente" value="atkinson"> Atkinson Hyperlegible</label>
          </div>
        </fieldset>
        <fieldset>
          <legend>Tamaño del texto</legend>
          <div class="ud5-a11y__opciones">
            <label><input type="radio" name="texto" value="normal" checked> 100 %</label>
            <label><input type="radio" name="texto" value="1"> 112,5 %</label>
            <label><input type="radio" name="texto" value="2"> 125 %</label>
            <label><input type="radio" name="texto" value="3"> 150 %</label>
          </div>
          <button type="button" class="ud5-a11y__restablecer-texto">Restablecer tamaño</button>
        </fieldset>
        <fieldset>
          <legend>Color y contraste</legend>
          <div class="ud5-a11y__opciones">
            <label><input type="radio" name="color" value="normal" checked> Normal</label>
            <label><input type="radio" name="color" value="oscuro"> Modo oscuro</label>
            <label><input type="radio" name="color" value="contraste"> Alto contraste</label>
          </div>
        </fieldset>
        <fieldset>
          <legend>Navegación</legend>
          <label class="ud5-a11y__ayuda"><input type="checkbox" name="foco"> Reforzar el foco del teclado</label>
        </fieldset>
      </form>
      <footer class="ud5-a11y__pie">
        <div class="ud5-a11y__estado" role="status" aria-atomic="true"></div>
        <button class="ud5-a11y__restablecer" type="button">Restablecer todo</button>
      </footer>
    </dialog>
  `;
  document.body.append(interfaz);

  const abrir = interfaz.querySelector('.ud5-a11y__abrir');
  const panel = interfaz.querySelector('dialog');
  const titulo = interfaz.querySelector('h2');
  const ajustes = interfaz.querySelector('form');
  const indicador = interfaz.querySelector('.ud5-a11y__indicador');
  const estado = interfaz.querySelector('.ud5-a11y__estado');
  let preferencias = { ...base };
  let fuentesSolicitadas = false;

  // Almacenamiento opcional: los ajustes funcionan durante la visita si está bloqueado.
  try {
    const guardadas = JSON.parse(localStorage.getItem(clave)) || {};
    preferencias = {
      fuente: fuentes.includes(guardadas.fuente) ? guardadas.fuente : base.fuente,
      texto: tamanos.includes(guardadas.texto) ? guardadas.texto : base.texto,
      color: colores.includes(guardadas.color) ? guardadas.color : base.color,
      foco: guardadas.foco === true
    };
  } catch {
    // Se mantienen los valores predeterminados.
  }

  function aplicarPreferencias() {
    if (preferencias.fuente !== 'normal' && !fuentesSolicitadas) {
      const enlace = document.createElement('link');
      enlace.rel = 'stylesheet';
      enlace.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Lexend:wght@400;500;600;700&display=swap';
      document.head.append(enlace);
      fuentesSolicitadas = true;
    }
    raiz.dataset.ud5Fuente = preferencias.fuente;
    raiz.dataset.ud5Texto = preferencias.texto;
    raiz.dataset.ud5Color = preferencias.color;
    raiz.classList.toggle('ud5-foco-reforzado', preferencias.foco);
    ajustes.elements.fuente.value = preferencias.fuente;
    ajustes.elements.texto.value = preferencias.texto;
    ajustes.elements.color.value = preferencias.color;
    ajustes.elements.foco.checked = preferencias.foco;
    indicador.hidden = Object.keys(base).every((ajuste) => preferencias[ajuste] === base[ajuste]);
  }

  function guardarPreferencias() {
    aplicarPreferencias();
    try {
      localStorage.setItem(clave, JSON.stringify(preferencias));
    } catch {
      // La preferencia sigue aplicada aunque el navegador impida guardarla.
    }
  }

  abrir.addEventListener('click', () => {
    estado.textContent = '';
    panel.showModal();
    abrir.setAttribute('aria-expanded', 'true');
    titulo.focus();
  });
  interfaz.querySelector('.ud5-a11y__cerrar').addEventListener('click', () => panel.close());
  // El diálogo nativo también se cierra con Escape y contiene la navegación con Tab.
  panel.addEventListener('close', () => {
    abrir.setAttribute('aria-expanded', 'false');
    abrir.focus();
  });

  ajustes.addEventListener('change', ({ target }) => {
    preferencias[target.name] = target.type === 'checkbox' ? target.checked : target.value;
    estado.textContent = '';
    guardarPreferencias();
  });

  interfaz.querySelector('.ud5-a11y__restablecer-texto').addEventListener('click', () => {
    preferencias.texto = base.texto;
    guardarPreferencias();
    estado.textContent = 'Tamaño del texto restablecido.';
  });
  interfaz.querySelector('.ud5-a11y__restablecer').addEventListener('click', () => {
    preferencias = { ...base };
    guardarPreferencias();
    estado.textContent = 'Todos los ajustes se han restablecido.';
  });

  aplicarPreferencias();
})();

