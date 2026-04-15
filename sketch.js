/* ══════════════════════════════════════════════════════
   sketch.js — Neo Zodiac
   ──────────────────────────────────────────────────────
   QUÉ HACE ESTE ARCHIVO:
     Contiene TODA la lógica interactiva de la aplicación.
     No usa librerías externas (solo Canvas API nativo del navegador).
     Se carga al final del <body> en index.html para que el DOM
     ya esté construido cuando el script se ejecute.

   ESTRUCTURA GENERAL:
     1. ZODIAC_DATA       → Objeto con los 12 signos y sus datos
     2. COMPAT_TABLE      → Tabla de compatibilidad entre pares de signos
     3. Funciones aux     → scrollTo, showToast, getChineseZodiac
     4. selectSign()      → Actualiza el panel de detalle al elegir un signo
     5. handleBirthFormSubmit() → Procesa el formulario de fecha
     6. Modales           → openResultModal, closeResultModal, etc.
     7. Compatibilidad    → openCompatPicker, calcCompatibility, etc.
     8. initZodiacWheel() → Rueda animada con Canvas API (héroe)
     9. initConstellations() → Fondo de estrellas interactivo (formulario)
    10. DOMContentLoaded  → Arranque inicial de todas las animaciones

   PALETA DE COLORES (constantes visuales):
     Rojo lacado:   #C0392B (fondo) / #E05C4A (texto/borde)
     Oro imperial:  #F0C040 (acentos dorados)
     Tinta oscura:  #0D0500 / #150A02 (fondos de sección)
     Terracota:     #2E1810 / #1E0E05 (superficies de tarjetas)
     Jade:          #6BAE7E (tercer acento, métricas de comm)
     Marfil:        #FDF6E3 (texto principal claro)
══════════════════════════════════════════════════════ */


/* ══════════════════════════════════════════════════════
   1. BASE DE DATOS DEL ZODÍACO CHINO
   ──────────────────────────────────────────────────────
   Un objeto donde cada clave es el nombre del signo (en español).
   Cada signo tiene:
     emoji     → carácter emoji del animal
     desc      → descripción de personalidad
     colors    → array de colores de la suerte
     numbers   → array de números de la suerte
     baseYear  → primer año del ciclo (el ciclo es de 12 años)
     element   → uno de los 5 elementos chinos:
                 Agua · Madera · Fuego · Tierra · Metal
                 (cada elemento rige 2 signos consecutivos del ciclo)

   CICLO DE 12 AÑOS: el zodíaco chino se basa en el año lunar.
   Cada año le pertenece a un animal diferente en este orden fijo:
   Rata → Buey → Tigre → Conejo → Dragón → Serpiente →
   Caballo → Cabra → Mono → Gallo → Perro → Cerdo → (vuelve a Rata)

   FÓRMULA: para saber el signo de alguien nacido en el año Y:
     índice = (Y - 1900) % 12  →  posición en ZODIAC_ORDER
══════════════════════════════════════════════════════ */
const ZODIAC_DATA = {
  /* ── RATA (鼠, Shǔ) ──
     Años recientes: 1948, 1960, 1972, 1984, 1996, 2008, 2020
     Elemento: Agua  |  Polaridad: Yang
     Personalidad: Astuta, encantadora y muy trabajadora.
     Compatibilidad natural: Buey, Dragón, Mono */
  'Rata':      { emoji:'🐭', desc:'Inteligente, adaptable y con gran instinto de supervivencia. Líder nato que sabe cuándo actuar.',       colors:['Rojo','Azul'],        numbers:['2','3'],     baseYear:1924, element:'Agua'   },

  /* ── BUEY (牛, Niú) ──
     Años recientes: 1949, 1961, 1973, 1985, 1997, 2009, 2021
     Elemento: Tierra  |  Polaridad: Yin
     Personalidad: Perseverante, metódico, honesto.
     Compatibilidad natural: Rata, Serpiente, Gallo */
  'Buey':      { emoji:'🐂', desc:'Trabajador incansable, confiable y metódico. Su paciencia le abre todas las puertas.',                   colors:['Blanco','Amarillo'],   numbers:['1','4'],     baseYear:1925, element:'Tierra' },

  /* ── TIGRE (虎, Hǔ) ──
     Años recientes: 1950, 1962, 1974, 1986, 1998, 2010, 2022
     Elemento: Madera  |  Polaridad: Yang
     Personalidad: Valiente, impulsivo, protector.
     Compatibilidad natural: Caballo, Perro */
  'Tigre':     { emoji:'🐯', desc:'Valiente, impulsivo y magnético. Protege ferozmente a quienes ama.',                                     colors:['Naranja','Verde'],     numbers:['1','3','4'], baseYear:1926, element:'Madera' },

  /* ── CONEJO (兔, Tù) ──
     Años recientes: 1951, 1963, 1975, 1987, 1999, 2011, 2023
     Elemento: Madera  |  Polaridad: Yin
     Personalidad: Diplomático, sensible, artístico.
     Compatibilidad natural: Cabra, Cerdo, Perro */
  'Conejo':    { emoji:'🐰', desc:'Diplomático, sensible y con fino gusto estético. Tiene el don de la paz y la armonía.',                  colors:['Rosa','Morado'],       numbers:['3','4','9'], baseYear:1927, element:'Madera' },

  /* ── DRAGÓN (龍, Lóng) ──
     Años recientes: 1952, 1964, 1976, 1988, 2000, 2012, 2024
     Elemento: Tierra  |  Polaridad: Yang
     EL ÚNICO ANIMAL MÍTICO del zodíaco chino.
     Personalidad: Carismático, apasionado, ambicioso.
     Compatibilidad natural: Rata, Mono, Gallo */
  'Dragón':    { emoji:'🐉', desc:'El ser más poderoso del zodíaco. Carismático, apasionado y destinado a la grandeza.',                    colors:['Oro Imperial','Rojo'], numbers:['1','6','7'], baseYear:1928, element:'Tierra' },

  /* ── SERPIENTE (蛇, Shé) ──
     Años recientes: 1953, 1965, 1977, 1989, 2001, 2013, 2025
     Elemento: Fuego  |  Polaridad: Yin
     Personalidad: Intuitiva, misteriosa, filosófica.
     Compatibilidad natural: Buey, Gallo */
  'Serpiente': { emoji:'🐍', desc:'Sabia, intuitiva y misteriosa. Su inteligencia silenciosa conquista sin hacer ruido.',                   colors:['Negro','Rojo'],        numbers:['2','8','9'], baseYear:1929, element:'Fuego'  },

  /* ── CABALLO (马, Mǎ) ──
     Años recientes: 1954, 1966, 1978, 1990, 2002, 2014, 2026 ← AÑO ACTUAL
     Elemento: Fuego  |  Polaridad: Yang
     Personalidad: Enérgico, aventurero, independiente.
     Compatibilidad natural: Tigre, Cabra, Perro
     NOTA: 2026 es el Año del Caballo de Fuego, el más poderoso
           de los años del Caballo (solo ocurre cada 60 años). */
  'Caballo':   { emoji:'🐎', desc:'Enérgico, libre y aventurero. Su espíritu salvaje inspira a todos a su alrededor.',                      colors:['Amarillo','Verde'],    numbers:['2','3','7'], baseYear:1930, element:'Fuego'  },

  /* ── CABRA / OVEJA (羊, Yáng) ──
     Años recientes: 1955, 1967, 1979, 1991, 2003, 2015, 2027
     Elemento: Tierra  |  Polaridad: Yin
     Personalidad: Creativa, compasiva, soñadora.
     Compatibilidad natural: Conejo, Caballo, Cerdo */
  'Cabra':     { emoji:'🐐', desc:'Creativa, compasiva y soñadora. Su arte y sensibilidad tocan el alma de todos.',                         colors:['Verde','Rojo'],        numbers:['2','7'],     baseYear:1931, element:'Tierra' },

  /* ── MONO (猴, Hóu) ──
     Años recientes: 1956, 1968, 1980, 1992, 2004, 2016, 2028
     Elemento: Metal  |  Polaridad: Yang
     Personalidad: Ingenioso, curioso, versátil.
     Compatibilidad natural: Rata, Dragón */
  'Mono':      { emoji:'🐒', desc:'Curioso, ingenioso y lleno de humor. Su agilidad mental no tiene límites.',                              colors:['Dorado','Azul'],       numbers:['1','7','8'], baseYear:1932, element:'Metal'  },

  /* ── GALLO (鸡, Jī) ──
     Años recientes: 1957, 1969, 1981, 1993, 2005, 2017, 2029
     Elemento: Metal  |  Polaridad: Yin
     Personalidad: Puntual, perfeccionista, observador.
     Compatibilidad natural: Buey, Serpiente, Dragón */
  'Gallo':     { emoji:'🐓', desc:'Puntual, perfeccionista y muy directo. Su brillo natural llama la atención en cualquier lugar.',         colors:['Dorado','Rojo'],       numbers:['5','7','8'], baseYear:1933, element:'Metal'  },

  /* ── PERRO (狗, Gǒu) ──
     Años recientes: 1958, 1970, 1982, 1994, 2006, 2018, 2030
     Elemento: Tierra  |  Polaridad: Yang
     Personalidad: Leal, honesto, justo.
     Compatibilidad natural: Tigre, Conejo, Caballo */
  'Perro':     { emoji:'🐕', desc:'Leal, honesto y protector. Su corazón es tan grande como su sentido de justicia.',                       colors:['Verde','Rojo'],        numbers:['3','4','9'], baseYear:1934, element:'Tierra' },

  /* ── CERDO / JABALÍ (猪, Zhū) ──
     Años recientes: 1959, 1971, 1983, 1995, 2007, 2019, 2031
     Elemento: Agua  |  Polaridad: Yin
     Personalidad: Generoso, noble, bondadoso.
     Compatibilidad natural: Conejo, Cabra */
  'Cerdo':     { emoji:'🐷', desc:'Generoso, noble y con gran corazón. Su abundancia interior se comparte con el mundo.',                   colors:['Gris','Oro'],          numbers:['2','5','8'], baseYear:1935, element:'Agua'   },
};

