// Maneja el menú principal, la introducción de historia, los créditos, las opciones, el leaderboard y la práctica.
(() => {
  'use strict';

  /* ==========================================================================
     1. CONFIGURACIÓN
     ========================================================================== */

  const SCENE_ANIMATION_MS = 350;

  // Introducción narrativa
  const INTRO_COMIC_PAGE = {width:1672,height:941};
  const INTRO_COMIC_PANELS = [
    {x:12,y:12,width:816,height:452},                       // noticiero
    {x:850,y:12,width:808,height:452},                      // manager y ElMiMAO$
    {x:12,y:481,width:828,height:448},                      // manager en la consola
    {                                                       // ElMiMAO$ y el micrófono
      x:900,y:481,width:758,height:448,
      clip:'polygon(0 0, 100% 0, 100% 100%, 21.4% 100%, 0 25.6%)'
    }
  ];

  const INTRO_COMIC_DIALOGUES = [
    {panel:0,speaker:'Juan Pollos Jr',text:'Muy buenas tardes y muy buenas noticias.',
      bubble:{left:14,top:4,width:21,tail:{x:72,flip:1}}},
    {panel:0,speaker:'Juan Pollos Jr',text:'Mañana será el concierto más importante, donde se presentará el artista más viral de todos los tiempos.',
      bubble:{left:23,top:2.5,width:40,tail:{x:14,flip:1}}},
    {panel:0,speaker:'Juan Pollos Jr',text:'Y se presentará en un SOLD OUT histórico de más de 150,000 personas, en un estadio creado solo para él.',
      bubble:{left:1,top:2.5,width:40,tail:{x:73,flip:1}}},
    {panel:0,speaker:'Juan Pollos Jr',text:'¿Ya tienen sus boletos? Porque tengo un primo que los vende baratos. ¡50 mil varos!',
      bubble:{left:23,top:4,width:39,tail:{x:15,flip:1}}},

    {panel:1,speaker:'Peibol',text:'Bro, mañana es la presentación de tu vida y aún no has practicado.',
      bubble:{left:12.5,top:1.5,width:33,tail:{x:88,flip:1}}},
    {panel:1,speaker:'ElMiMAO$',text:'¿Practicar? Yo nací para esto, no necesito practicar.',
      bubble:{left:38,top:2,width:27,tail:{x:90,flip:-1}}},
    {panel:1,speaker:'Peibol',text:'¡Sí lo necesitas! Como la cagues, este concierto arruinará tu carrera.',
      bubble:{left:10,top:1.5,width:35,tail:{x:88,flip:1}}},
    {panel:1,speaker:'ElMiMAO$',text:'Tranqui bro, todo va a estar chido.',
      bubble:{left:46,top:2,width:19,tail:{x:87,flip:-1}}},
    {panel:1,speaker:'Peibol',text:'Mínimo sigamos grabando la nueva canción. Se supone que la tenemos que entregar para ese jueguito que va a salir... Mmm, algo de robar autos, no sé muy bien de qué era.',
      bubble:{left:.7,top:.8,width:56,tail:{x:74,flip:1}}},
    {panel:1,speaker:'ElMiMAO$',text:'Bueno, va.',
      bubble:{left:50,top:2.5,width:14,tail:{x:80,flip:-1}}},

    {panel:2,speaker:'Peibol',text:'Bueno, retomemos donde lo dejamos la última vez. ¿Listo?',
      bubble:{left:20,top:1.5,width:32,tail:{x:83,flip:1}}},

    {panel:3,speaker:'ElMiMAO$',text:'¡LISTO BRO!',
      bubble:{left:58,top:1.7,width:15,tail:{x:28,flip:1}}}
  ];

  // Cómic 2
  const COMIC_2_PAGE = {width:1672,height:941};
  const COMIC_2_PANELS = [
    {x:5,y:5,width:822,height:456},    // ElMiMAO$ subiendo al jet
    {x:844,y:5,width:823,height:456},  // el jet en pleno vuelo
    {x:5,y:478,width:822,height:458},  // llegada al hospital
    {x:844,y:478,width:823,height:458} // habitación del hospital
  ];

  const COMIC_2_DIALOGUES = [
    {panel:0,speaker:'ElMiMAO$',text:'Ahorita vengo, bro.',
      bubble:{left:34,top:1,width:24,tail:{x:84,flip:-1}}},
    {panel:0,speaker:'Peibol',text:'¿A donde vas? Literal faltan horas para el concierto.',
      bubble:{left:17,top:3,width:34,tail:{x:81,flip:1}}},
    {panel:0,speaker:'ElMiMAO$',text:'Ya sé, pero quiero ir a pensar cosas en Los Ángeles.',
      bubble:{left:65,top:1,width:34,tail:{x:24,flip:1}}},
    {panel:0,speaker:'Peibol',text:'Pero Los Ángeles está a una hora de aquí. ¿Porque no vas en coche?',
      bubble:{left:1.5,top:3,width:40,tail:{x:46,flip:-1}}},
    {panel:0,speaker:'ElMiMAO$',text:'¿De qué sirve tener un jet privado si no lo usas, bro?',
      bubble:{left:65,top:1,width:34,tail:{x:24,flip:1}}},
    {panel:0,speaker:'ElMiMAO$',text:'Bueno, sale bye',
      bubble:{left:70.55,top:1,width:19,tail:{x:22.5,flip:1}}}
  ];

  const COMIC_25_PAGE = {width:1672,height:941};
  const COMIC_25_PANELS = [
    {x:5,y:5,width:544,height:459},       // 1. hospital: doctor y ElMiMAO$
    {x:564,y:5,width:545,height:459},     // 2. calendario de 1986
    {x:1124,y:5,width:544,height:459},    // 3. ElMiMAO$ huye del hospital (sin diálogos)
    {x:5,y:478,width:544,height:459},     // 4. calle de Los Ángeles
    {x:564,y:478,width:545,height:459},   // 5. ElMiMAO$ y el artista urbano
    {x:1124,y:478,width:544,height:459}   // 6. ElMiMAO$ con el micrófono
  ];

  const COMIC_25_DIALOGUES = [
    // Viñeta 1
    {panel:0,speaker:'Doctor Mauicio',text:'¡Uhhhhh! ¡Qué bueno que despertaste!',
      bubble:{left:39,top:4,width:30,tail:{x:19,flip:1}}},
    {panel:0,speaker:'ElMiMAO$',text:'¿Qué fue lo que pasó, bro?',
      bubble:{left:40,top:30,width:24,tail:{x:85,flip:-1}}},
    {panel:0,speaker:'Doctor Mauicio',text:'¿Bro? Bueno, tuviste un accidente en un avión. Fuiste el único sobreviviente.',
      bubble:{left:40,top:7,width:54,tail:{x:8,flip:1}}},
    {panel:0,speaker:'ElMiMAO$',text:'¡¿CÓMO?! ¿Dónde estoy?',
      bubble:{left:30,top:30,width:34,tail:{x:88,flip:-1}}},
    {panel:0,speaker:'Doctor Mauicio',text:'En Los Ángeles.',
      bubble:{left:37,top:4,width:27,tail:{x:19,flip:1}}},
    {panel:0,speaker:'ElMiMAO$',text:'Bueno, mínimo sí llegué.',
      bubble:{left:30,top:30,width:34,tail:{x:88,flip:-1}}},
    {panel:0,speaker:'ElMiMAO$',text:'Espera, ¿qué es eso, bro?',
      bubble:{left:30,top:29,width:37,tail:{x:83,flip:-1}}},

    // Viñeta 2
    {panel:1,speaker:'ElMiMAO$',text:'¿Ese calendario es vintage, no?',
      bubble:{left:3,top:13,width:42,tail:{x:22,flip:-1}}},
    {panel:1,speaker:'Doctor Mauicio',text:'No, me lo acaba de regalar mi abuelita. Es el del mercado.',
      bubble:{left:53,top:3,width:44,tail:{x:90,flip:-1}}},

    // Viñeta 3
    {panel:2,speaker:'ElMiMAO$',text:'AHHHHHH',
      bubble:{left:58,top:23,width:18,tail:{x:42,flip:1}}},

    // Viñeta 4
    {panel:3,speaker:'ElMiMAO$',text:'¡¿ESTOY EN EL PASADO?!',music:true,
      bubble:{left:36,top:11,width:34,tail:{x:30,flip:1}}},
    {panel:3,speaker:'ElMiMAO$',text:'¿Qué es eso?',music:true,
      bubble:{left:38,top:12,width:25,tail:{x:40,flip:1}}},

    // Viñeta 5
    {panel:4,speaker:'ElMiMAO$',text:'Hola, ahorita no estoy dando autógrafos, bro',
      bubble:{left:7.5,top:5,width:36,tail:{x:80,flip:1}}},
    {panel:4,speaker:'Artista urbano',text:'¿Y tu quién eres, bro? ¿Qué haces aquí?',
      bubble:{left:31,top:1.5,width:33,tail:{x:75,flip:-1}}},
    {panel:4,speaker:'ElMiMAO$',text:'Soy ElMiMAO$, el artista más viral de todos los tiempos, el dios del reguetón.',
      bubble:{left:2,top:5,width:54,tail:{x:62,flip:1}}},
    {panel:4,speaker:'Artista urbano',text:'¿Viral? ¿Reguetón? ¿Qué es eso? ¿Dices ser el mejor artista? ¡Ja! Mejor que Jacobo Cinco Razon... no creeeeo.',
      bubble:{left:2,top:2,width:58,tail:{x:92,flip:-1}}},

    // Viñeta 6
    {panel:5,speaker:'ElMiMAO$',text:'¡TENGO QUE HACERLO OTRA VEZ!',
      bubble:{left:64,top:1.5,width:30,tail:{x:19,flip:1}}}
  ];

  // Cómic 3 y cómic 3.5
  const COMIC_35_PAGE = {width:1600,height:450};
  const COMIC_35_PANELS = [
    {x:0,y:0,width:800,height:450},
    {x:800,y:0,width:800,height:450}
  ];

  
  const COMIC_35 = {
    image:'ART/comics/Comic3.5.jpg',
    alt:'Cómic 3.5: ElMiMAO$ llega al estadio y se prepara tras bambalinas',
    page:COMIC_35_PAGE,
    panels:COMIC_35_PANELS,
    dialogues:[
      // Viñeta 1
      {panel:0,speaker:'Peibol',text:'¿Viste el periódico esta mañana?',
        bubble:{left:18,top:33,width:30,tail:{x:73,flip:-1}}},
      {panel:0,speaker:'ElMiMAO$',text:'¿Periódico? No se que eso. Eso era solo para manualidades ¿no?',
        bubble:{left:50,top:32,width:33,tail:{x:31,flip:1}}},
      {panel:0,speaker:'Peibol',text:'Si, el periódico, para saber las noticias',
        bubble:{left:25,top:31,width:23,tail:{x:70,flip:-1}}},
      {panel:0,speaker:'ElMiMAO$',text:'Ah, como Twitter',
        bubble:{left:52,top:32,width:18,tail:{x:40,flip:1}}},
      {panel:0,speaker:'Peibol',text:'Olvídalo',
        bubble:{left:35,top:33,width:13,tail:{x:50,flip:-1}}},

      // Viñeta 2
      {panel:1,speaker:'Peibol',text:'¿No estas nervioso?',
        bubble:{left:28,top:12,width:20,tail:{x:42,flip:-1}}},
      {panel:1,speaker:'ElMiMAO$',text:'No, ¿por?',
        bubble:{left:57,top:14,width:13,tail:{x:60,flip:1}}},
      {panel:1,speaker:'Peibol',text:'¿Por lo que dirán?',
        bubble:{left:28,top:12,width:20,tail:{x:44,flip:-1}}},
      {panel:1,speaker:'ElMiMAO$',text:'Tranqui, bro. Yo nací para hacer esto.',
        bubble:{left:47,top:12,width:23,tail:{x:79,flip:1}}},
    ]
  };

  const COMIC_3_PAGE = {width:1600,height:900};
  const COMIC_3_PANELS = [
    {x:0,y:0,width:800,height:450},
    {x:800,y:0,width:800,height:450,caption:'5 años mas tarde'},
    {x:0,y:450,width:800,height:450},
    {x:800,y:450,width:800,height:450}
  ];
  const COMIC_3 = {
    image:'ART/comics/Comic3.jpg',
    alt:'Cómic 3: ElMiMAO$ y el Manager, cinco años después en las noticias',
    page:COMIC_3_PAGE,
    panels:COMIC_3_PANELS,
    dialogues:[
      // Viñeta 1
      {panel:0,speaker:'Peibol',text:'¡WOW! ¡Tu música esta picudísima!',
        bubble:{left:20,top:12,width:32,tail:{x:47,flip:-1}}},
      {panel:0,speaker:'Peibol',text:'¿Cómo te llamas? ¿Donde estabas todos estos años?',
        bubble:{left:20,top:11,width:27,tail:{x:55,flip:-1}}},
      {panel:0,speaker:'ElMiMAO$',text:'Soy ElMiMAO$, el artista más viral de todos los tiempos',
        bubble:{left:57,top:11,width:30,tail:{x:25,flip:1}}},
      {panel:0,speaker:'Peibol',text:'¿ElMiMAO$? ¡Está padrísimo ese nombre!',
        bubble:{left:20,top:11,width:24,tail:{x:59,flip:-1}}},
      {panel:0,speaker:'Peibol',text:'Yo soy Peibol, el mejor mánager musical de todo L.A. ¿Quieres ser parte de Peibolin Records?',
        bubble:{left:3,top:9,width:44,tail:{x:77,flip:-1}}},
      {panel:0,speaker:'ElMiMAO$',text:'No se porque pero me das buena espina, ¡Vamos a hacerlo, bro!',
        bubble:{left:59,top:11,width:32,tail:{x:15,flip:1}}},
      {panel:0,speaker:'ElMiMAO$',text:'¿Bro? Me encanta. Llegaremos juntos a la cima, bro',
        bubble:{left:14,top:9,width:32,tail:{x:70,flip:-1}}},

      // Viñeta 2
      {panel:1,silent:true},

      // Viñeta 3
      {panel:2,speaker:'Juan Pollos',text:'¡Muy buenas tardes y muy buenas noticias!',
        bubble:{left:51,top:18,width:24,tail:{x:25,flip:1}}},
      {panel:2,speaker:'Juan Pollos',text:'Se esta haciendo medio famosito un artista llamado ElMiMAO$, y la verdad a mi me parece muy vulgar su música',
        bubble:{left:49,top:14,width:40,tail:{x:19,flip:1}}},
      {panel:2,speaker:'Juan Pollos',text:'No como la canción de Jacobo Cinco Razon, que acaba de lanzar su nueva canción',
        bubble:{left:54,top:18,width:40,tail:{x:8,flip:1}}},
      {panel:2,speaker:'Juan Pollos',text:'En la que junta a varios artistas de verdad, y cantan para recaudar fondos para combatir la hambruna extrema en África',
        bubble:{left:53,top:15,width:42,tail:{x:10,flip:1}}},
      {panel:2,speaker:'Juan Pollos',text:'Es que de verdad, es mi idolo, y no solo porque es mi jefe, si no porque es una grandísima persona',
        bubble:{left:52,top:16,width:33,tail:{x:14,flip:1}}},
      {panel:2,speaker:'Juan Pollos',text:'Y recuerden, !Esos niños mienten!',
        bubble:{left:51,top:20,width:20,tail:{x:29,flip:1}}},

      // Viñeta 4
      {panel:3,silent:true},
    ]
  };

  // Cómics 4 y 4.5
  const COMIC_45_PAGE = {width:1600,height:450};
  const COMIC_45_PANELS = [
    {x:0,y:0,width:800,height:450},
    {x:800,y:0,width:800,height:450}
  ];
  const COMIC_45 = {
    image:'ART/comics/Comic4.5.jpg',
    alt:'Cómic 4.5: ElMiMAO$ antes de la última presentación',
    page:COMIC_45_PAGE,
    panels:COMIC_45_PANELS,
    dialogues:[
      // Viñeta 1
      {panel:0,speaker:'Peibol',text:'Este es el concierto más importante de tu vida, bro. ¡Tienes que darlo todo!',
        bubble:{left:34,top:33,width:38,tail:{x:34,flip:1}}},
      {panel:0,speaker:'ElMiMAO$',text:'Lo sé bro, no te preocupes. Es mi momento. ',
        bubble:{left:4,top:31,width:28,tail:{x:76,flip:-1}}},
      {panel:0,speaker:'Peibol',text:'¡Hoy vas a hacer vibrar a mas de 100,000 personas, bro!',
        bubble:{left:34,top:33,width:32,tail:{x:40,flip:1}}},

      // Viñeta 2
      {panel:1,speaker:'ElMiMAO$',text:'¡Que locura! ¡cuanta gente!',
        bubble:{left:45,top:16,width:20,tail:{x:25,flip:1}}},
    ]
  };

  const COMIC_4_PAGE = {width:1600,height:900};
  const COMIC_4_PANELS = [
    {x:0,y:0,width:800,height:450,caption:'5 años mas tarde'},
    {x:800,y:0,width:800,height:450},
    {x:0,y:450,width:800,height:450},
    {x:800,y:450,width:800,height:450}
  ];
  const COMIC_4 = {
    image:'ART/comics/Comic4.jpg',
    alt:'Cómic 4: ElMiMAO$ en la antesala del gran show',
    page:COMIC_4_PAGE,
    panels:COMIC_4_PANELS,
    dialogues:[
      // Viñeta 1
      {panel:0,silent: true},

      // Viñeta 2
      {panel:1,speaker:'Peibol',text:'¡¿Ya viste lo que está diciendo Jacobo Cinco Razon en J5?!',
        bubble:{left:42,top:17,width:30,tail:{x:56,flip:1}}},
      {panel:1,speaker:'ElMiMAO$',text:'No, estoy viendo mis caricaturas',
        bubble:{left:20,top:31,width:20,tail:{x:38,flip:1}}},
      {panel:1,speaker:'Peibol',text:'Rápido, cambiale al canal 67',
        bubble:{left:30,top:22,width:30,tail:{x:56,flip:-1}}},
      
      // Viñeta 3
      {panel:2,speaker:'Juan Pollos',text:'Hola jefe, digo Jacobo Cinco Razon',
        bubble:{left:20,top:13,width:22,tail:{x:80,flip:-1}}},
      {panel:2,speaker:'Juan Pollos',text:'Me decias que estarás presente en Knebworth, ¡Que emoción!',
        bubble:{left:18,top:12,width:30,tail:{x:63,flip:-1}}},
      {panel:2,speaker:'Jacobo Cinco Razon',text:'Si bueno y no solo eso, estaré cerrando el show, en el escenario principal',
        bubble:{left:57,top:13,width:37,tail:{x:32,flip:1}}},
      {panel:2,speaker:'Juan Pollos',text:'¿Como, no se enteró?',
        bubble:{left:20,top:16,width:23,tail:{x:70,flip:-1}}},
      {panel:2,speaker:'Jacobo Cinco Razon',text:'¿De que?, escupelo cabeza de rodilla',
        bubble:{left:60,top:15,width:33,tail:{x:28,flip:1}}},
      {panel:2,speaker:'Juan Pollos',text:'De que ElMiMAO$, estará cerrando el show',
        bubble:{left:20,top:13,width:24,tail:{x:66,flip:-1}}},
      {panel:2,speaker:'Jacobo Cinco Razon',text:'¡¿COMOOOO?! Ese inadaptado no puede cerrar el show mas importante de la historia',
        bubble:{left:57,top:14,width:42,tail:{x:28,flip:1}}},
      
        // Viñeta 4
      {panel:3,speaker:'ElMiMAO$',text:'¡QUEEE! ¡Voy a cerrar el show!',
        bubble:{left:9,top:19,width:28,tail:{x:75,flip:-1}}},
      {panel:3,speaker:'Peibol',text:'¡Si! Tienes que demostrarle a todo el mundo lo que vales',
        bubble:{left:51,top:18,width:28,tail:{x:31,flip:1}}},
      {panel:3,speaker:'Peibol',text:'Y callarle la boca a ese tontito',
        bubble:{left:49,top:18,width:21,tail:{x:51,flip:1}}},
    ]
  };

  const COMIC_5_PAGE = {width:1600,height:900};
  const COMIC_5_PANELS = [
    {x:0,y:0,width:800,height:450},
    {x:800,y:0,width:800,height:450},
    {x:0,y:450,width:800,height:450,finalCredits:true}
  ];
  const COMIC_5 = {
    image:'ART/comics/Comic5.jpg',
    alt:'Cómic 5: ElMiMAO$ cierra la noche final',
    page:COMIC_5_PAGE,
    panels:COMIC_5_PANELS,
    dialogues:[
      // Viñeta 1
      {panel:0,speaker:'Fan',text:'¡ElMiMAO$, te amo!',
        bubble:{left:50,top:29,width:19,tail:{x:88,flip:-1}}},
      {panel:0,speaker:'Fan',text:'¡ElMiMAO$, hazme un hijo!',
        bubble:{left:60,top:39,width:16,tail:{x:88,flip:-1}}},
      {panel:0,speaker:'ElMiMAO$',text:'¡Los amo! ¡Gracias totales!',
        bubble:{left:25,top:13,width:19,tail:{x:80,flip:1}}},

      // Viñeta 2
      {panel:1,speaker:'Jacobo Cinco Razon',text:'ElMiMAO$, eres un grande',
        bubble:{left:52,top:14,width:27,tail:{x:49,flip:1}}},
      {panel:1,speaker:'Jacobo Cinco Razon',text:'Te reconozco como el rey del reguetón, y te invito a colaborar en mi próximo disco',
        bubble:{left:52,top:12,width:37,tail:{x:37,flip:1}}},
      {panel:1,speaker:'ElMiMAO$',text:'¡Gracias bro! ¡Es un honor!',
        bubble:{left:20,top:13,width:27,tail:{x:55,flip:-1}}},
      
      // Viñeta 3
      {panel:2,speaker:'ElMiMAO$',text:'¡lO HICE OTRA VEZ BRO!',
        bubble:{left:31,top:8,width:19,tail:{x:80,flip:1}}}
    ]
  };

  const INTRO_COMIC = {
    image:'ART/comics/Comic1.png',
    alt:'Página de cómic de la introducción de ElMiMAO$',
    page:INTRO_COMIC_PAGE,
    panels:INTRO_COMIC_PANELS,
    dialogues:INTRO_COMIC_DIALOGUES
  };

  const COMIC_2 = {
    image:'ART/comics/Comic2.png',
    alt:'Página de cómic: ElMiMAO$ se va en su jet privado',
    page:COMIC_2_PAGE,
    panels:COMIC_2_PANELS,
    dialogues:COMIC_2_DIALOGUES
  };

  const COMIC_25 = {
    image:'ART/comics/Comic2.5.png',
    alt:'Página de cómic: ElMiMAO$ despierta en un hospital de Los Ángeles en 1986',
    page:COMIC_25_PAGE,
    panels:COMIC_25_PANELS,
    dialogues:COMIC_25_DIALOGUES
  };

  const MENU_MUSIC_VOLUME_KEY = 'ritmo-menu-music-volume';

  // Resolución de referencia fija del juego. El marco nunca cambia de tamaño;
  // solo se escala de forma proporcional para caber en la ventana.
  const VIEWPORT_WIDTH  = 1920;
  const VIEWPORT_HEIGHT = 1080;

  // Canciones del menú (los archivos de la carpeta Musica). El título es el que muestra la barra.
  const MENU_TRACKS = [
    {title:'Pro-digio',          src:'Musica/Pro-digio.mp3'},
    {title:'Hazlo Otra Vez',     src:'Musica/HazloOtraVez.mp3'},
    {title:'Me Gustan Loquitas', src:'Musica/MeGustanLoquitas.mp3'},
    {title:'No Me Digas Que No', src:'Musica/NoMeDigasQueNo.mp3'}
  ];
  const MENU_MUSIC_ARTIST     = 'ElMiMAO$';
  const NOW_PLAYING_VISIBLE_MS    = 4000; // la barra se queda visible este tiempo
  const NOW_PLAYING_ANIMATION_MS  = 420;  // duración de la entrada y la salida

  // Secciones del menú de opciones: id de su página y título que se muestra.
  const OPTION_PAGES = {
    audio:      {id:'optionAudio',      label:'AUDIO'},
    difficulty: {id:'optionDifficulty', label:'DIFICULTAD'},
    song:       {id:'optionSong',       label:'CANCIÓN Y MAPA'},
    controls:   {id:'optionControls',   label:'CONTROLES'}
  };

  /* ==========================================================================
     2. ELEMENTOS DE LA PÁGINA
     ========================================================================== */

  const $ = selector => document.querySelector(selector);

  // Pantalla de inicio y sus paneles.
  const startScreen       = $('#startScreen');
  const mainMenu          = $('#mainMenu');
  const levelsPanel       = $('#levelsPanel');
  const creditsPanel      = $('#creditsPanel');
  const finalCreditsPanel = $('#finalCreditsPanel');
  const finalCreditsScroll = $('#finalCreditsScroll');
  const settingsScreen    = $('#settingsScreen');
  const leaderboardScreen = $('#leaderboardScreen');
  const welcomeFlow       = $('#welcomeFlow');
  const storyIntro        = $('#storyIntro');
  const panels = [mainMenu, levelsPanel, creditsPanel, finalCreditsPanel, settingsScreen, leaderboardScreen, welcomeFlow, storyIntro];

  // Introducción de historia.
  const storyLabel     = $('#storySceneLabel');
  const storyTitle     = $('#storySceneTitle');
  const storyText      = $('#storySceneText');
  const storyPanelNumber = $('#storyPanelNumber');
  const storyContinueHint = $('#storyContinueHint');
  const comicIntroView = $('#comicIntroView');
  const comicPanel     = $('#comicPanel');
  const comicArtClip   = $('#comicArtClip');
  const comicPanelArt  = $('#comicPanelArt');
  const comicCutLine   = $('#comicCutLine');
  const comicBubble    = $('#comicBubble');
  const comicSpeaker   = $('#comicSpeaker');
  const comicDialogue  = $('#comicDialogue');
  const comicTail      = $('#comicTail');
  const comicDialogueCount = $('#comicDialogueCount');
  const comicMusic     = $('#comicMusic');
  const comicCaption   = $('#comicCaption');

  // Opciones.
  const backFromSettings = $('#backFromSettings');
  const optionsMenu      = $('#optionsMenu');
  const backToOptions    = $('#backToOptions');
  const optionsTitle     = $('#optionsTitle');
  const optionPages      = Array.from(document.querySelectorAll('.option-page'));

  // Música del menú y barra de la canción que suena.
  const menuMusic = $('#musicaMenu');
  const finalMusic = $('#finalMusic');
  const menuMusicVolume = $('#menuMusicVolume');
  const menuMusicVolumeValue = $('#menuMusicVolumeValue');
  const menuNowPlaying = $('#menuNowPlaying');
  const menuSongTitle = $('#menuSongTitle');
  const menuSongArtist = $('#menuSongArtist');
  const menuSongProgress = $('#menuSongProgress');
  const menuSongProgressFill = $('#menuSongProgressFill');

  /* ==========================================================================
     3. ESTADO
     ========================================================================== */

  let comicPages = [];
  let comicIndex = 0;
  let comicFlow = 'intro';
  let activeDialogueComic = null;      // cómic por viñetas que se está mostrando
  let activeDialogueIndex = 0;         // diálogo actual dentro de ese cómic
  let activeDialoguePanel = 0;         // viñeta actual (también después de los diálogos)
  let activeDialogueOnComplete = null; // qué hacer al terminar el cómic
  let comicFadePending = false;        // evita avanzar durante el fundido a créditos
  let finalCreditsTimer = 0;           // paso automático de la última viñeta a créditos

  let menuTrack = null;          // canción del menú que suena ahora
  let introFinished = false;     // la barra solo puede aparecer al acabar la intro
  let nowPlayingTimer = 0;       // oculta la barra tras unos segundos
  let nowPlayingAnimation = null; // animación de entrada o salida en curso
  let welcomeSlideIndex=0, settingsReturnToWelcome=false;

    /* ==========================================================================
     ANIMACIÓN DE EL MIMAO EN EL MENÚ
     ========================================================================== */

  const menuMimao = $('#menuMimao');

  const MIMAO_FRAMES = 16; 
  const MIMAO_FRAME_DURATION = 150; // ms por frame

  let mimaoFrame = 0;  
  let mimaoLastFrame = 0;
  let mimaoAnimationId = 0;

function animateMimao(timestamp) {
    if (mainMenu.hidden || startScreen.hidden) {
        mimaoAnimationId = 0;
        return;
    }

    if (timestamp - mimaoLastFrame >= MIMAO_FRAME_DURATION) {
        mimaoFrame = (mimaoFrame + 1) % MIMAO_FRAMES;
        mimaoLastFrame = timestamp;
    }

    const position = (mimaoFrame / (MIMAO_FRAMES - 1)) * 100;

    menuMimao.style.backgroundPosition = `${position}% 0`;

    mimaoAnimationId = requestAnimationFrame(animateMimao);
}

function startMimaoAnimation() {
    if (!menuMimao) return;
    if (mimaoAnimationId) return;

    mimaoLastFrame = 0;
    mimaoFrame = 0;
    menuMimao.style.backgroundPosition = "0% 0";

    mimaoAnimationId = requestAnimationFrame(animateMimao);
}

function stopMimaoAnimation() {
    if (mimaoAnimationId) {
        cancelAnimationFrame(mimaoAnimationId);
        mimaoAnimationId = 0;
    }

    mimaoFrame = 0;

    if (menuMimao) {
        menuMimao.style.backgroundPosition = "0% 0";
    }
}

// Iniciar si el juego abre directamente en el menú.
if (mainMenu && !mainMenu.hidden) {
    startMimaoAnimation();
}

  /* ==========================================================================
     4. MÚSICA DEL MENÚ
     ========================================================================== */

  // Elige una canción al azar; evita repetir la que acaba de sonar.
  function pickRandomMenuTrack() {
    let options = MENU_TRACKS;
    if (menuTrack && MENU_TRACKS.length > 1) {
      options = MENU_TRACKS.filter(track => track.src !== menuTrack.src);
    }
    return options[Math.floor(Math.random() * options.length)];
  }

  // Avance de la barra según el minuto actual de la canción.
  function updateNowPlayingProgress() {
    const duration = Number.isFinite(menuMusic.duration) ? menuMusic.duration : 0;
    const percent = duration > 0 ? Math.max(0, Math.min(100, menuMusic.currentTime / duration * 100)) : 0;
    menuSongProgressFill.style.width = `${percent}%`;
    menuSongProgress.setAttribute('aria-valuenow', String(Math.round(percent)));
  }

  // Cambia el texto de la barra para la canción indicada.
  function updateNowPlayingInfo(track) {
    menuSongTitle.textContent = track.title;
    menuSongArtist.textContent = MENU_MUSIC_ARTIST;
  }

  // Muestra la barra deslizándola desde la derecha; se oculta sola a los 4 segundos.
  function showNowPlaying(track) {
    if (!introFinished || startScreen.hidden || mainMenu.hidden) return;

    updateNowPlayingInfo(track);
    updateNowPlayingProgress();
    clearTimeout(nowPlayingTimer);
    if (nowPlayingAnimation) {
      nowPlayingAnimation.cancel();
      nowPlayingAnimation = null;
    }

    menuNowPlaying.hidden = false;
    menuNowPlaying.setAttribute('aria-hidden', 'false');

    const animation = menuNowPlaying.animate([
      {transform:'translateX(calc(100% + 32px))', opacity:0},
      {transform:'translateX(0)', opacity:1}
    ], {duration:NOW_PLAYING_ANIMATION_MS, easing:'cubic-bezier(.2,.8,.25,1)', fill:'both'});

    nowPlayingAnimation = animation;
    animation.onfinish = () => {
      if (nowPlayingAnimation !== animation) return;
      nowPlayingTimer = setTimeout(hideNowPlaying, NOW_PLAYING_VISIBLE_MS);
    };
  }

  // Oculta la barra deslizándola a la derecha (o al instante al salir del menú o parar la música).
  function hideNowPlaying(instant = false) {
    clearTimeout(nowPlayingTimer);
    if (nowPlayingAnimation) {
      nowPlayingAnimation.cancel();
      nowPlayingAnimation = null;
    }
    if (menuNowPlaying.hidden) return;

    if (instant) {
      menuNowPlaying.hidden = true;
      menuNowPlaying.setAttribute('aria-hidden', 'true');
      return;
    }

    const animation = menuNowPlaying.animate([
      {transform:'translateX(0)', opacity:1},
      {transform:'translateX(calc(100% + 32px))', opacity:0}
    ], {duration:NOW_PLAYING_ANIMATION_MS, easing:'ease-in', fill:'both'});

    nowPlayingAnimation = animation;
    animation.onfinish = () => {
      if (nowPlayingAnimation !== animation) return;
      menuNowPlaying.hidden = true;
      menuNowPlaying.setAttribute('aria-hidden', 'true');
      nowPlayingAnimation = null;
    };
  }

  // Reproduce una canción del menú. Con newTrack=true cambia a otra aleatoria
  // (al entrar al menú y cada vez que termina la anterior).
  function playMenuMusic(newTrack = false) {
    if (startScreen.hidden || !storyIntro.hidden) return;

    if (newTrack || !menuTrack) {
      menuTrack = pickRandomMenuTrack();
      menuMusic.src = menuTrack.src;
      menuSongProgressFill.style.width = '0%';
      menuSongProgress.setAttribute('aria-valuenow', '0');
    }

    updateNowPlayingInfo(menuTrack);
    menuMusic.play().then(() => {
      document.removeEventListener('pointerdown', unlockMenuMusic);
      document.removeEventListener('keydown', unlockMenuMusic);
      showNowPlaying(menuTrack);
    }).catch(() => {
      // Si el navegador bloquea el autoplay, el primer gesto del usuario la habilita.
      document.addEventListener('pointerdown', unlockMenuMusic);
      document.addEventListener('keydown', unlockMenuMusic);
    });
  }

  function unlockMenuMusic() {
    // Si ya se salió del menú, no arrancar música encima del juego.
    if (startScreen.hidden || !storyIntro.hidden) {
      document.removeEventListener('pointerdown', unlockMenuMusic);
      document.removeEventListener('keydown', unlockMenuMusic);
      return;
    }
    playMenuMusic();
  }

  // Detiene la música del menú, la regresa al inicio y esconde su barra.
  function stopMenuMusic() {
    menuMusic.pause();
    try { menuMusic.currentTime = 0; } catch (error) {}
    document.removeEventListener('pointerdown', unlockMenuMusic);
    document.removeEventListener('keydown', unlockMenuMusic);
    hideNowPlaying(true);
  }

  // Música de los créditos finales: suena desde el inicio del cómic final.
  function unlockFinalMusic() {
    finalMusic.play().then(() => {
      document.removeEventListener('pointerdown', unlockFinalMusic);
      document.removeEventListener('keydown', unlockFinalMusic);
    }).catch(() => {});
  }

  function startFinalMusic() {
    finalMusic.volume = menuMusic.volume;
    finalMusic.loop = true;
    try { finalMusic.currentTime = 0; } catch (error) {}
    finalMusic.play().then(() => {
      document.removeEventListener('pointerdown', unlockFinalMusic);
      document.removeEventListener('keydown', unlockFinalMusic);
    }).catch(() => {
      document.addEventListener('pointerdown', unlockFinalMusic);
      document.addEventListener('keydown', unlockFinalMusic);
    });
  }

  function stopFinalMusic() {
    finalMusic.pause();
    try { finalMusic.currentTime = 0; } catch (error) {}
    document.removeEventListener('pointerdown', unlockFinalMusic);
    document.removeEventListener('keydown', unlockFinalMusic);
  }

  /* ==========================================================================
     5. NAVEGACIÓN ENTRE PANELES
     ========================================================================== */

  // Muestra solo el panel indicado y oculta los demás.
  function showOnly(panel) {
    for (const item of panels) {
      item.hidden = item !== panel;
    }

    // La barra musical solo se ve en el menú principal.
    if (panel !== mainMenu) {
        hideNowPlaying(true);
    }

    // El Mimao solo aparece en el menú principal.
    if (panel === mainMenu) {
        menuMimao.hidden = false;
        startMimaoAnimation();
    } else {
        stopMimaoAnimation();
        menuMimao.hidden = true;
    }
}
  // Vuelve al menú principal, cancela la introducción si estaba en marcha y pone otra canción.
  function showMainMenu() {
    stopFinalMusic();
    window.clearTimeout(finalCreditsTimer);
    comicFadePending = false;
    storyIntro.hidden = true;
    storyIntro.classList.remove('is-dialogue-comic');
    comicIntroView.hidden = true;
    activeDialogueComic = null;
    activeDialogueOnComplete = null;
    document.body.classList.remove('story-transition');
    startScreen.hidden = false;
    showOnly(mainMenu);
    playMenuMusic(true);
  }

  function showFinalCredits() {
    startScreen.hidden = false;
    showOnly(finalCreditsPanel);
    document.body.classList.remove('story-transition');
  }

  function goToFinalCredits() {
    window.clearTimeout(finalCreditsTimer);
    if (!activeDialogueComic || comicFadePending) return;
    comicFadePending = true;
    const fadeOut = comicPanel.animate(
      [{opacity:1},{opacity:0}],
      {duration:300, easing:'ease-in', fill:'forwards'}
    );
    fadeOut.finished.then(() => {
      fadeOut.cancel();
      if (activeDialogueComic) finishDialogueComic();
      comicFadePending = false;
    });
  }

  /* ==========================================================================
     6. MODO HISTORIA
     ========================================================================== */

  function setComicPanel(def, panel) {
    comicPanel.style.setProperty('--panel-ratio', String(panel.width / panel.height));
    comicPanel.style.aspectRatio = `${panel.width} / ${panel.height}`;
    comicPanelArt.style.width = `${def.page.width / panel.width * 100}%`;
    comicPanelArt.style.left = `${-panel.x / panel.width * 100}%`;
    comicPanelArt.style.top = `${-panel.y / panel.height * 100}%`;
    comicArtClip.style.clipPath = panel.clip || 'none';
    comicCutLine.toggleAttribute('hidden', !panel.clip);
  }

  // Pinta la viñeta activa de un cómic por viñetas. Mientras queden diálogos,
  // la viñeta la marca cada entrada; cuando se acaban, avanza a las viñetas
  // restantes sin burbuja.
  function renderDialogueComic(animatePanel = false) {
    const def = activeDialogueComic;
    if (!def) return;
    comicPanel.dataset.comicFlow = comicFlow;
    const entry = def.dialogues[activeDialogueIndex] || null;
    if (entry) activeDialoguePanel = entry.panel;
    const panel = def.panels[activeDialoguePanel];
    if (!panel) return;
    const panelChanged = comicPanel.dataset.panel !== String(activeDialoguePanel);
    if (panelChanged) {
      setComicPanel(def, panel);
      comicPanel.dataset.panel = String(activeDialoguePanel);
    }
    comicCaption.hidden = !panel.caption;
    comicCaption.textContent = panel.caption || '';
    if (panel.finalCredits && panelChanged) {
      startFinalMusic();
      finalCreditsTimer = window.setTimeout(goToFinalCredits, 4000);
    }

    const spoken = entry && !entry.silent;
    comicMusic.hidden = !(entry && entry.music);
    if (spoken) {
      const bubble = entry.bubble;
      comicBubble.hidden = false;
      comicSpeaker.textContent = entry.speaker;
      comicDialogue.textContent = entry.text;
      comicBubble.dataset.speaker = entry.speaker;
      comicBubble.style.left = `${bubble.left}%`;
      comicBubble.style.top = `${bubble.top}%`;
      comicBubble.style.width = `${bubble.width}%`;
      comicTail.style.left = `${bubble.tail.x}%`;
      comicTail.style.setProperty('--tail-flip', String(bubble.tail.flip || 1));
      const spokenEntries = def.dialogues.filter(item => !item.silent);
      const spokenNumber = def.dialogues.slice(0, activeDialogueIndex + 1).filter(item => !item.silent).length;
      comicDialogueCount.hidden = false;
      comicDialogueCount.textContent = `${String(spokenNumber).padStart(2, '0')} / ${String(spokenEntries.length).padStart(2, '0')}`;
      storyIntro.setAttribute('aria-label', `Cómic: ${entry.speaker}. ${entry.text}`);
    } else {
      comicBubble.hidden = true;
      comicSpeaker.textContent = '';
      comicDialogue.textContent = '';
      comicBubble.removeAttribute('data-speaker');
      comicDialogueCount.hidden = true;
      comicDialogueCount.textContent = '';
      storyIntro.setAttribute('aria-label', `Cómic: viñeta ${activeDialoguePanel + 1} de ${def.panels.length}.`);
    }

    if (animatePanel) {
      if (spoken) {
        comicBubble.animate(
          [{opacity:0, transform:'translateY(8px) scale(.97)'},{opacity:1, transform:'translateY(0) scale(1)'}],
          {duration:SCENE_ANIMATION_MS, easing:'ease-out'}
        );
      }
      if (panelChanged) {
        if (panel.finalCredits) {
          comicPanel.animate(
            [{opacity:0},{opacity:1}],
            {duration:600, easing:'ease-out'}
          );
        } else {
          comicPanel.animate(
            [{opacity:.35, transform:'scale(1.012)'},{opacity:1, transform:'scale(1)'}],
            {duration:SCENE_ANIMATION_MS + 80, easing:'ease-out'}
          );
        }
      }
    }
  }

  // Prepara un cómic por viñetas sin mostrarlo todavía. Cada cómic trae su
  // propia página, sus viñetas y sus diálogos; el callback decide qué sigue.
  function beginDialogueComic(def, onComplete) {
    activeDialogueComic = def;
    activeDialogueOnComplete = onComplete || null;
    window.clearTimeout(finalCreditsTimer);
    comicFadePending = false;
    activeDialogueIndex = 0;
    activeDialoguePanel = def.dialogues[0]?.panel || 0;
    comicPanelArt.src = def.image;
    comicPanelArt.alt = def.alt;
    comicPanel.dataset.panel = '';
    comicBubble.hidden = true;
    comicDialogueCount.hidden = true;
    comicMusic.hidden = true;
    comicCaption.hidden = true;
  }

  function finishDialogueComic() {
    const onComplete = activeDialogueOnComplete;
    activeDialogueComic = null;
    activeDialogueOnComplete = null;
    window.clearTimeout(finalCreditsTimer);
    comicFadePending = false;
    storyIntro.hidden = true;
    comicIntroView.hidden = true;
    storyIntro.classList.remove('is-dialogue-comic');
    comicBubble.hidden = true;
    comicMusic.hidden = true;
    comicCaption.hidden = true;
    if (onComplete) onComplete();
  }

  function renderComicPage() {
    const page = comicPages[comicIndex];
    if (!page) return;
    storyIntro.dataset.scene = String(comicIndex % 3);
    storyIntro.style.setProperty('--comic-art', page.image ? `url("${page.image}")` : 'none');
    storyIntro.style.setProperty('--comic-zoom', String(page.zoom || 1));
    storyIntro.style.setProperty('--comic-focus', page.focus || 'center');
    storyPanelNumber.textContent = `${String(comicIndex + 1).padStart(2, '0')} / ${String(comicPages.length).padStart(2, '0')}`;
    storyLabel.textContent = page.label;
    storyTitle.textContent = page.title;
    storyText.textContent = page.text;
    storyIntro.setAttribute('aria-label', `${page.label}. ${page.title}. ${page.text}`);
    storyContinueHint.textContent = comicIndex === comicPages.length - 1
      ? (comicFlow === 'final' ? 'HAZ CLIC PARA VOLVER AL MENÚ' : comicFlow === 'intro' ? 'HAZ CLIC PARA EMPEZAR' : 'HAZ CLIC PARA CONTINUAR')
      : 'HAZ CLIC PARA CONTINUAR';
    storyIntro.animate([{opacity:0, transform:'scale(1.025)'},{opacity:1, transform:'scale(1)'}], {duration:SCENE_ANIMATION_MS, easing:'ease-out'});
  }

  function showComic(pages, flow) {
    comicPages = pages;
    comicIndex = 0;
    comicFlow = flow;
    storyIntro.classList.remove('is-dialogue-comic');
    comicIntroView.hidden = true;
    document.body.classList.remove('story-transition');
    startScreen.hidden = false;
    showOnly(storyIntro);
    renderComicPage();
  }

  function advanceComic() {
    if (comicFadePending) return;
    // Los cómics por viñetas avanzan un paso por clic: primero sus diálogos y
    // después las viñetas restantes, que se revelan sin burbuja.
    if (activeDialogueComic) {
      const def = activeDialogueComic;
      if (activeDialogueIndex < def.dialogues.length) {
        const nextIndex = activeDialogueIndex + 1;
        if (nextIndex < def.dialogues.length) {
          activeDialogueIndex = nextIndex;
          renderDialogueComic(true);
          return;
        }
        // Último diálogo mostrado: salta a la viñeta que va después de él.
        const lastPanel = def.dialogues[def.dialogues.length - 1].panel;
        activeDialogueIndex = def.dialogues.length;
        activeDialoguePanel = lastPanel + 1;
        if (activeDialoguePanel >= def.panels.length) {
          finishDialogueComic();
          return;
        }
        renderDialogueComic(true);
        return;
      }
      if (activeDialoguePanel + 1 < def.panels.length) {
        activeDialoguePanel++;
        renderDialogueComic(true);
        return;
      }
      if (def.panels[activeDialoguePanel].finalCredits) {
        goToFinalCredits();
        return;
      }
      finishDialogueComic();
      return;
    }

    if (comicIndex + 1 < comicPages.length) {
      comicIndex++;
      renderComicPage();
      return;
    }
    storyIntro.hidden = true;
    if (comicFlow === 'final') {
      showMainMenu();
    } else {
      startScreen.hidden = true;
      document.dispatchEvent(new CustomEvent('rhythm:comic:continue'));
    }
  }

  function startStoryIntro() {
    const input=$('#playerNameInput');
    try{input.value=localStorage.getItem('miab-player-name-v1')||'';}catch(error){}
    welcomeSlideIndex=0;renderWelcomeSlide();document.body.classList.add('welcome-screen-active');showOnly(welcomeFlow);
  }
  function beginStoryComic() {
    document.body.classList.remove('welcome-screen-active');
    stopMenuMusic();
    document.body.classList.add('story-transition');
    startScreen.hidden = false;
    showOnly(storyIntro);
    comicFlow = 'intro';
    beginDialogueComic(INTRO_COMIC, () => {
      startScreen.hidden = true;
      document.body.classList.remove('practice-mode');
      document.dispatchEvent(new Event('rhythm:start'));
    });
    storyIntro.classList.add('is-dialogue-comic');
    comicIntroView.hidden = false;
    storyIntro.hidden = true;
    window.setTimeout(() => {
      document.body.classList.remove('story-transition');
      storyIntro.hidden = false;
      renderDialogueComic(true);
    }, 500);
  }

  function renderWelcomeSlide(){
    welcomeFlow.querySelectorAll('[data-welcome-slide]').forEach(slide=>slide.hidden=Number(slide.dataset.welcomeSlide)!==welcomeSlideIndex);
  }
  function advanceWelcome(){
    if(welcomeSlideIndex===0){
      const input=$('#playerNameInput'),name=input.value.trim().replace(/\s+/g,' ').slice(0,20);
      if(!name){$('#welcomeNameError').hidden=false;input.focus();return;}
      input.value=name;$('#welcomeNameError').hidden=true;
      try{localStorage.setItem('miab-player-name-v1',name);}catch(error){}
      document.dispatchEvent(new CustomEvent('rhythm:player-name',{detail:{name}}));
    }
    if(welcomeSlideIndex<3){welcomeSlideIndex++;renderWelcomeSlide();return;}
    beginStoryComic();
  }
  function handleWelcomeClick(event){
    if(welcomeFlow.hidden)return;
    if(event.target.closest('button,input,select,a,label'))return;
    advanceWelcome();
  }
  function returnToWelcome(){
    settingsReturnToWelcome=false;document.body.classList.add('welcome-screen-active');
    showOnly(welcomeFlow);renderWelcomeSlide();
  }
  // Muestra un cómic por viñetas inmediatamente (sin pantallas intermedias).
  // El fundido a negro ya lo hizo game.js al terminar el nivel.
  function startDialogueComic(def, flow, onComplete) {
    // Detener la música del menú al abrir una viñeta
    stopMenuMusic();

    startScreen.hidden = false;
    showOnly(storyIntro);
    comicFlow = flow;
    beginDialogueComic(def, onComplete);
    storyIntro.classList.add('is-dialogue-comic');
    comicIntroView.hidden = false;
    storyIntro.hidden = false;
    document.body.classList.remove('story-transition');
    renderDialogueComic(true);
  }
  
  // Progresión Nivel 1 → Cómic 2 → Cómic 2.5 → Nivel 2, sin nada en medio.
  function startComic2(onComplete) {
    startDialogueComic(COMIC_2, 'comic2', onComplete);
  }

  function startComic25(onComplete) {
    startDialogueComic(COMIC_25, 'comic25', onComplete);
  }

  function startComic35(onComplete) {
    startDialogueComic(COMIC_35, 'comic35', onComplete);
  }

  function startComic3(onComplete) {
    startDialogueComic(COMIC_3, 'comic3', onComplete);
  }

  function startComic45(onComplete) {
    startDialogueComic(COMIC_45, 'comic45', onComplete);
  }

  function startComic4(onComplete) {
    startDialogueComic(COMIC_4, 'comic4', onComplete);
  }

  function startComic5(onComplete) {
    startDialogueComic(COMIC_5, 'comic5', onComplete);
  }

  /* ==========================================================================
     7. PRÁCTICA
     ========================================================================== */

  // Oculta el menú y avisa al juego para empezar con notas aleatorias.
  function startPractice() {
    stopMenuMusic();
    startScreen.hidden = true;
    document.body.classList.add('practice-mode'); // el CSS oculta la barra de impulso
    document.dispatchEvent(new Event('rhythm:practice'));
  }

  // Sale de la práctica: detiene el juego y vuelve al menú.
  function exitPractice() {
    document.body.classList.remove('practice-mode');
    document.dispatchEvent(new Event('rhythm:stop'));
    showMainMenu();
  }

  /* ==========================================================================
     8. CRÉDITOS, OPCIONES Y LEADERBOARD
     ========================================================================== */

  function openLevels() {
    showOnly(levelsPanel);
  }

  // Inicia un nivel elegido en la galería: primero sus cómics y después el nivel.
  function startLevelFromGallery(index) {
    document.body.classList.remove('welcome-screen-active');
    document.body.classList.remove('practice-mode');
    stopMenuMusic();
    document.dispatchEvent(new Event('rhythm:stop'));
    const goLevel = () => {
      startScreen.hidden = true;
      document.body.classList.remove('story-transition');
      document.dispatchEvent(new CustomEvent('rhythm:gallery-level', {detail:{index}}));
    };
    if (index === 0) startDialogueComic(INTRO_COMIC, 'intro', goLevel);
    else if (index === 1) startComic2(() => startComic25(goLevel));
    else if (index === 2) startComic3(() => startComic35(goLevel));
    else if (index === 3) startComic4(() => startComic45(goLevel));
  }

  function openLeaderboard() {
    showOnly(leaderboardScreen);
  }

  // Muestra el menú de secciones de opciones y oculta todas las páginas.
  function showOptionsHome() {
    optionsMenu.hidden = false;
    backToOptions.hidden = true;
    optionPages.forEach(page => { page.hidden = true; });
    optionsTitle.textContent = 'OPCIONES';
  }

  // Abre las opciones (siempre en el menú de secciones) y pone el foco en el botón de volver.
  function openSettings() {
    settingsReturnToWelcome=!welcomeFlow.hidden;
    showOptionsHome();
    showOnly(settingsScreen);
    backFromSettings.focus();
  }

  // Abre una sección de opciones (audio, dificultad, canción o controles).
  function openOptionPage(name) {
    const page = OPTION_PAGES[name];
    optionsMenu.hidden = true;
    optionPages.forEach(item => { item.hidden = item.id !== page.id; });
    backToOptions.hidden = false;
    optionsTitle.textContent = page.label;
  }

  /* ==========================================================================
     9. TECLA ESCAPE
     ========================================================================== */

  // Escape retrocede un paso: dentro de una sección de opciones vuelve a las opciones;
  // en opciones, leaderboard o introducción vuelve al menú; en práctica sale al menú.
  function handleEscape(event) {
    if (event.key !== 'Escape') return;

    if (!settingsScreen.hidden) {
      event.preventDefault();
      if (backToOptions.hidden) { if(settingsReturnToWelcome)returnToWelcome();else showMainMenu(); }
      else showOptionsHome();
      return;
    }

    if (!leaderboardScreen.hidden || !storyIntro.hidden || !finalCreditsPanel.hidden) {
      event.preventDefault();
      showMainMenu();
      return;
    }

    if (document.body.classList.contains('practice-mode')) {
      event.preventDefault();
      exitPractice();
    }
  }

  /* ==========================================================================
  */
  function handleMenuKeyboard(event){
    if(event.key==='Escape')return;
    if(!welcomeFlow.hidden&&event.code==='Space'){if(event.target.closest('input,textarea'))return;event.preventDefault();event.stopImmediatePropagation();advanceWelcome();return;}
    if(!storyIntro.hidden&&(event.code==='Space'||event.key==='Enter')){event.preventDefault();event.stopImmediatePropagation();advanceComic();return;}
    if(startScreen.hidden||!event.key.startsWith('Arrow'))return;
    const active=document.activeElement;if(active&&/^(INPUT|SELECT|TEXTAREA)$/.test(active.tagName))return;
    const buttons=Array.from(startScreen.querySelectorAll('button:not([disabled])')).filter(b=>!b.closest('[hidden]')&&b.getClientRects().length);
    if(!buttons.length)return;event.preventDefault();event.stopImmediatePropagation();
    let i=buttons.indexOf(active),d=(event.key==='ArrowLeft'||event.key==='ArrowUp')?-1:1;buttons[(i+d+buttons.length)%buttons.length].focus();
  }
  /*
     10. EVENTOS Y ARRANQUE
     ========================================================================== */

  function bindEvents() {
    // Botones del menú principal.
    $('#startButton').addEventListener('click', startStoryIntro);
    $('#practiceButton').addEventListener('click', startPractice);
    $('#exitPracticeButton').addEventListener('click',exitPractice);
    startScreen.addEventListener('click',handleWelcomeClick);
    $('#welcomeSettingsButton').addEventListener('click',()=>{settingsReturnToWelcome=true;openSettings();});
    $('#playerNameInput').addEventListener('input',()=>$('#welcomeNameError').hidden=true);
    $('#openLeaderboardButton').addEventListener('click', openLeaderboard);
    $('#levelsButton').addEventListener('click', openLevels);
    $('#backFromLevels').addEventListener('click', showMainMenu);
    document.querySelectorAll('[data-level]').forEach(button => {
      button.addEventListener('click', () => startLevelFromGallery(Number(button.dataset.level)));
    });
    document.addEventListener('rhythm:gallery-exit', showMainMenu);
    $('#openSettingsButton').addEventListener('click', openSettings);

    // Botón de reiniciar: sale de la práctica y vuelve al menú (game.js también reinicia la partida).
    $('#resetButton').addEventListener('click', () => {
      document.body.classList.remove('practice-mode');
      showMainMenu();
    });

    // Secciones de opciones y su botón de volver.
    document.querySelectorAll('[data-option-page]').forEach(button => {
      button.addEventListener('click', () => openOptionPage(button.dataset.optionPage));
    });
    backToOptions.addEventListener('click', showOptionsHome);

    // Cada clic en el cómic avanza exactamente un cuadro.
    storyIntro.addEventListener('click', advanceComic);

    // Barra temporal de desarrollo: abre un cómic sin pasar por el juego.
    const devComics = {
      intro:[INTRO_COMIC,'intro'], '2':[COMIC_2,'comic2'], '25':[COMIC_25,'comic25'],
      '3':[COMIC_3,'comic3'], '35':[COMIC_35,'comic35'], '4':[COMIC_4,'comic4'],
      '45':[COMIC_45,'comic45'], '5':[COMIC_5,'comic5']
    };
    document.querySelectorAll('[data-dev-comic]').forEach(button => {
      button.addEventListener('click', () => {
        const key = button.dataset.devComic;
        if (key === 'menu') { showMainMenu(); return; }
        const chosen = devComics[key];
        const onComplete = key === '5' ? showFinalCredits : showMainMenu;
        startDialogueComic(chosen[0], chosen[1], onComplete);
      });
    });
    document.addEventListener('rhythm:comic', event => {
      const nextStage = event.detail?.nextStage;
      // Tras el Nivel 1: Cómic 2 → Cómic 2.5 → Nivel 2 (sin ninguna pantalla en medio).
      if (nextStage === 1) {
        startComic2(() => startComic25(() => {
          startScreen.hidden = true;
          document.dispatchEvent(new CustomEvent('rhythm:comic:continue'));
        }));
        return;
      }
      // Al terminar la siguiente canción, mostrar los cómics 3 y 3.5 antes del próximo nivel.
      if (nextStage === 2) {
        startComic3(() => startComic35(() => {
          startScreen.hidden = true;
          document.dispatchEvent(new CustomEvent('rhythm:comic:continue'));
        }));
        return;
      }
      // Al terminar el penúltimo nivel, mostrar los cómics 4 y 4.5 antes del último.
      if (nextStage === 3) {
        startComic4(() => startComic45(() => {
          startScreen.hidden = true;
          document.dispatchEvent(new CustomEvent('rhythm:comic:continue'));
        }));
        return;
      }
    });
    document.addEventListener('rhythm:comic:final', () => {
      startComic5(showFinalCredits);
    });
    document.addEventListener('rhythm:comic:continue', () => document.dispatchEvent(new Event('rhythm:next-stage')));
    $('#backFromCredits').addEventListener('click', showMainMenu);
    finalCreditsPanel.addEventListener('click', showMainMenu);
    finalCreditsScroll.addEventListener('animationend', showMainMenu);
    backFromSettings.addEventListener('click',()=>{if(settingsReturnToWelcome)returnToWelcome();else showMainMenu();});
    $('#backFromLeaderboard').addEventListener('click', showMainMenu);

    // Música del menú: al terminar una canción empieza otra al azar y la barra avanza sola.
    menuMusic.addEventListener('ended', () => {
      if (!startScreen.hidden && storyIntro.hidden) playMenuMusic(true);
    });
    menuMusic.addEventListener('timeupdate', updateNowPlayingProgress);
    menuMusic.addEventListener('loadedmetadata', updateNowPlayingProgress);

    document.addEventListener('keydown', handleEscape);
    document.addEventListener('keydown',handleMenuKeyboard,true);
  }

  // Calcula la escala que hace caber el marco 1920x1080 sin deformarlo.
  // Si la ventana no es 16:9, la diferencia queda como espacio libre centrado.
  function fitGameFrame() {
    const scale = Math.min(
      window.innerWidth / VIEWPORT_WIDTH,
      window.innerHeight / VIEWPORT_HEIGHT
    );
    document.documentElement.style.setProperty('--game-scale', String(scale));
  }

  function init() {
    // Escala proporcional del marco de referencia 1920x1080 (letterboxing).
    fitGameFrame();
    window.addEventListener('resize', fitGameFrame);
    window.addEventListener('orientationchange', fitGameFrame);

    let savedVolume = NaN;
    try {
      const saved = localStorage.getItem(MENU_MUSIC_VOLUME_KEY);
      if (saved !== null) savedVolume = Number(saved);
    } catch (error) {}
    if (Number.isFinite(savedVolume) && savedVolume >= 0 && savedVolume <= 100) {
      menuMusicVolume.value = String(savedVolume);
    }
    menuMusic.volume = Number(menuMusicVolume.value) / 100;
    menuMusicVolumeValue.value = `${menuMusicVolume.value}%`;
    menuMusicVolume.addEventListener('input', event => {
      const value = Number(event.target.value);
      menuMusic.volume = value / 100;
      menuMusicVolumeValue.value = `${value}%`;
      try { localStorage.setItem(MENU_MUSIC_VOLUME_KEY, String(value)); } catch (error) {}
    });
    // Precarga los cómics para que el paso de uno al siguiente no parpadee.
    [INTRO_COMIC, COMIC_2, COMIC_25, COMIC_3, COMIC_35, COMIC_4, COMIC_45, COMIC_5].forEach(def => { const img = new Image(); img.src = def.image; });
    bindEvents();
    // Empieza durante la intro; si falla por las políticas del navegador, espera interacción.
    playMenuMusic(true);

    // El fondo se quita solo al acabar el fade-out, dejando visible el menú existente.
    gameIntroLogo.addEventListener('animationend', () => {
      gameIntro.hidden = true;
      introFinished = true;
      // La barra aparece recién cuando terminó la intro, nunca durante ella.
      if (menuTrack && !menuMusic.paused) showNowPlaying(menuTrack);
    }, {once:true});
  }

  init();
})();
