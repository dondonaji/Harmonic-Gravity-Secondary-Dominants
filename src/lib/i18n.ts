export type Language = 'en' | 'es';

export interface CurriculumLessonI18n {
  id: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  acousticAxiom: string;
  theoreticalExplanation: string;
  keyTakeaway: string;
  interactiveDemo: {
    label: string;
    description: string;
    chord1Name: string;
    chord1Midis: number[];
    chord2Name: string;
    chord2Midis: number[];
  };
  checkpointQuestion: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const CURRICULUM_LESSONS_EN: CurriculumLessonI18n[] = [
  {
    id: 'lesson_1',
    stepNumber: '01',
    title: 'Tonicization vs. Modulation',
    subtitle: 'The Mechanics of Temporary Gravitational Capture',
    acousticAxiom: 'Energy Conservation in Harmonic Fields: A chord can sound like a tonic center without abandoning the parent key.',
    theoreticalExplanation:
      'Modulation permanently relocates the gravitational center of a piece, requiring formal cadence confirmation and sustained thematic statement in the new key. Tonicization, by contrast, is a momentary optical illusion: a single foreign chord (the secondary dominant) points an acoustic arrow at a diatonic chord, crowning it "temporary tonic" for a single breath before the piece resumes its parent key journey.',
    keyTakeaway:
      'Secondary dominants create local high-gravity points without destroying global home key loyalty.',
    interactiveDemo: {
      label: 'Compare Diatonic vs Tonicized Motion to ii (Dm)',
      description: 'Hear how inserting A7 (V⁷/ii) dramatically energizes the arrival at Dm compared to standard diatonic motion.',
      chord1Name: 'A7 (V⁷/ii)',
      chord1Midis: [45, 57, 61, 64, 67],
      chord2Name: 'Dm (ii)',
      chord2Midis: [50, 57, 62, 65],
    },
    checkpointQuestion: {
      question: 'What is the primary operational difference between tonicization and modulation?',
      options: [
        'Tonicization is momentary and returns to the parent key; modulation formally establishes a new permanent key center',
        'Tonicization requires acoustic synthesizers while modulation requires an orchestra',
        'Tonicization only works with minor chords and modulation only with major chords',
        'There is no difference; they are identical musical terms',
      ],
      correctIndex: 0,
      explanation: 'Precisely! Tonicization borrows the dominant chord of a target scale degree for a fleeting moment, without abandoning the original key.',
    },
  },
  {
    id: 'lesson_2',
    stepNumber: '02',
    title: 'The Acoustic Tritone Engine',
    subtitle: '600 Cents of Mathematical & Physical Instability',
    acousticAxiom: 'Frequency Ratio 45:32 (or √2): The exact midpoint of an octave generates maximal acoustic roughness that demands collapse.',
    theoreticalExplanation:
      'Every secondary dominant contains a dominant seventh structure: Root, Major 3rd, Perfect 5th, and minor 7th. The 3rd and the 7th form an interval of an Augmented 4th / Diminished 5th (the tritone). In acoustic physics, this interval has complex non-harmonic beating. The 3rd (leading tone) has acoustic inertia pulling UP (+1 semitone), while the 7th has inertia pulling DOWN (-1 or -2 semitones). When they resolve in contrary motion, the tension completely dissipates.',
    keyTakeaway:
      'The tritone is the engine of tonal movement: its contrary-motion collapse into root & third is the bedrock of Western harmony.',
    interactiveDemo: {
      label: 'Hear the Tritone Tension Collapse',
      description: 'Listen to the C# and G tritone inside A7 collapse directly into the D and F notes of D minor.',
      chord1Name: 'A7 Tritone Core (C#4 + G4)',
      chord1Midis: [61, 67],
      chord2Name: 'Resolved Dyad (D4 + F4)',
      chord2Midis: [62, 65],
    },
    checkpointQuestion: {
      question: 'In the secondary dominant V⁷/V (D7 in C major), which two notes form the acoustic tritone?',
      options: [
        'F# (the 3rd) and C (the 7th)',
        'D (the root) and A (the 5th)',
        'C and G',
        'F# and D',
      ],
      correctIndex: 0,
      explanation: 'Correct! F# is the major third (secondary leading tone) and C is the minor 7th. Their interval is a diminished 5th (tritone), pulling to G and B.',
    },
  },
  {
    id: 'lesson_3',
    stepNumber: '03',
    title: 'The Five Secondary Dominants',
    subtitle: 'Cataloging V⁷/ii, V⁷/iii, V⁷/IV, V⁷/V, and V⁷/vi',
    acousticAxiom: 'Acoustic Root Stability: Only degrees with a consonant perfect 5th triad (3:2) can sustain tonicization.',
    theoreticalExplanation:
      'In any major key, five degrees can be tonicized: ii, iii, IV, V, and vi. Degree I cannot have a secondary dominant because its dominant is the primary dominant (V7). Degree vii° cannot be tonicized in functional tonal harmony because a diminished triad lacks the stable perfect fifth needed to sound like a restful tonic arrival. Each of the five secondary dominants injects a specific foreign accidental: V⁷/ii injects #1, V⁷/iii injects #2 and #5, V⁷/IV injects b7, V⁷/V injects #4, and V⁷/vi injects #5.',
    keyTakeaway:
      'Only 5 secondary dominants exist in major keys. Memorizing their injected accidentals (#1, #2, b7, #4, #5) unlocks instant score analysis.',
    interactiveDemo: {
      label: 'Audition V⁷/IV (Blues / Gospel Shift)',
      description: 'Hear C7 inject Bb to transform the home C chord into an active vector launching toward F major.',
      chord1Name: 'C7 (V⁷/IV)',
      chord1Midis: [48, 52, 55, 58],
      chord2Name: 'F (IV)',
      chord2Midis: [53, 57, 60],
    },
    checkpointQuestion: {
      question: 'Why does the leading tone degree (vii°) in major keys not have a functional secondary dominant (V⁷/vii°)?',
      options: [
        'Because the vii° triad is diminished and lacks the stable 3:2 perfect fifth needed for the ear to accept it as a resting tonic',
        'Because vii° already has too many sharps',
        'Because Bach forbade the use of vii° in choral music',
        'Because diminished chords only exist in jazz',
      ],
      correctIndex: 0,
      explanation: 'Spot on! The ear requires a stable perfect fifth (3:2 frequency ratio) to perceive a chord as a tonic arrival point.',
    },
  },
  {
    id: 'lesson_4',
    stepNumber: '04',
    title: 'Voice Leading Architecture',
    subtitle: 'Strict Four-Part Galilean Motion Rules',
    acousticAxiom: 'Minimal Effort Principle: Voices should travel the shortest acoustic distance to release maximal harmonic tension.',
    theoreticalExplanation:
      'When resolving a secondary dominant to its target chord, voice leading follows 4 scientific laws: 1. Bass leaps down a P5 (or up a P4) obeying the circle of fifths. 2. The injected leading tone (3rd) MUST resolve UP by half-step (+1 st) to the target root. 3. The 7th MUST resolve DOWN by step (-1 or -2 st) to the target 3rd. 4. The 5th moves smoothly to a common tone or step to the target 5th.',
    keyTakeaway:
      'Violating leading-tone resolution robs the secondary dominant of its gravitational payoff.',
    interactiveDemo: {
      label: 'Experience Leading Tone Upward Snap',
      description: 'Listen to the leading tone C# in A7 snap strictly up by 1 semitone into D.',
      chord1Name: 'A7 Voice Leading Voicing',
      chord1Midis: [45, 57, 61, 67],
      chord2Name: 'Dm Voice Leading Voicing',
      chord2Midis: [50, 57, 62, 65],
    },
    checkpointQuestion: {
      question: 'In four-part harmony, what is the mandatory resolution direction for the minor 7th of any dominant chord?',
      options: [
        'Strictly DOWN by step to the 3rd of the target chord',
        'Strictly UP by half-step to the octave',
        'It must remain on the same note as a pedal tone',
        'It leaps freely by an octave',
      ],
      correctIndex: 0,
      explanation: 'Accurate! The 7th resolves downward by step to complete the tritone collapse into the target chord third.',
    },
  },
  {
    id: 'lesson_5',
    stepNumber: '05',
    title: 'Extended Chains & Secondary ii-V Pairs',
    subtitle: 'Jazz Cycles and Chain Reactions (V/V/V)',
    acousticAxiom: 'Recursive Harmonic Induction: Any dominant chord can itself be tonicized by its own secondary dominant.',
    theoreticalExplanation:
      'In Bebop and American Songbook standards (like Stevie Wonder, Duke Ellington, and Charlie Parker), secondary dominants are chained around the circle of fifths: E7 → A7 → D7 → G7 → C. Furthermore, jazz composers frequently interpolate a related minor chord in front of any secondary dominant, creating a "secondary ii-V" pair (e.g. [Em7b5 - A7] → Dm). This compounds harmonic anticipation.',
    keyTakeaway:
      'Chain reactions around the circle of fifths create unstoppable forward momentum in jazz, funk, and musical theater.',
    interactiveDemo: {
      label: 'Play a 3-Link Dominant Chain',
      description: 'Hear A7 → D7 → G7 → C resolve recursively around the circle of fifths.',
      chord1Name: 'A7 → D7 Chain Link',
      chord1Midis: [45, 57, 61, 67],
      chord2Name: 'D7 → G7 Chain Link',
      chord2Midis: [50, 54, 57, 60],
    },
    checkpointQuestion: {
      question: 'If you want to tonicize the secondary dominant D7 (which is V⁷/V in C), what chord would be V⁷/V/V?',
      options: [
        'A7 (the dominant of D)',
        'E7',
        'G7',
        'B7',
      ],
      correctIndex: 0,
      explanation: 'Brilliant! D is the dominant of G, and A is the dominant of D. Therefore, A7 is the dominant of the dominant of the dominant (V⁷/V/V)!',
    },
  },
];

export const CURRICULUM_LESSONS_ES: CurriculumLessonI18n[] = [
  {
    id: 'lesson_1',
    stepNumber: '01',
    title: 'Tonicalización vs. Modulación',
    subtitle: 'Mecánica de Captura Gravitacional Temporal',
    acousticAxiom: 'Conservación de Energía en Campos Armónicos: Un acorde puede sonar como centro tonal sin abandonar la tonalidad principal.',
    theoreticalExplanation:
      'La modulación traslada de forma permanente el centro gravitacional de una obra, exigiendo una cadencia de confirmación formal y desarrollo temático en la nueva tonalidad. La tonicalización, por el contrario, es una ilusión óptica momentánea: un solo acorde foráneo (la dominante secundaria) apunta una flecha acústica hacia un acorde diatónico, coronándolo como "tónica temporal" por un instante antes de continuar el viaje en la tonalidad de origen.',
    keyTakeaway:
      'Las dominantes secundarias crean puntos locales de alta gravedad sin romper la lealtad a la tonalidad matriz.',
    interactiveDemo: {
      label: 'Comparar Movimiento Diatónico vs Tonicalizado hacia ii (Rem)',
      description: 'Escucha cómo insertar A7 (V⁷/ii) energiza dramáticamente la llegada a Rem en comparación con el paso diatónico ordinario.',
      chord1Name: 'A7 (V⁷/ii)',
      chord1Midis: [45, 57, 61, 64, 67],
      chord2Name: 'Dm (ii)',
      chord2Midis: [50, 57, 62, 65],
    },
    checkpointQuestion: {
      question: '¿Cuál es la diferencia operativa fundamental entre tonicalización y modulación?',
      options: [
        'La tonicalización es momentánea y retorna a la tonalidad original; la modulación establece un nuevo centro tonal duradero',
        'La tonicalización requiere sintetizadores acústicos y la modulación una orquesta',
        'La tonicalización solo funciona con acordes menores y la modulación solo con mayores',
        'No hay ninguna diferencia; son términos musicales sinónimos',
      ],
      correctIndex: 0,
      explanation: '¡Exacto! La tonicalización toma prestada la dominante de un grado de destino por un breve instante sin abandonar la tonalidad original.',
    },
  },
  {
    id: 'lesson_2',
    stepNumber: '02',
    title: 'El Motor Acústico del Tritono',
    subtitle: '600 Cents de Inestabilidad Matemática y Física',
    acousticAxiom: 'Relación de Frecuencia 45:32 (o √2): El punto medio exacto de la octava genera una rugosidad acústica que exige colapso resolutivo.',
    theoreticalExplanation:
      'Toda dominante secundaria contiene una estructura de séptima dominante: Fundamental, 3ª Mayor, 5ª Justa y 7ª Menor. La 3ª y la 7ª forman un intervalo de 4ª Aumentada / 5ª Disminuida (el tritono). En acústica física, este intervalo produce pulsaciones complejas no armónicas. La 3ª (sensible) tiene inercia hacia ARRIBA (+1 semitono), mientras que la 7ª tiene inercia hacia ABAJO (-1 o -2 semitonos). Al resolver en movimiento contrario, la tensión se disipa por completo.',
    keyTakeaway:
      'El tritono es el motor del movimiento tonal: su resolución en movimiento contrario hacia fundamental y tercera es el pilar de la armonía occidental.',
    interactiveDemo: {
      label: 'Escucha el Colapso de la Tensión del Tritono',
      description: 'Escucha cómo el tritono C# y G dentro de A7 colapsa directamente en las notas D y F de Re menor.',
      chord1Name: 'Núcleo del Tritono A7 (C#4 + G4)',
      chord1Midis: [61, 67],
      chord2Name: 'Díada Resuelta (D4 + F4)',
      chord2Midis: [62, 65],
    },
    checkpointQuestion: {
      question: 'En la dominante secundaria V⁷/V (D7 en Do mayor), ¿cuáles dos notas forman el tritono acústico?',
      options: [
        'F# (la 3ª) y C (la 7ª)',
        'D (la fundamental) y A (la 5ª)',
        'C y G',
        'F# y D',
      ],
      correctIndex: 0,
      explanation: '¡Correcto! F# es la tercera mayor (sensible secundaria) y C es la séptima menor. Su intervalo es de 5ª disminuida (tritono), que resuelve a G y B.',
    },
  },
  {
    id: 'lesson_3',
    stepNumber: '03',
    title: 'Las Cinco Dominantes Secundarias',
    subtitle: 'Catálogo de V⁷/ii, V⁷/iii, V⁷/IV, V⁷/V y V⁷/vi',
    acousticAxiom: 'Estabilidad de Fundamental Acústica: Solo los grados con tríada de 5ª justa consonante (3:2) pueden sostener una tonicalización.',
    theoreticalExplanation:
      'En cualquier tonalidad mayor existen cinco grados tonicalizables: ii, iii, IV, V y vi. El grado I no posee dominante secundaria porque su dominante es la primaria (V7). El grado vii° no se tonicaliza en la armonía funcional porque una tríada disminuida carece de la 5ª justa estable necesaria para sonar como reposo tonal. Cada una inyecta una alteración cromática específica: V⁷/ii inyecta #1, V⁷/iii inyecta #2 y #5, V⁷/IV inyecta b7, V⁷/V inyecta #4, y V⁷/vi inyecta #5.',
    keyTakeaway:
      'Solo existen 5 dominantes secundarias en modos mayores. Memorizar sus alteraciones inyectadas (#1, #2, b7, #4, #5) acelera el análisis visual auditivo.',
    interactiveDemo: {
      label: 'Audición de V⁷/IV (Giro Blues / Gospel)',
      description: 'Escucha cómo C7 inyecta Bb para transformar el acorde base C en un vector activo disparado hacia Fa mayor.',
      chord1Name: 'C7 (V⁷/IV)',
      chord1Midis: [48, 52, 55, 58],
      chord2Name: 'F (IV)',
      chord2Midis: [53, 57, 60],
    },
    checkpointQuestion: {
      question: '¿Por qué el grado sensible (vii°) en modos mayores carece de dominante secundaria funcional (V⁷/vii°)?',
      options: [
        'Porque la tríada vii° es disminuida y carece de la 5ª justa estable (3:2) requerida para que el oído la acepte como tónica de llegada',
        'Porque vii° ya tiene demasiados sostenidos',
        'Porque Bach prohibió el uso de vii° en la música coral',
        'Porque los acordes disminuidos solo pertenecen al jazz moderno',
      ],
      correctIndex: 0,
      explanation: '¡Exacto! El sistema auditivo humano exige una quinta justa acústicamente pura (3:2) para percibir un acorde como reposo tonal.',
    },
  },
  {
    id: 'lesson_4',
    stepNumber: '04',
    title: 'Arquitectura de Conducción de Voces',
    subtitle: 'Leyes Galileanas de Movimiento a Cuatro Partes',
    acousticAxiom: 'Principio de Esfuerzo Mínimo: Las voces deben recorrer la menor distancia acústica posible para liberar la máxima tensión armónica.',
    theoreticalExplanation:
      'Al resolver una dominante secundaria en su acorde objetivo, la conducción de voces sigue 4 leyes científicas: 1. El bajo salta una 5ª descendente (o 4ª ascendente) obedeciendo el círculo de quintas. 2. La sensible inyectada (3ª) DEBE resolver obligatoriamente hacia ARRIBA por semitono (+1 st) a la fundamental de destino. 3. La 7ª DEBE resolver hacia ABAJO por grado conjunto (-1 o -2 st) a la 3ª de destino. 4. La 5ª se enlaza suavemente por nota común o paso a la 5ª de destino.',
    keyTakeaway:
      'Omitir la resolución de la sensible artificial priva a la dominante secundaria de su descarga gravitacional.',
    interactiveDemo: {
      label: 'Sentir el Salto Ascendente de la Sensible',
      description: 'Escucha cómo la sensible artificial C# en A7 asciende estrictamente por un semitono hacia D.',
      chord1Name: 'Enlace de Voces A7',
      chord1Midis: [45, 57, 61, 67],
      chord2Name: 'Enlace de Voces Dm',
      chord2Midis: [50, 57, 62, 65],
    },
    checkpointQuestion: {
      question: 'En armonía a cuatro partes, ¿cuál es la dirección obligatoria de resolución para la 7ª menor de cualquier acorde dominante?',
      options: [
        'Estrictamente hacia ABAJO por grado conjunto a la 3ª del acorde de destino',
        'Estrictamente hacia ARRIBA por semitono a la octava',
        'Debe mantenerse en la misma nota como pedal estático',
        'Salta libremente un intervalo de octava',
      ],
      correctIndex: 0,
      explanation: '¡Correcto! La 7ª desciende por grado conjunto para completar el colapso del tritono en la tercera del acorde objetivo.',
    },
  },
  {
    id: 'lesson_5',
    stepNumber: '05',
    title: 'Cadenas Extendidas y Pares ii-V Secundarios',
    subtitle: 'Ciclos de Jazz y Reacciones en Cadena (V/V/V)',
    acousticAxiom: 'Inducción Armónica Recursiva: Cualquier acorde dominante puede ser tonicalizado a su vez por su propia dominante secundaria.',
    theoreticalExplanation:
      'En el Bebop y en los estándares del Great American Songbook (Stevie Wonder, Duke Ellington, Charlie Parker), las dominantes secundarias se encadenan por el círculo de quintas: E7 → A7 → D7 → G7 → C. Además, los compositores frecuentemente interpolan un acorde menor relacionado antes de cada dominante, formando un par "ii-V secundario" (ej. [Em7b5 - A7] → Dm), lo cual multiplica la anticipación armónica.',
    keyTakeaway:
      'Las reacciones en cadena sobre el círculo de quintas generan un impulso hacia adelante irresistible en el jazz, funk y pop moderno.',
    interactiveDemo: {
      label: 'Tocar una Cadena Dominante de 3 Eslabones',
      description: 'Escucha cómo A7 → D7 → G7 → C resuelven de forma recursiva a través del círculo de quintas.',
      chord1Name: 'Eslabón A7 → D7',
      chord1Midis: [45, 57, 61, 67],
      chord2Name: 'Eslabón D7 → G7',
      chord2Midis: [50, 54, 57, 60],
    },
    checkpointQuestion: {
      question: 'Si deseas tonicalizar la dominante secundaria D7 (que es V⁷/V en Do mayor), ¿qué acorde sería V⁷/V/V?',
      options: [
        'A7 (la dominante de Re)',
        'E7',
        'G7',
        'B7',
      ],
      correctIndex: 0,
      explanation: '¡Brillante! D es la dominante de G, y A es la dominante de D. Por lo tanto, A7 es la dominante de la dominante de la dominante (V⁷/V/V).',
    },
  },
];

export const UI_STRINGS = {
  en: {
    // Header & Telemetry
    workstation: '[ 01 ] WORKSTATION',
    theoryLearn: '[ 02 ] THEORY LEARN',
    uiLearn: '[ 03 ] UI LEARN',
    playRoom: '[ 04 ] PLAY ROOM',
    songs: '[ 05 ] SONGS',
    builder: '[ 06 ] BUILDER',
    orbit: '[ 07 ] ORBIT',
    physics: '[ 08 ] PHYSICS',
    tonicLabel: 'TONIC',
    liveRec: 'LIVE REC',
    params: 'PARAMS',
    legend: 'LEGEND',
    soundEngine: 'SOUND ENGINE',
    transposeDown: 'Transpose Root Down 1 Semitone (←)',
    transposeUp: 'Transpose Root Up 1 Semitone (→)',
    selectRootPrompt: 'Select 12-TET Root Pitch Class:',
    
    // Target Chord Explanation
    whatIsTargetTitle: 'What is the Target Chord (Acorde Diana)?',
    whatIsTargetDesc: 'In secondary dominants, the Target Chord is the diatonic degree (ii, iii, IV, V, or vi) where the secondary dominant resolves. The secondary dominant acts as an acoustic arrow launching toward that target as if it were a temporary tonic.',
    
    // Tonal Center & Diatonic Field
    tonalCenterTitle: 'TONAL CENTER & ROOT TRANSPOSITION',
    tonalCenterDesc: 'Touch any root key to audition its full major triad immediately. Swipe or use chevrons to transpose ±1 semitone.',
    diatonicFieldTitle: 'DIATONIC FIELD & TARGET ANCHORS',
    diatonicFieldDesc: 'These are the diatonic degrees available as targets (ii, iii, IV, V, vi). vii° is omitted due to diminished triad instability.',
    
    // Applied Chord Modes
    modeSecDoms: '1. SECONDARY DOMINANTS (V7 / x)',
    modeExt251: '2. EXTENDED 2-5-1s [ ii7/x - V7/x ]',
    modeSubV7: '3. TRITONE SUBS (subV7 / x)',
    
    // Performance Deck
    performanceDeck: 'TACTILE PERFORMANCE DECK',
    instantCadenceResolution: 'INSTANT CADENCE RESOLUTION',
    resolveCadenceBtn: 'RESOLVE CADENCE (V7 → TARGET)',
    resolving: 'RESOLVING CADENCE...',
    dragToScrub: 'DRAG TO SCRUB TENSION',
    strumDominant: 'STRUM DOMINANT',
    arpTarget: 'ARP TARGET',
    latchDrone: 'SUSTAIN DRONE',
    tritonePair: 'TRITONE PAIR',
    
    // Common Actions
    normalVoicing: 'PLAY CHORD',
    bassVoicing: '▼ -1 BASS',
    injectedNote: 'Injected Accidental',
    temporaryLeadingTone: 'Temporary Leading Tone',
    targetResolution: 'Target Resolution',
    voiceLeadingRules: 'VOICE LEADING RULES',
    ruleLeadingTone: 'Leading Tone (+1 st) must resolve strictly UP to target root',
    ruleSeventh: 'Minor 7th (-1 / -2 st) must resolve strictly DOWN to target 3rd',
  },
  es: {
    // Header & Telemetry
    workstation: '[ 01 ] CONSOLA',
    theoryLearn: '[ 02 ] TEORÍA',
    uiLearn: '[ 03 ] GUÍA RÁPIDA',
    playRoom: '[ 04 ] ENTRENADOR AUDITIVO',
    songs: '[ 05 ] CANCIONES',
    builder: '[ 06 ] CONSTRUCTOR',
    orbit: '[ 07 ] ÓRBITA',
    physics: '[ 08 ] FÍSICA',
    tonicLabel: 'TÓNICA',
    params: 'PARÁMETROS',
    legend: 'LEYENDA',
    soundEngine: 'MOTOR SONORO',
    transposeDown: 'Transponer 1 Semitono Abajo (←)',
    transposeUp: 'Transponer 1 Semitono Arriba (→)',
    selectRootPrompt: 'Seleccionar Clase de Altura 12-TET:',
    
    // Target Chord Explanation
    whatIsTargetTitle: '¿Qué es el Acorde Diana?',
    whatIsTargetDesc: 'En las dominantes secundarias, el Acorde Diana (o acorde objetivo de llegada) es el grado diatónico de la escala (ii, iii, IV, V o vi) hacia el cual apunta la dominante secundaria. La dominante secundaria actúa como una flecha acústica que inyecta una nota artificial para coronar a ese acorde diana como una tónica temporal.',

    // Tonal Center & Diatonic Field
    tonalCenterTitle: 'CENTRO TONAL Y TRANSPOSICIÓN',
    tonalCenterDesc: 'Toca cualquier clave fundamental para hacer sonar su tríada mayor completa al instante. Desliza o usa los chevrons para transponer ±1 semitono.',
    diatonicFieldTitle: 'CAMPO DIATÓNICO Y ACORDES DIANA',
    diatonicFieldDesc: 'Estos son los grados diatónicos disponibles como diana (ii, iii, IV, V, vi). vii° se omite por la inestabilidad de la tríada disminuida.',
    
    // Applied Chord Modes
    modeSecDoms: '1. DOMINANTES SECUNDARIAS (V7 / x)',
    modeExt251: '2. 2-5-1 SECUNDARIAS [ ii7/x - V7/x ]',
    modeSubV7: '3. SUSTITUTOS DE TRITONO (subV7 / x)',
    
    // Performance Deck
    performanceDeck: 'CONSOLA TÁCTIL DE RENDIMIENTO',
    instantCadenceResolution: 'RESOLUCIÓN INSTANTÁNEA DE CADENCIA',
    resolveCadenceBtn: 'RESOLVER CADENCIA (V7 → DIANA)',
    resolving: 'RESOLVIENDO CADENCIA...',
    dragToScrub: 'DESLIZA PARA MODULAR TENSIÓN',
    strumDominant: 'RASGUEAR DOMINANTE',
    arpTarget: 'ARPEGIAR DIANA',
    latchDrone: 'SOSTENER PEDAL',
    tritonePair: 'PAR TRITONO',
    
    // Common Actions
    normalVoicing: 'TOCAR ACORDE',
    bassVoicing: '▼ -1 GRAVE',
    injectedNote: 'Alteración Inyectada',
    temporaryLeadingTone: 'Sensible Temporal',
    targetResolution: 'Resolución en Diana',
    voiceLeadingRules: 'LEYES DE CONDUCCIÓN DE VOCES',
    ruleLeadingTone: 'La sensible (+1 st) DEBE resolver hacia ARRIBA a la fundamental de la diana',
    ruleSeventh: 'La 7ª menor (-1 / -2 st) DEBE resolver hacia ABAJO a la 3ª de la diana',
  },
};