/* ══════════════════════════════════════════════════════
   ORDEN OFICIAL DEL CICLO DE 12 AÑOS
   Posición 0 = Rata (base 1900).
   Se usa para:
     · Calcular el signo a partir de un año (getChineseZodiac)
     · Iterar en orden en el picker de compatibilidad
     · Dibujar los emoji en la rueda (initZodiacWheel)
══════════════════════════════════════════════════════ */
const ZODIAC_ORDER = ['Rata','Buey','Tigre','Conejo','Dragón','Serpiente','Caballo','Cabra','Mono','Gallo','Perro','Cerdo'];

/* ══════════════════════════════════════════════════════
   FRASES MOOD — "ERES [MOOD]"
   Se muestran en la sección de detalle del signo (#sign-detail).
   La frase aparece en el titular grande como subtítulo del nombre.
   Ejemplo: si el usuario elige Caballo, el titular dice
            "ERES  ESPÍRITU LIBRE"  (donde ESPÍRITU LIBRE es el mood).
══════════════════════════════════════════════════════ */
const ZODIAC_MOODS = {
  'Dragón':   'PURO FUEGO',      // Dragón: el animal más poderoso y temido
  'Tigre':    'FUERZA TOTAL',    // Tigre: valentía y magnetismo sin límites
  'Rata':     'MENTE ÁGIL',      // Rata: agilidad mental e inteligencia rápida
  'Buey':     'ROCA SÓLIDA',     // Buey: estabilidad, constancia y confianza
  'Conejo':   'PAZ INTERIOR',    // Conejo: armonía, sensibilidad y diplomacia
  'Serpiente':'SABIDURÍA PURA',  // Serpiente: intuición y filosofía profunda
  'Caballo':  'ESPÍRITU LIBRE',  // Caballo: independencia y aventura
  'Cabra':    'ALMA CREATIVA',   // Cabra: arte, compasión y sueños vívidos
  'Mono':     'GENIO PURO',      // Mono: ingenio y curiosidad desbordante
  'Gallo':    'LUZ PROPIA',      // Gallo: presencia, perfeccionismo y brillo
  'Perro':    'LEALTAD TOTAL',   // Perro: fidelidad y sentido de justicia
  'Cerdo':    'CORAZÓN NOBLE',   // Cerdo: generosidad y nobleza innata
};


/* ══════════════════════════════════════════════════════
   2. TABLA DE COMPATIBILIDAD
   ──────────────────────────────────────────────────────
   CÓMO FUNCIONA:
     La clave es "SignoA-SignoB" en orden de aparición en ZODIAC_ORDER.
     También se busca el par inverso "SignoB-SignoA" (ver getCompatData).
     Pares NO definidos usan una fórmula genérica basada en la
     distancia entre posiciones en el ciclo de 12 (ver getCompatData).

   CAMPOS DE CADA ENTRADA:
     pct     → porcentaje de compatibilidad global (0-100)
     title   → etiqueta del tipo de match (ej: "Almas Gemelas")
     desc    → descripción narrativa del match
     passion → % de pasión/intensidad romántica
     loyalty → % de lealtad y compromiso
     comm    → % de comunicación y entendimiento mutuo

   TEORÍA DE COMPATIBILIDAD CHINA:
     Los signos separados por 4 posiciones forman triángulos
     armónicos (San He): Rata-Dragón-Mono, Buey-Serpiente-Gallo,
     Tigre-Caballo-Perro, Conejo-Cabra-Cerdo.
     Los signos opuestos (6 posiciones de distancia) son
     frecuentemente conflictivos (Chong): Rata-Caballo, Buey-Cabra, etc.
══════════════════════════════════════════════════════ */
const COMPAT_TABLE = {
  /* ── San He: Rata, Dragón, Mono — Triángulo del Poder ── */
  'Rata-Buey':        { pct:95, title:'Almas Gemelas',      desc:'La Rata y el Buey se complementan de manera perfecta: uno aporta vivacidad, el otro estabilidad. Una unión destinada a durar.',     passion:90, loyalty:98, comm:85 },
  'Rata-Dragón':      { pct:88, title:'Duo de Poder',       desc:'Dos espíritus ambiciosos que se impulsan mutuamente hacia la cima. La energía entre ellos es magnética y difícil de ignorar.',       passion:92, loyalty:80, comm:85 },
  'Rata-Mono':        { pct:85, title:'Alianza Ingeniosa',  desc:'La Rata y el Mono comparten una mente brillante y un amor por la aventura. Su química intelectual los convierte en un equipo imparable.', passion:80, loyalty:82, comm:90 },

  /* ── San He: Tigre, Caballo, Perro — Triángulo del Fuego ── */
  'Tigre-Caballo':    { pct:90, title:'Espíritus Libres',   desc:'El Tigre y el Caballo comparten el mismo fuego interior. Juntos son indomables, llenos de pasión y siempre en busca de nuevos horizontes.', passion:95, loyalty:80, comm:82 },
  'Tigre-Perro':      { pct:87, title:'Guardianes Leales',  desc:'El Tigre pone la valentía y el Perro la lealtad. Una combinación noble y profunda que resiste cualquier tormenta cósmica.',           passion:85, loyalty:95, comm:78 },

  /* ── San He: Conejo, Cabra, Cerdo — Triángulo de la Armonía ── */
  'Conejo-Cabra':     { pct:92, title:'Armonía Total',      desc:'Dos almas sensibles y creadoras que se entienden sin palabras. Su convivencia es un poema de paz y belleza compartida.',               passion:80, loyalty:88, comm:95 },

  /* ── San He: Dragón, Mono — continuación del triángulo ── */
  'Dragón-Mono':      { pct:88, title:'Fuego y Astucia',    desc:'El Dragón da visión y el Mono la estrategia. Juntos no hay obstáculo que no puedan superar con estilo e inteligencia.',               passion:85, loyalty:80, comm:88 },

  /* ── San He: Buey, Serpiente, Gallo — Triángulo de la Mente ── */
  'Serpiente-Gallo':  { pct:86, title:'Mente Maestra',      desc:'Dos perfeccionistas que se aprecian mutuamente. Su unión es elegante, profunda y llena de conversaciones que iluminan el alma.',        passion:78, loyalty:85, comm:92 },
  'Buey-Serpiente':   { pct:84, title:'Pacto Ancestral',    desc:'El Buey y la Serpiente se entienden en silencio. Comparten disciplina, profundidad y una lealtad inquebrantable al paso del tiempo.',   passion:75, loyalty:92, comm:80 },

  /* ── Pares del Triángulo del Fuego (Tigre-Caballo-Perro) ── */
  'Caballo-Tigre':    { pct:90, title:'Espíritus Libres',   desc:'El Caballo y el Tigre comparten el mismo fuego interior. Juntos son indomables, llenos de pasión y aventura.',                         passion:95, loyalty:80, comm:82 },
  'Caballo-Cabra':    { pct:83, title:'Sueños al Galope',   desc:'El Caballo aporta la energía y la Cabra la creatividad. Juntos construyen un mundo lleno de color, movimiento y libertad.',            passion:82, loyalty:78, comm:85 },

  /* ── Pares del Triángulo de la Armonía ── */
  'Cabra-Cerdo':      { pct:85, title:'Corazones Nobles',   desc:'Dos espíritus generosos y sensibles que se nutren mutuamente. Su amor es tierno, constante y lleno de gratitud compartida.',           passion:78, loyalty:88, comm:84 },
  'Cerdo-Conejo':     { pct:85, title:'Corazones Bondadosos',desc:'Dos almas bondadosas que crean un hogar lleno de calidez y afecto. Su unión es un refugio contra cualquier tormenta.',               passion:78, loyalty:88, comm:84 },
};

/* ══════════════════════════════════════════════════════
   getCompatData(nameA, nameB) — RESOLUTOR DE COMPATIBILIDAD
   ──────────────────────────────────────────────────────
   Busca primero el par directo "A-B", luego el inverso "B-A".
   Si no existe ninguno, calcula valores genéricos con esta lógica:
     diff = distancia entre posiciones en el ciclo (0-6)
     pct base:
       diff=0  → 78% (mismo signo, compatible pero monótono)
       diff≤3  → 70 + diff*4  (signos cercanos, energía similar)
       diff≤6  → 60 + diff*3  (signos medios, diferencias complementarias)
       diff>6  → 55 + (12-diff)*3  (signos lejanos, muy distintos)
   Las métricas individuales (passion/loyalty/comm) varían ±5% del pct.
══════════════════════════════════════════════════════ */
function getCompatData(nameA, nameB) {
  /* Busca el par en la tabla (orden directo e inverso) */
  const key1 = `${nameA}-${nameB}`;
  const key2 = `${nameB}-${nameA}`;
  if (COMPAT_TABLE[key1]) return COMPAT_TABLE[key1];
  if (COMPAT_TABLE[key2]) return COMPAT_TABLE[key2];

  /* Si no está definido, calcular genéricamente */
  const idxA = ZODIAC_ORDER.indexOf(nameA);
  const idxB = ZODIAC_ORDER.indexOf(nameB);
  const diff  = Math.abs(idxA - idxB); // distancia en el ciclo (0-11)
  const pct   = diff === 0 ? 78 :
                diff <= 3  ? 70 + diff * 4 :
                diff <= 6  ? 60 + diff * 3 :
                             55 + (12 - diff) * 3;
  /* clamp: mantiene el valor entre 50 y 95 */
  const clamp = v => Math.min(95, Math.max(50, v));
  return {
    pct:     clamp(pct),
    title:   'Conexión Cósmica',
    desc:    `${nameA} y ${nameB} trazan caminos distintos en el universo, pero las estrellas siempre encuentran la manera de unir lo opuesto en una danza armoniosa.`,
    passion: clamp(pct + 5),  // pasión ligeramente mayor al pct global
    loyalty: clamp(pct - 5),  // lealtad ligeramente menor
    comm:    clamp(pct),      // comunicación igual al pct global
  };
}


/* ══════════════════════════════════════════════════════
   3. FUNCIONES AUXILIARES
══════════════════════════════════════════════════════ */

/* getChineseZodiac(year) ─────────────────────────────
   Calcula el signo zodíaco chino para un año dado.
   El ciclo ancla en 1900 (año de la Rata).
   Para años anteriores a 1900 el módulo puede dar negativo,
   por eso se suma 12 antes del módulo final si sale < 0.
   Ejemplo: 1990 → (1990-1900)%12 = 6 → ZODIAC_ORDER[6] = Caballo ✔
            2024 → (2024-1900)%12 = 4 → ZODIAC_ORDER[4] = Dragón ✔ */
function getChineseZodiac(year) {
  const index = (year - 1900) % 12;
  return ZODIAC_ORDER[index < 0 ? index + 12 : index];
}

/* smoothScroll(id) ──────────────────────────────────
   Hace scroll suave hasta el elemento con id dado.
   scroll-mt-24 en el CSS de las secciones compensa el nav fijo. */
function smoothScroll(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* scrollTo(hash) ────────────────────────────────────
   Alias para los onclick del <nav> que usan "#id" como string.
   Ejemplo: onclick="scrollTo('#birth-data-form')"
   Llama a smoothScroll quitando el "#". */
function scrollTo(hash) {
  smoothScroll(hash.replace('#', ''));
}

/* showToast(message) ────────────────────────────────
   Muestra una notificación flotante en la esquina inferior derecha.
   El elemento #toast está siempre en el DOM (al final del body).
   CSS en styles.css:
     Estado inicial: translateY(20px) + opacity:0 (invisible, desplazado)
     Clase .show:    translateY(0)    + opacity:1 (visible)
   Flujo: agrega .show → espera 3s → quita .show (CSS anima la salida). */
function showToast(message) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-message').textContent = message;
  toast.classList.add('show');    // activa la transición de entrada
  setTimeout(() => toast.classList.remove('show'), 3000); // sale a los 3s
}


/* ══════════════════════════════════════════════════════
   4. SELECCIÓN DE SIGNO ZODIACAL
   ──────────────────────────────────────────────────────
   Disparado por el onclick de cada tarjeta en el grid (#zodiac-grid).
   Recibe todos los datos del signo como parámetros (hardcodeados en
   el onclick del HTML para evitar re-lookups al ZODIAC_DATA).

   FLUJO:
     1. Quita .active de TODAS las tarjetas (reset visual)
     2. Añade .active solo a la tarjeta del signo elegido
        (la CSS de .active: borde rojo + escala + fondo translúcido)
     3. Actualiza todos los elementos #detail-* con los datos del signo
     4. Hace scroll suave a la sección #sign-detail
     5. Muestra toast de confirmación
══════════════════════════════════════════════════════ */
function selectSign(name, emoji, desc, colors, numbers, baseYear) {
  /* Paso 1-2: Reset y nueva selección de tarjeta activa */
  document.querySelectorAll('.zodiac-card').forEach(card => {
    card.classList.remove('active');
    card.style.transform = ''; // reset cualquier transform inline previo
  });
  document.querySelectorAll('.zodiac-card').forEach(card => {
    /* Busca la tarjeta comparando el texto del último <span> (nombre) */
    const label = card.querySelector('span:last-child');
    if (label && label.textContent.trim().toLowerCase() === name.toLowerCase()) {
      card.classList.add('active'); // CSS: borde rojo + scale(1.05) + fondo
    }
  });

  /* Paso 3: Inyectar datos en la sección #sign-detail */
  document.getElementById('detail-subtitle').textContent    = `El ${name}: ${desc.split('.')[0]}.`;
  document.getElementById('detail-description').textContent = desc;
  document.getElementById('detail-color').textContent       = colors.join(' · ');
  document.getElementById('detail-numbers').textContent     = numbers.join(', ');
  document.getElementById('detail-mood').textContent        = `${name} ${emoji}`;
  /* ZODIAC_MOODS[name]: la frase corta que va en el h2 grande */
  document.getElementById('detail-element').textContent     = ZODIAC_MOODS[name] || name.toUpperCase();
  document.getElementById('detail-emoji-display').textContent = emoji;
  document.getElementById('detail-sign-name').textContent     = name.toUpperCase();

  /* Paso 4-5 */
  smoothScroll('sign-detail');
  showToast(`${emoji} Has seleccionado: ${name}`);
}


/* ══════════════════════════════════════════════════════
   5. FORMULARIO DE FECHA DE NACIMIENTO
   ──────────────────────────────────────────────────────
   Disparado por onsubmit del <form id="birth-form">.
   FLUJO:
     1. Previene el envío nativo del formulario
     2. Extrae el año de la fecha (formato ISO: YYYY-MM-DD)
     3. Muestra estado de carga en el botón (spinner CSS)
     4. Después de 1.2s (simulación de "cálculo cósmico"):
        a. Determina el signo con getChineseZodiac(year)
        b. Rellena el modal #result-modal con los datos
        c. Abre el modal
        d. Llama a selectSign() para actualizar la sección de detalle
══════════════════════════════════════════════════════ */
function handleBirthFormSubmit(event) {
  event.preventDefault(); // evita que el form recargue la página

  const dateInput = document.getElementById('birth-date').value; // "YYYY-MM-DD"
  const place     = document.getElementById('birth-place').value;

  /* Validación: el campo fecha es required pero se comprueba de nuevo */
  if (!dateInput) {
    showToast('⚠️ Por favor ingresa tu fecha de nacimiento');
    return;
  }

  const year    = parseInt(dateInput.split('-')[0]); // extrae solo el año
  const btn     = document.getElementById('calc-btn');
  const btnText = document.getElementById('calc-btn-text');
  const btnIcon = document.getElementById('calc-btn-icon');

  /* Estado de carga: reemplaza el ícono "bolt" con un spinner CSS
     El spinner está definido en styles.css (@keyframes spin) */
  btnText.textContent = 'CALCULANDO...';
  btnIcon.innerHTML   = '<div class="spinner"></div>'; // spinner CSS
  btn.disabled = true; // evita doble envío

  /* Simula 1.2s de procesamiento astral */
  setTimeout(() => {
    /* Restaurar el botón a su estado normal */
    btnText.textContent = 'CALCULAR MI SIGNO';
    btnIcon.textContent = 'bolt'; // ícono Material Symbols
    btn.disabled = false;

    const signName = getChineseZodiac(year);   // "Caballo", "Rata", etc.
    const signData = ZODIAC_DATA[signName];    // objeto del signo

    if (!signData) {
      showToast('❌ Error al calcular tu signo. Verifica la fecha.');
      return;
    }

    /* Rellenar el modal de resultado con los datos del signo */
    document.getElementById('modal-emoji').textContent       = signData.emoji;
    document.getElementById('modal-year-badge').textContent  = `Año del ${signName}`;
    document.getElementById('modal-title').textContent       = `¡Eres el ${signName}!`;
    document.getElementById('modal-description').textContent =
      `Naciste en ${year} en ${place || 'el cosmos'}. ${signData.desc}`;
    document.getElementById('modal-color').textContent   = signData.colors.join(' · ');
    document.getElementById('modal-numbers').textContent = signData.numbers.join(', ');

    openResultModal(); // muestra el modal con fade-in (clase .visible + CSS)
    /* También actualiza la sección de detalle y la tarjeta activa */
    selectSign(signName, signData.emoji, signData.desc, signData.colors, signData.numbers, signData.baseYear);
  }, 1200);
}


/* ══════════════════════════════════════════════════════
   6. MODALES
   ──────────────────────────────────────────────────────
   Hay dos modales principales:
     #result-modal → muestra el signo calculado
     #login-modal  → formulario de inicio de sesión

   DIFERENCIA DE IMPLEMENTACIÓN:
     result-modal usa la clase CSS .visible (definida en styles.css)
       que hace opacity:1 + pointer-events:all
     login-modal usa style inline directamente (transición inline)
     Ambos bloquean el scroll del body mientras están abiertos.
══════════════════════════════════════════════════════ */

/* Abre el modal de resultado añadiendo la clase .visible */
function openResultModal() {
  document.getElementById('result-modal').classList.add('visible');
  document.body.style.overflow = 'hidden'; // bloquea scroll del fondo
}

/* Cierra el modal de resultado quitando la clase .visible */
function closeResultModal() {
  document.getElementById('result-modal').classList.remove('visible');
  document.body.style.overflow = ''; // restaura el scroll
}

/* Abre el modal de login con estilo inline (transición definida en HTML) */
function openLoginModal() {
  const m = document.getElementById('login-modal');
  m.style.opacity       = '1';
  m.style.pointerEvents = 'all';
  document.body.style.overflow = 'hidden';
}

/* Cierra el modal de login */
function closeLoginModal() {
  const m = document.getElementById('login-modal');
  m.style.opacity       = '0';
  m.style.pointerEvents = 'none';
  document.body.style.overflow = '';
}

/* handleLogin(event) ────────────────────────────────
   Procesa el formulario de login (actualmente solo simulado).
   Cierra el modal y muestra un toast de bienvenida usando
   la parte local del email (antes del @). */
function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value;
  closeLoginModal();
  showToast(`🚀 Bienvenido al cosmos, ${email.split('@')[0]}!`);
}

/* shareResult() ─────────────────────────────────────
   Usa la Web Share API nativa si está disponible (móviles).
   Si no está disponible (escritorio), copia el texto al portapapeles. */
function shareResult() {
  const text = `${document.getElementById('modal-title').textContent} Descubrí mi signo en Neo Zodiac 🌟`;
  if (navigator.share) {
    navigator.share({ title:'Neo Zodiac', text, url:window.location.href })
      .then(()  => showToast('✅ ¡Compartido exitosamente!'))
      .catch(()  => copyToClipboard(text)); // fallback si el usuario cancela
  } else {
    copyToClipboard(text); // escritorio: copia al portapapeles
  }
}

/* copyToClipboard(text) ─────────────────────────────
   API moderna de portapapeles (asíncrona, requiere HTTPS o localhost).
   Fallback con toast de error si el navegador deniega el permiso. */
function copyToClipboard(text) {
  navigator.clipboard.writeText(text)
    .then(() => showToast('📋 ¡Texto copiado al portapapeles!'))
    .catch(()  => showToast('🔗 Comparte el link manualmente'));
}

/* claimReward(btn) ──────────────────────────────────
   Daily Quest: anima la barra de progreso al 100% y desactiva el botón.
   La barra usa una variable CSS --target-width y la animación
   @keyframes progressFill (styles.css) para animar suavemente.
   btn.disabled previene reclamaciones dobles. */
function claimReward(btn) {
  if (btn.disabled) return; // ya fue reclamado
  btn.disabled          = true;
  btn.textContent       = '✅ RECLAMADO';
  btn.style.opacity     = '0.7';
  btn.style.cursor      = 'not-allowed';
  const bar = document.getElementById('quest-progress-bar');
  /* Actualiza la variable CSS que usa @keyframes progressFill */
  bar.style.setProperty('--target-width', '100%');
  bar.style.width      = '100%';
  bar.style.transition = 'width 1s ease'; // transición manual de cierre
  document.getElementById('quest-pct').textContent = '100';
  showToast('🏆 ¡Fragmento de oro astral obtenido! +150 XP');
}


/* ══════════════════════════════════════════════════════
   7. COMPATIBILIDAD CÓSMICA
   ──────────────────────────────────────────────────────
   Estado interno de la sección de compatibilidad:
     compatSlot  → qué tarjeta está siendo editada (1 o 2)
     compatSigns → objeto con el signo elegido para cada slot
                   Defaults: slot 1 = Caballo, slot 2 = Dragón
══════════════════════════════════════════════════════ */
let compatSlot  = 1;
let compatSigns = { 1: 'Caballo', 2: 'Dragón' };

/* openCompatPicker(slot) ────────────────────────────
   Abre el popup selector de signos para la tarjeta indicada (1 o 2).
   Genera dinámicamente una cuadrícula de 12 botones (uno por signo)
   con el emoji, nombre y elemento de cada animal.
   El signo actualmente seleccionado en ese slot se marca con borde rojo. */
function openCompatPicker(slot) {
  compatSlot = slot; // recuerda qué slot se está editando
  const grid = document.getElementById('compat-picker-grid');
  grid.innerHTML = ''; // limpiar grid anterior

  /* Generar un botón por cada signo del zodíaco */
  ZODIAC_ORDER.forEach(name => {
    const data = ZODIAC_DATA[name];
    const btn  = document.createElement('button');
    btn.className = 'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center';
    /* Resalta el signo que ya está seleccionado en este slot */
    btn.style.cssText = `background:#2E1810; border-color:${compatSigns[slot] === name ? '#E05C4A' : 'rgba(122,74,42,0.4)'};`;
    btn.innerHTML = `
      <span class="text-3xl">${data.emoji}</span>
      <span class="font-headline font-bold uppercase text-xs tracking-widest text-on-surface">${name}</span>
      <span class="text-[10px] text-on-surface-variant">${data.element}</span>`;
    /* Al elegir un signo: actualiza el slot y cierra el picker */
    btn.addEventListener('click', () => {
      compatSigns[slot] = name;       // guarda el nuevo signo en el estado
      updateCompatCard(slot, name);   // actualiza la tarjeta visualmente
      closeCompatPicker();
    });
    grid.appendChild(btn);
  });

  /* Mostrar el picker (display:none → display:flex) */
  const picker = document.getElementById('compat-picker');
  picker.style.display = 'flex';
  document.body.style.overflow = 'hidden'; // bloquea scroll del fondo
}

/* closeCompatPicker() ───────────────────────────────
   Cierra el popup selector sin cambiar el signo seleccionado. */
function closeCompatPicker() {
  document.getElementById('compat-picker').style.display = 'none';
  document.body.style.overflow = '';
}

/* updateCompatCard(slot, name) ──────────────────────
   Actualiza visualmente la tarjeta del slot (1 o 2) con el nuevo signo.
   Cambia el emoji y el texto de elemento. El nombre se actualiza aparte.
   Los IDs: compat-icon-1, compat-name-1, compat-element-1 (y con -2). */
function updateCompatCard(slot, name) {
  const data = ZODIAC_DATA[name];
  document.getElementById(`compat-icon-${slot}`).innerHTML =
    `<span class="text-5xl">${data.emoji}</span>`;
  document.getElementById(`compat-name-${slot}`).textContent    = name;
  document.getElementById(`compat-element-${slot}`).textContent = `Elemento ${data.element}`;
}

/* calcCompatibility() ───────────────────────────────
   Lee los dos signos de compatSigns, calcula el resultado con
   getCompatData(), y actualiza todos los elementos del panel:
     · #compat-pct-label   → "85% Match"
     · #compat-title-label → título del tipo de match
     · #compat-desc-label  → descripción narrativa
     · #compat-circle      → arco SVG animado (stroke-dashoffset)
     · barras de pasión, lealtad y comunicación

   MATEMÁTICA DEL CÍRCULO SVG:
     radio r=40 → circunferencia = 2π×40 ≈ 251 (stroke-dasharray="251")
     stroke-dashoffset = 251 - (251 × pct/100)
     dashoffset=0   → arco completo (100%)
     dashoffset=251 → arco vacío (0%) */
function calcCompatibility() {
  const nameA = compatSigns[1];
  const nameB = compatSigns[2];

  /* No tiene sentido comparar un signo consigo mismo */
  if (nameA === nameB) {
    showToast('⚠️ Elige dos signos diferentes para calcular el match');
    return;
  }

  const result  = getCompatData(nameA, nameB);
  const panel   = document.getElementById('compat-result');

  /* Revelar el panel con fade-in si estaba oculto */
  panel.style.display = 'block';
  panel.style.opacity = '0';
  panel.style.transition = 'opacity 0.4s ease';
  requestAnimationFrame(() => { panel.style.opacity = '1'; });

  /* Actualizar textos del panel */
  document.getElementById('compat-pct-label').textContent   = `${result.pct}% Match`;
  document.getElementById('compat-title-label').textContent = result.title;
  document.getElementById('compat-desc-label').textContent  = result.desc;

  /* Actualizar el arco SVG de progreso circular
     circumference = 2π×40 ≈ 251  */
  const offset = 251 - (251 * result.pct / 100);
  document.getElementById('compat-circle').style.strokeDashoffset = offset;

  /* Actualizar barras de métricas con pequeño delay para animación */
  setTimeout(() => {
    setMetric('passion', result.passion); // barra roja
    setMetric('loyalty', result.loyalty); // barra dorada
    setMetric('comm',    result.comm);    // barra jade
  }, 200);

  /* Scroll al panel de resultados y toast de confirmación */
  setTimeout(() => smoothScroll('compat-result'), 100);
  showToast(`✨ Match calculado: ${nameA} + ${nameB}`);
}

/* setMetric(key, value) ─────────────────────────────
   Helper para actualizar una barra de métrica y su etiqueta %.
   key puede ser: 'passion' | 'loyalty' | 'comm'
   Actualiza: compat-{key}-bar (width %) y compat-{key}-pct (texto). */
function setMetric(key, value) {
  const bar = document.getElementById(`compat-${key}-bar`);
  const pct = document.getElementById(`compat-${key}-pct`);
  if (bar) bar.style.width = `${value}%`;   // anima via CSS transition:0.7s
  if (pct) pct.textContent = `${value}%`;
}


/* ══════════════════════════════════════════════════════
   8. RUEDA ZODIACAL — Canvas API nativo
   ──────────────────────────────────────────────────────
   Dibujada en el <div id="p5-wheel-container"> del hero.
   Técnica: requestAnimationFrame loop (60fps).

   ELEMENTOS QUE DIBUJA (por orden de capas):
     1. Fondo oscuro (#0D0500 semitransparente)
     2. Estrellas parpadeantes (array de puntos aleatorios)
     3. Anillo exterior punteado dorado (rota lentamente opuesto)
     4. Anillo interior punteado rojo (rota lentamente en sentido)
     5. Anillo principal (borde del círculo zodiacal)
     6. Líneas radiales doradas (una por signo, muy sutiles)
     7. 12 nodos de signos con emoji (el Caballo destacado)
     8. Etiquetas de nombre al hacer hover (rectángulo redondeado)
     9. Orbe central pulsante (gradiente rojo→dorado con glow)
    10. Partículas de burst al hacer click

   INTERACCIONES:
     mousemove → actualiza mouseX/mouseY para efectos hover
     mouseleave → "apaga" el cursor (coordenadas -999,-999)
     click      → genera burst de 40 partículas con paleta china
     touchstart → soporte táctil para móviles
     resize     → redimensiona el canvas y redistribuye estrellas
══════════════════════════════════════════════════════ */
function initZodiacWheel() {
  const container = document.getElementById('p5-wheel-container');
  if (!container) return; // sale si el elemento no existe en el DOM

  /* Crea el canvas dinámicamente y lo inserta en el contenedor */
  const canvas = document.createElement('canvas');
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d'); // contexto 2D de Canvas API

  /* Datos de los 12 signos en orden del ciclo (sin metadata extra) */
  const signs = [
    { emoji:'🐭', name:'Rata'      },
    { emoji:'🐂', name:'Buey'      },
    { emoji:'🐯', name:'Tigre'     },
    { emoji:'🐰', name:'Conejo'    },
    { emoji:'🐉', name:'Dragón'    },
    { emoji:'🐍', name:'Serpiente' },
    { emoji:'🐎', name:'Caballo'   }, // índice 6: destacado (año 2026)
    { emoji:'🐐', name:'Cabra'     },
    { emoji:'🐒', name:'Mono'      },
    { emoji:'🐓', name:'Gallo'     },
    { emoji:'🐕', name:'Perro'     },
    { emoji:'🐷', name:'Cerdo'     },
  ];

  /* Variables de estado de la animación */
  let size = 0;          // tamaño del canvas (igual a su ancho/alto)
  let angleOffset = 0;   // ángulo de rotación acumulado de la rueda
  let spinBoost = 0;     // boost adicional de velocidad al pasar el mouse
  let pulseT = 0;        // timer del pulso del orbe central (seno)
  let hoveredIndex = -1; // índice del signo bajo el cursor (-1 = ninguno)
  let particles = [];    // array de partículas activas del burst
  let stars = [];        // array de estrellas de fondo
  let mouseX = -999, mouseY = -999; // posición del mouse (-999 = fuera)
  let frame = 0;         // contador de frames (para el parpadeo de estrellas)

  /* resize() ─────────────────────────────────────────
     Recalcula el tamaño del canvas al cargar y al redimensionar.
     El canvas es cuadrado: side = ancho del contenedor.
     También reinicializa el array de estrellas de fondo. */
  function resize() {
    size = container.offsetWidth || 400;
    canvas.width  = size;
    canvas.height = size;
    /* 60 estrellas con posición, radio, brillo y velocidad de parpadeo aleatorios */
    stars = Array.from({ length: 60 }, () => ({
      x:   Math.random() * size,
      y:   Math.random() * size,
      r:   Math.random() * 2 + 0.5,      // radio entre 0.5 y 2.5px
      bri: Math.random() * 140 + 80,     // brillo base entre 80-220
      spd: Math.random() * 0.03 + 0.01,  // velocidad de parpadeo
    }));
  }

  resize();
  window.addEventListener('resize', resize);

  /* Seguimiento del mouse (coordenadas relativas al canvas, escaladas) */
  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    /* Escalar porque el canvas CSS puede ser distinto al canvas lógico */
    mouseX = (e.clientX - rect.left) * (size / rect.width);
    mouseY = (e.clientY - rect.top)  * (size / rect.height);
  });
  canvas.addEventListener('mouseleave', () => { mouseX = -999; mouseY = -999; });

  /* Click: burst de partículas desde el centro con paleta china */
  canvas.addEventListener('click', () => {
    const cx = size / 2, cy = size / 2; // centro del canvas
    const dx = mouseX - cx, dy = mouseY - cy;
    /* Solo dispara si el click fue dentro del 55% del radio del canvas */
    if (Math.sqrt(dx*dx + dy*dy) > size * 0.55) return;
    showToast('✨ ¡La rueda cósmica gira a tu favor!');
    /* Paleta de colores para las partículas del burst */
    const palette = [
      [192, 57, 43],   // rojo lacado
      [240, 192, 64],  // oro imperial
      [107, 174, 126], // jade
      [253, 246, 227], // marfil
    ];
    for (let i = 0; i < 40; i++) { // 40 partículas por burst
      const angle = Math.random() * Math.PI * 2; // dirección aleatoria
      const speed = Math.random() * 4 + 1;       // velocidad 1-5
      const col   = palette[Math.floor(Math.random() * palette.length)];
      particles.push({
        x: cx, y: cy,                             // nacen en el centro
        vx: Math.cos(angle) * speed,              // velocidad X
        vy: Math.sin(angle) * speed,              // velocidad Y
        r: col[0], g: col[1], b: col[2],          // color RGB
        size: Math.random() * 4 + 2,              // tamaño 2-6px
        life: 180,                                 // vida: 180 frames ≈ 3s
      });
    }
  });

  /* Soporte táctil: mapea el primer toque a mouseX/mouseY */
  canvas.addEventListener('touchstart', e => {
    const rect  = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    mouseX = (touch.clientX - rect.left) * (size / rect.width);
    mouseY = (touch.clientY - rect.top)  * (size / rect.height);
  }, { passive: true });

  /* ════════════════════════════════════════════════
     LOOP DE ANIMACIÓN — draw()
     Se llama 60 veces por segundo via requestAnimationFrame.
     Cada frame limpia el canvas y redibuja todo desde cero.
  ════════════════════════════════════════════════ */
  function draw() {
    requestAnimationFrame(draw); // solicita el siguiente frame
    frame++; // contador global de frames

    const cx = size / 2, cy = size / 2; // centro del canvas
    const R  = size * 0.38;             // radio del anillo zodiacal (38% del canvas)

    /* Capa 1: Fondo oscuro casi opaco */
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(13,5,0,0.94)';  // #0D0500 con 94% opacidad
    ctx.fillRect(0, 0, size, size);

    /* Capa 2: Estrellas parpadeantes de fondo
       El parpadeo usa sin(frame × velocidad) para variar el brillo. */
    stars.forEach(s => {
      const bri = Math.min(220, Math.max(30, s.bri + Math.sin(frame * s.spd) * 30));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253,246,227,${bri/255})`; // marfil translúcido
      ctx.fill();
    });

    /* Capa 3: Anillo exterior punteado dorado (rota 30% más lento y en sentido opuesto) */
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleOffset * 0.3); // rotación opuesta y más lenta
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.225, 0, Math.PI * 2); // radio 22.5% mayor al principal
    ctx.setLineDash([4, 8]); // guión: 4px relleno, 8px vacío
    ctx.strokeStyle = 'rgba(240,192,64,0.15)'; // dorado muy sutil
    ctx.lineWidth   = 1;
    ctx.stroke();
    ctx.setLineDash([]); // reset para no afectar otros trazos
    ctx.restore();

    /* Capa 4: Anillo interior punteado rojo (rota 70% en sentido contrario) */
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-angleOffset * 0.7); // sentido contrario
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.8, 0, Math.PI * 2); // radio 20% menor al principal
    ctx.setLineDash([2, 6]); // guión más fino
    ctx.strokeStyle = 'rgba(192,57,43,0.12)'; // rojo muy sutil
    ctx.lineWidth   = 1;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    /* Capa 5: Anillo principal del zodíaco */
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(192,57,43,0.35)'; // rojo lacado
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    /* Capa 6: 12 líneas radiales doradas (muy sutiles, decorativas) */
    for (let i = 0; i < 12; i++) {
      const a = angleOffset + (i / 12) * Math.PI * 2; // ángulo de cada segmento
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * R * 1.15, cy + Math.sin(a) * R * 1.15);
      ctx.strokeStyle = 'rgba(240,192,64,0.07)'; // dorado casi invisible
      ctx.lineWidth   = 0.5;
      ctx.stroke();
    }

    /* Capa 7: Los 12 nodos de signos zodiacales */
    hoveredIndex = -1; // reset del hover en cada frame
    for (let i = 0; i < 12; i++) {
      /* Ángulo del nodo: distribuye 12 puntos en 360° partiendo de -90° (arriba) */
      const a  = angleOffset + (i / 12) * Math.PI * 2 - Math.PI / 2;
      const ex = cx + Math.cos(a) * R; // coordenada X del nodo
      const ey = cy + Math.sin(a) * R; // coordenada Y del nodo

      const isHorse   = i === 6; // índice 6 = Caballo (año 2026)
      /* Distancia del mouse al centro del nodo */
      const dx = mouseX - ex, dy = mouseY - ey;
      const dist = Math.sqrt(dx*dx + dy*dy);
      /* El Caballo tiene zona de hover más grande (30px vs 22px) */
      const isHovered = dist < (isHorse ? 30 : 22);
      if (isHovered) hoveredIndex = i;

      /* Radio del círculo del nodo (crece al hover y si es el Caballo) */
      const circleR = isHorse ? 26 : isHovered ? 22 : 19;

      ctx.save();
      ctx.translate(ex, ey); // mueve el origen al centro del nodo

      if (isHorse) {
        /* CABALLO: fondo rojo + borde dorado + glow dorado intenso */
        ctx.shadowColor = 'rgba(240,192,64,0.9)';
        ctx.shadowBlur  = isHovered ? 32 : 20; // glow más intenso al hover
        ctx.beginPath();
        ctx.arc(0, 0, circleR, 0, Math.PI * 2);
        ctx.fillStyle   = 'rgba(192,57,43,0.85)'; // rojo lacado
        ctx.fill();
        ctx.strokeStyle = 'rgba(240,192,64,0.9)'; // borde dorado
        ctx.lineWidth   = 2.5;
        ctx.stroke();
      } else if (isHovered) {
        /* HOVER: fondo terracota + borde rojo + glow rojo */
        ctx.shadowColor = 'rgba(192,57,43,0.7)';
        ctx.shadowBlur  = 15;
        ctx.beginPath();
        ctx.arc(0, 0, circleR, 0, Math.PI * 2);
        ctx.fillStyle   = 'rgba(46,24,16,0.9)'; // #2E1810
        ctx.fill();
        ctx.strokeStyle = 'rgba(224,92,74,0.8)'; // #E05C4A
        ctx.lineWidth   = 2;
        ctx.stroke();
      } else {
        /* NORMAL: fondo oscuro sin borde */
        ctx.beginPath();
        ctx.arc(0, 0, circleR, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(30,14,5,0.75)'; // #1E0E05
        ctx.fill();
      }
      ctx.shadowBlur = 0; // reset del shadow para el emoji

      /* Emoji del signo centrado en el nodo */
      ctx.font             = `${isHorse ? 22 : isHovered ? 19 : 17}px serif`;
      ctx.textAlign        = 'center';
      ctx.textBaseline     = 'middle';
      ctx.fillStyle        = 'white';
      ctx.fillText(signs[i].emoji, 0, 1); // +1px vertical para centrado visual
      ctx.restore();

      /* Capa 8: Etiqueta de nombre al hover (rectángulo redondeado sobre el nodo) */
      if (isHovered) {
        ctx.save();
        ctx.translate(ex, ey);
        const label = signs[i].name.toUpperCase();
        ctx.font    = '10px sans-serif';
        const tw    = ctx.measureText(label).width + 14; // ancho del label + padding
        /* Fondo oscuro del tooltip */
        ctx.fillStyle   = 'rgba(13,5,0,0.85)';
        ctx.strokeStyle = 'rgba(240,192,64,0.7)'; // borde dorado
        ctx.lineWidth   = 1;
        /* roundRect: helper que dibuja un rectángulo con esquinas redondeadas */
        roundRect(ctx, -tw/2, -42, tw, 18, 4);
        ctx.fill(); ctx.stroke();
        /* Texto dorado del nombre */
        ctx.fillStyle    = '#F0C040';
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, -33);
        ctx.restore();
      }
    }

    /* Capa 9: Orbe central pulsante
       pulseT aumenta 0.04 por frame → seno completa un ciclo en ~157 frames (≈2.6s)
       pScale oscila entre 0.88 y 1.12 (±12%)
       El gradiente va de oro (#F0C040) en el centro a rojo translúcido en el borde. */
    pulseT += 0.04;
    const pScale = 1 + Math.sin(pulseT) * 0.12; // factor de escala pulsante
    const orbR   = size * 0.13 * pScale;         // radio del orbe (13% del canvas)

    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowColor = 'rgba(240,192,64,0.7)'; // halo dorado exterior
    ctx.shadowBlur  = 35;
    /* Gradiente radial: oro en centro → rojo translúcido en borde */
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, orbR);
    grad.addColorStop(0, 'rgba(240,192,64,1)');    // oro puro en el centro
    grad.addColorStop(1, 'rgba(192,57,43,0.2)');   // rojo apenas visible en borde
    ctx.beginPath();
    ctx.arc(0, 0, orbR, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowBlur = 0;
    /* Ícono ✦ centrado en el orbe */
    ctx.font             = `${size * 0.065}px serif`; // tamaño relativo al canvas
    ctx.textAlign        = 'center';
    ctx.textBaseline     = 'middle';
    ctx.fillStyle        = '#FDF6E3'; // marfil
    ctx.fillText('✦', 0, 2);
    ctx.restore();

    /* Capa 10: Partículas del burst (click en la rueda)
       Cada partícula tiene:
         vx/vy: velocidad  |  vy += 0.05 cada frame (gravedad)
         life: se reduce 3 por frame → mueren en 60 frames (1s)
         alpha = life*1.5/255  → se desvanecen al morir */
    particles = particles.filter(pt => pt.life > 0); // limpiar partículas muertas
    particles.forEach(pt => {
      pt.x  += pt.vx;
      pt.y  += pt.vy;
      pt.vy += 0.05;  // gravedad suave
      pt.life -= 3;   // envejece 3 unidades por frame
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size / 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pt.r},${pt.g},${pt.b},${(pt.life * 1.5) / 255})`;
      ctx.fill();
    });

    /* Velocidad de giro adaptativa:
       Sin mouse sobre la rueda: spinBoost decae a 0 suavemente (factor 0.03)
       Con mouse sobre la rueda: spinBoost sube a 0.012 suavemente (factor 0.05)
       La velocidad base es 0.004 rad/frame ≈ 1 vuelta cada 1570 frames (≈26s). */
    const mdx = mouseX - cx, mdy = mouseY - cy;
    const mouseOnWheel = Math.sqrt(mdx*mdx + mdy*mdy) < R * 1.3; // en zona de la rueda
    spinBoost   = mouseOnWheel
      ? spinBoost + (0.012 - spinBoost) * 0.05  // acelera suavemente
      : spinBoost + (0      - spinBoost) * 0.03; // desacelera suavemente
    angleOffset += 0.004 + spinBoost; // incremento de ángulo por frame
  }

  draw(); // arrancar el loop de animación
}

/* roundRect(ctx, x, y, w, h, r) ─────────────────────
   Helper interno del canvas: dibuja un rectángulo con esquinas redondeadas.
   Usado exclusivamente para los tooltips de hover en la rueda zodiacal.
   Parámetros: contexto canvas, x/y de la esquina superior izquierda,
   ancho w, alto h, radio de esquina r. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);     // esquina superior derecha
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); // esquina inferior derecha
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);     // esquina inferior izquierda
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);             // esquina superior izquierda
  ctx.closePath();
}


/* ══════════════════════════════════════════════════════
   9. CONSTELACIONES INTERACTIVAS — Canvas API nativo
   ──────────────────────────────────────────────────────
   Fondo decorativo de la sección del formulario (#birth-data-form).
   Canvas absoluto de pantalla completa (pointer-events:none)
   para NO interferir con los inputs del formulario.

   COMPORTAMIENTO:
     · 80 estrellas se mueven libremente con velocidades aleatorias
     · Al acercarse el mouse (radio MOUSE_RANGE=90px), las estrellas
       se repelen suavemente en dirección radial
     · Las estrellas rebotan en los bordes del canvas
     · Las estrellas cercanas entre sí (dist < MAX_DIST=120px)
       se conectan con líneas doradas translúcidas
     · Cada estrella parpadea suavemente con una función seno

   FÍSICA DE REPULSIÓN:
     Para cada estrella dentro del MOUSE_RANGE:
       force = (MOUSE_RANGE - dist) / MOUSE_RANGE × 0.4
       El vector (dx/dist, dy/dist) apunta del mouse hacia la estrella.
       Se suma a la velocidad actual (s.vx, s.vy).
     La velocidad decae un 1.5% por frame (s.vx *= 0.985) para
     que las estrellas vuelvan a moverse suavemente sin acelerarse.
══════════════════════════════════════════════════════ */
function initConstellations() {
  const container = document.getElementById('constellation-canvas');
  if (!container) return; // sale si no existe el contenedor

  /* Crea canvas absoluto de pantalla completa */
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const STAR_COUNT  = 80;  // número de estrellas del campo
  const MAX_DIST    = 120; // distancia máxima para conectar dos estrellas con línea
  const MOUSE_RANGE = 90;  // radio de repulsión del mouse
  let stars = [], w = 0, h = 0;
  let mx = -999, my = -999; // posición del mouse (-999 = fuera de la pantalla)
  let frame2 = 0;           // contador de frames (twinkle)

  /* resize(): recalcula tamaño y reinicializa las estrellas */
  function resize() {
    w = container.offsetWidth  || 800;
    h = container.offsetHeight || 600;
    canvas.width  = w;
    canvas.height = h;
    /* Genera 80 estrellas con propiedades aleatorias */
    stars = Array.from({ length: STAR_COUNT }, () => ({
      x:  Math.random() * w,             // posición X inicial
      y:  Math.random() * h,             // posición Y inicial
      vx: (Math.random() - 0.5) * 0.24, // velocidad X: -0.12 a +0.12 px/frame
      vy: (Math.random() - 0.5) * 0.16, // velocidad Y: -0.08 a +0.08 px/frame
      r:  Math.random() * 2.5 + 1,      // radio: 1 a 3.5px
      bri: Math.random() * 120 + 100,   // brillo base: 100-220
      twinkleSpd:    Math.random() * 0.04 + 0.02, // velocidad del parpadeo
      twinkleOffset: Math.random() * Math.PI * 2, // fase inicial del parpadeo
    }));
  }

  resize();
  window.addEventListener('resize', resize);

  /* Seguimiento del mouse en el documento (no en el canvas,
     porque el canvas tiene pointer-events:none) */
  document.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mx = e.clientX - rect.left;
    my = e.clientY - rect.top;
  });

  /* Loop de animación del fondo de constelaciones */
  function draw() {
    requestAnimationFrame(draw);
    frame2++;
    ctx.clearRect(0, 0, w, h); // limpiar frame anterior

    /* Física: mover estrellas con repulsión del mouse */
    stars.forEach(s => {
      const dx = s.x - mx, dy = s.y - my;
      const dist = Math.sqrt(dx*dx + dy*dy);
      /* Aplicar repulsión si el mouse está cerca (y no en (-999,-999)) */
      if (dist < MOUSE_RANGE && dist > 0) {
        const force = (MOUSE_RANGE - dist) / MOUSE_RANGE * 0.4;
        s.vx += (dx / dist) * force; // empuja en dirección radial
        s.vy += (dy / dist) * force;
      }
      /* Amortiguación: la velocidad decae 1.5% por frame (sin este decay
         las estrellas se acelerarían indefinidamente) */
      s.vx *= 0.985;
      s.vy *= 0.985;
      /* Avanzar posición */
      s.x += s.vx;
      s.y += s.vy;
      /* Rebotar en los bordes invirtiendo la velocidad */
      if (s.x < 0) { s.x = 0; s.vx *= -1; }
      if (s.x > w) { s.x = w; s.vx *= -1; }
      if (s.y < 0) { s.y = 0; s.vy *= -1; }
      if (s.y > h) { s.y = h; s.vy *= -1; }
    });

    /* Dibujar líneas de constelación entre estrellas cercanas
       O(n²): compara cada par una sola vez (j > i evita duplicados)
       Alpha de la línea: más opaca cuanto más cercanas estén las estrellas */
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        const dx = stars[i].x - stars[j].x, dy = stars[i].y - stars[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.25; // 0-25% de opacidad
          ctx.beginPath();
          ctx.moveTo(stars[i].x, stars[i].y);
          ctx.lineTo(stars[j].x, stars[j].y);
          ctx.strokeStyle = `rgba(240,192,64,${alpha})`; // dorado translúcido
          ctx.lineWidth   = 0.7;
          ctx.stroke();
        }
      }
    }

    /* Dibujar las estrellas con parpadeo y efecto hover (oro al acercarse el mouse) */
    stars.forEach((s, idx) => {
      /* Parpadeo: función seno que varía el brillo entre bri-40 y bri+40 */
      const twinkle = Math.sin(frame2 * s.twinkleSpd + s.twinkleOffset);
      const bri     = Math.min(255, Math.max(0, s.bri + twinkle * 40));
      /* Distancia al mouse */
      const dm    = Math.sqrt((s.x-mx)**2 + (s.y-my)**2);
      const isNear = dm < 60; // si está dentro de 60px del mouse
      ctx.beginPath();
      /* Radio 40% mayor si está cerca del mouse */
      ctx.arc(s.x, s.y, isNear ? s.r * 1.4 : s.r, 0, Math.PI * 2);
      if (isNear) {
        /* Cerca del mouse: dorado brillante con glow */
        ctx.shadowColor = 'rgba(240,192,64,0.9)';
        ctx.shadowBlur  = 12;
        ctx.fillStyle   = `rgba(240,192,64,${bri/255})`; // oro
      } else {
        ctx.shadowBlur  = 0;
        /* Color variado según índice:
           60% marfil (índices 0-5) | 20% dorado tenue (6-7) | 20% rojo tenue (8-9) */
        const roll = (idx * 7) % 10; // distribuye los colores pseudo-aleatoriamente
        if      (roll < 6) ctx.fillStyle = `rgba(253,246,227,${bri/255})`;       // marfil
        else if (roll < 8) ctx.fillStyle = `rgba(240,192,64,${(bri*0.8)/255})`;  // dorado
        else               ctx.fillStyle = `rgba(192,57,43,${(bri*0.5)/255})`;   // rojo
      }
      ctx.fill();
      ctx.shadowBlur = 0; // reset del glow
    });
  }

  draw(); // arrancar el loop
}


/* ══════════════════════════════════════════════════════
   10. EVENT LISTENERS GLOBALES
══════════════════════════════════════════════════════ */

/* Cerrar modales al hacer click en el overlay oscuro de fondo
   (cuando e.target === el propio modal, no su contenido interior) */
document.getElementById('result-modal').addEventListener('click', function(e) {
  if (e.target === this) closeResultModal();
});
document.getElementById('login-modal').addEventListener('click', function(e) {
  if (e.target === this) closeLoginModal();
});

/* Cerrar cualquier modal o picker con la tecla Escape */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeResultModal();
    closeLoginModal();
    closeCompatPicker();
  }
});


/* ══════════════════════════════════════════════════════
   11. INICIALIZACIÓN AL CARGAR LA PÁGINA (DOMContentLoaded)
   ──────────────────────────────────────────────────────
   Este evento dispara cuando el HTML ha sido completamente
   parseado y el DOM está listo, ANTES de que carguen imágenes
   y hojas de estilo externas.

   ORDEN DE INICIALIZACIÓN:
     1. initZodiacWheel()   → rueda del hero (inmediato)
     2. initConstellations()→ fondo del form (100ms delay para
                              que el section tenga altura real)
     3. Barra de progreso   → 500ms delay para que el usuario
                              note la animación al bajar al section
══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', function() {

  /* 1. Rueda zodiacal animada del hero */
  initZodiacWheel();

  /* 2. Canvas de constelaciones del formulario
     El delay de 100ms evita que el canvas se cree antes de que
     el layout haya calculado la altura real del section. */
  setTimeout(initConstellations, 100);

  /* 3. Barra de progreso de la Daily Quest:
     · La barra CSS anima de 0% → 67% (via @keyframes progressFill)
     · El contador numérico sube de 0 → 67 en 1500ms (intervalo)
     El 500ms de delay permite que el usuario haga scroll antes
     de que arranque la animación (más impacto visual). */
  setTimeout(() => {
    const bar = document.getElementById('quest-progress-bar');
    if (bar) bar.style.animation = 'progressFill 1.5s ease-out forwards';

    /* Contador: incrementa 1 cada (1500/67) ≈ 22.4ms hasta llegar a 67 */
    let count = 0;
    const interval = setInterval(() => {
      count++;
      document.getElementById('quest-pct').textContent = count;
      if (count >= 67) clearInterval(interval); // detener al llegar al objetivo
    }, 1500 / 67);
  }, 500);

});