"use strict";
/* Tutte le frasi della storia (narrazione, dialoghi, scelte, obiettivi, schede), capitolo per capitolo.
   Si possono correggere qui senza toccare il codice. Il nome di ogni frase (es. napoli_014) è quello
   usato nei file src/story/*.js; il commento dice in che riga del capitolo compare la prima volta.
   Le poche frasi che contengono un numero o un nome che cambia (es. «'+best+' rimbalzi») restano nel codice. */
const TESTI = Object.freeze({

  /* ===== guerra ===== */
  guerra_001: "Ricordo · Napoli, 1943",  // guerra.js:7
  guerra_002: "Segui mammà fino al RICOVERO, in piazza",  // guerra.js:7
  guerra_003: "UN RICORDO",  // guerra.js:8
  guerra_004: "Le sirene",  // guerra.js:8
  guerra_005: "Napoli · 1943",  // guerra.js:8
  guerra_006: "<p>Prima del treno c'è stata la guerra. Amerigo era piccolissimo, ma certe notti non si dimenticano.</p>",  // guerra.js:8
  guerra_007: "Nel romanzo la guerra è appena finita e pesa su tutto: la fame, le case distrutte, gli uomini che non tornano. Questa scena del rifugio è inventata per il gioco, per far vedere da dove arriva Amerigo.",  // guerra.js:9
  guerra_008: "Il film racconta soprattutto il dopoguerra. Questa scena del rifugio è inventata per il gioco, come un ricordo d'infanzia.",  // guerra.js:9
  guerra_009: "Mamma Antonietta",  // guerra.js:10
  guerra_010: "Avevo quattro anni. Mi ricordo il suono delle sirene: un lamento lungo, che saliva e scendeva sopra i tetti.",  // guerra.js:13
  guerra_011: "Avevo quattro anni. Ricordo ancora le sirene: un lamento lungo, che saliva e scendeva sopra i tetti.",  // guerra.js:13
  guerra_012: "Amerì! Scetate! Al ricovero, curre! Stammi dietro e non ti fermare!",  // guerra.js:14
  guerra_013: "Segui mammà ed evita i cerchi rossi!",  // guerra.js:15
  guerra_014: "Rialzati, Amerì!",  // guerra.js:25
  guerra_015: "Mammà ti aspetta!",  // guerra.js:25
  guerra_016: "Ricordo · Il ricovero",  // guerra.js:30
  guerra_017: "Siediti vicino a mammà",  // guerra.js:30
  guerra_018: "Una vicina",  // guerra.js:32
  guerra_019: "Zi' Nicola",  // guerra.js:33
  guerra_020: "Nel ricovero c'era odore di terra bagnata e di candele. Ogni tanto il soffitto tremava, e la polvere scendeva sulle nostre teste.",  // guerra.js:36
  guerra_021: "Nel ricovero c'era odore di terra bagnata e di candele. Ogni tanto il soffitto tremava.",  // guerra.js:36
  guerra_022: "Parla con la vicina",  // guerra.js:37
  guerra_023: "Zitto, zitto, criatura mia… passa, passa. Mo' passa.",  // guerra.js:37
  guerra_024: "Parla con Zi' Nicola",  // guerra.js:38
  guerra_025: "Questa guerra ce la siamo trovata in casa, guagliò. Ma finisce. Tutto finisce, pure le cose brutte.",  // guerra.js:38
  guerra_026: "Mammà… ho paura.",  // guerra.js:40
  guerra_027: "Stringi la mano di mammà",  // guerra.js:41
  guerra_028: "Conta le candele per non pensarci",  // guerra.js:41
  guerra_029: "Una, due, tre candele. Poi ricominciavo. Mammà mi guardava contare.",  // guerra.js:42
  guerra_030: "Mia madre non cantava mai. Quella notte cantò, piano piano, solo per me.",  // guerra.js:44
  guerra_031: "Duorme, Amerì. Passa tutto.",  // guerra.js:45
  guerra_032: "Mi addormentai con la testa sulle sue ginocchia. È l'unica volta che ricordo le sue mani ferme.",  // guerra.js:46
  guerra_033: "Quando uscimmo, metà del vicolo non c'era più. Ma noi c'eravamo.",  // guerra.js:49
  guerra_034: "Napoli sotto le bombe",  // guerra.js:50
  guerra_035: "Napoli fu una delle città italiane più colpite dai bombardamenti della Seconda guerra mondiale. Nel settembre 1943 la popolazione insorse contro l'occupazione tedesca: sono le «Quattro giornate di Napoli».",  // guerra.js:50

  /* ===== napoli ===== */
  napoli_001: "COMITATO PER LA SALVEZZA DEI BAMBINI",  // napoli.js:7
  napoli_002: "La compagna del Comitato",  // napoli.js:8
  napoli_003: "Il dottore",  // napoli.js:9
  napoli_004: "Parla con la compagna del Comitato",  // napoli.js:11
  napoli_005: "Vuoi partire pure tu, guagliò? Prima ci vuole la firma di tua madre.",  // napoli.js:12
  napoli_006: "Il cartellino tienilo al collo e non lo levare fino a che non arrivi. Mo' corri alla stazione!",  // napoli.js:13
  napoli_007: "Davanti al tavolo c'è la fila: mamme col fazzoletto in testa, bambini scalzi. Qualcuno piange, qualcuno ride, qualcuno si fa il segno della croce.",  // napoli.js:15
  napoli_008: "Nome e cognome?",  // napoli.js:16
  napoli_009: "Amerigo Speranza.",  // napoli.js:17
  napoli_010: "Speranza Amerigo, figlio di Antonietta.",  // napoli.js:17
  napoli_011: "Quanti anni tieni?",  // napoli.js:18
  napoli_012: "Sette… quasi otto!",  // napoli.js:19
  napoli_013: "Quasi otto, eh? Allora sei un ometto.",  // napoli.js:20
  napoli_014: "Sette anni. Bene.",  // napoli.js:20
  napoli_015: "La firma di tua madre c'è. Mo' fatti guardare un momento dal dottore.",  // napoli.js:21
  napoli_016: "Vieni qua. Apri la bocca e di' trentatré.",  // napoli.js:23
  napoli_017: "Trentatré… ma pecché?",  // napoli.js:24
  napoli_018: "Sano come un pesce. Un poco secco, ma al Nord ti rimettono in sesto. Pidocchi? Niente. Bravo.",  // napoli.js:25
  napoli_019: "Questo è il tuo cartellino, col numero. Te lo appendi al collo e non lo levi fino a che non arrivi.",  // napoli.js:27
  napoli_020: "Hai ricevuto il cartellino col numero",  // napoli.js:28
  napoli_021: "Sul cartellino c'è un numero scritto con la penna. È la prima cosa al mondo che è solo mia.",  // napoli.js:29
  napoli_022: "Lo strillone",  // napoli.js:32
  napoli_023: "Parla con lo strillone",  // napoli.js:33
  napoli_024: "Edizione straordinaria! Partono i treni dei bambini per il Nord! Cinque lire il giornale!",  // napoli.js:33
  napoli_025: "Che c'è scritto, di preciso?",  // napoli.js:34
  napoli_026: "Io non lo so leggere bene…",  // napoli.js:34
  napoli_027: "C'è scritto che al Nord le famiglie degli operai e dei contadini aspettano i bambini di Napoli. A Modena, a Bologna, a Reggio.",  // napoli.js:35
  napoli_028: "Manco io! Ma lo strillo lo stesso: chi lo compra se lo legge.",  // napoli.js:35
  napoli_029: "La comare",  // napoli.js:37
  napoli_030: "Parla con la comare",  // napoli.js:38
  napoli_031: "Guagliò, statte accorto. Quelli del treno i bambini li portano in Russia, e non li vedi più.",  // napoli.js:38
  napoli_032: "E chi ve l'ha detto?",  // napoli.js:39
  napoli_033: "Maddalena dice che sono chiacchiere.",  // napoli.js:39
  napoli_034: "Lo dicono tutti! Al mercato le notizie arrivano prima dei giornali.",  // napoli.js:40
  napoli_035: "Maddalena, Maddalena… quella ha studiato. Ma io la guerra l'ho vista.",  // napoli.js:40
  napoli_036: "Tutti parlano dei treni. Chi ha paura, chi ci spera. Io ho solo voglia di vedere com'è fatto il Nord.",  // napoli.js:41
  napoli_037: "Le voci del mercato",  // napoli.js:41
  napoli_038: "Il fotografo",  // napoli.js:45
  napoli_039: "Parla con il fotografo",  // napoli.js:46
  napoli_040: "Una fotografia per la mamma, prima che parti? Per te è gratis, guagliò: oggi va così.",  // napoli.js:46
  napoli_041: "Va bene! Mi pettino un poco.",  // napoli.js:47
  napoli_042: "Ma io non so stare fermo…",  // napoli.js:47
  napoli_043: "Fermo… fermo… non respirare…",  // napoli.js:47
  napoli_044: "Clic. Una fotografia da lasciare a mammà, così la mia faccia non se la scorda.",  // napoli.js:49
  napoli_045: "La fotografia",  // napoli.js:49
  napoli_046: "Il borsaro nero",  // napoli.js:51
  napoli_047: "Parla con il borsaro nero",  // napoli.js:52
  napoli_048: "Sigarette americane, cioccolata, scatolette! Roba buona, guagliò, arrivata dal porto.",  // napoli.js:52
  napoli_049: "Quanto costa la cioccolata?",  // napoli.js:53
  napoli_050: "Mammà dice che è roba rubata.",  // napoli.js:53
  napoli_051: "Più di quanto tieni in tasca. Torna quando ti sei fatto ricco.",  // napoli.js:54
  napoli_052: "Rubata? È commercio! Qua, guagliò, o ti arrangi o non mangi.",  // napoli.js:54
  napoli_053: "Il mercato nero",  // napoli.js:54
  napoli_054: "La donna della mensa",  // napoli.js:56
  napoli_055: "Parla con la donna della mensa",  // napoli.js:58
  napoli_056: "Una scodella di minestra al giorno, per chi non ha niente. Oggi fagioli e un pezzo di pane.",  // napoli.js:58
  napoli_057: "Ne posso avere un poco?",  // napoli.js:59
  napoli_058: "No, grazie… ho già mangiato.",  // napoli.js:59
  napoli_059: "Non è vero. Ma la fila è lunga, e ci sono bambini più piccoli di me.",  // napoli.js:60
  napoli_060: "Tie'. Mangia piano, che ti fa bene.",  // napoli.js:61
  napoli_061: "Bugiardo. Tie', piglia almeno il pane.",  // napoli.js:61
  napoli_062: "La mensa del popolo",  // napoli.js:61
  napoli_063: "Il muratore",  // napoli.js:63
  napoli_064: "Parla con il muratore",  // napoli.js:64
  napoli_065: "Pietra su pietra, guagliò. Le bombe Napoli l'hanno buttata giù, e noi la rimettiamo in piedi con le mani.",  // napoli.js:64
  napoli_066: "Posso aiutarvi?",  // napoli.js:65
  napoli_067: "Quando avete finito?",  // napoli.js:65
  napoli_068: "Tu pensa a crescere. Quando torni, troverai le case nuove.",  // napoli.js:65
  napoli_069: "La ricostruzione",  // napoli.js:65
  napoli_070: "Guarda la chiesa bombardata",  // napoli.js:68
  napoli_071: "La chiesa del largo non ha più il tetto. Dentro ci piove, e i piccioni entrano dal rosone vuoto. Però la domenica la gente viene lo stesso.",  // napoli.js:68
  napoli_072: "La chiesa bombardata",  // napoli.js:68
  napoli_073: "Zia Pacchiana",  // napoli.js:70
  napoli_074: "Parla con Zia Pacchiana",  // napoli.js:71
  napoli_075: "Amerì, ma tu non dovevi cercà le pezze? Mammà tua s'arrabbia, e quando s'arrabbia lei tremano pure i muri.",  // napoli.js:72
  napoli_076: "Allora è vero, parti col treno. Mammà tua me l'ha detto stamattina, mentre stendeva i panni.",  // napoli.js:73
  napoli_077: "Lei non è contenta?",  // napoli.js:74
  napoli_078: "Mammà non dice mai niente.",  // napoli.js:74
  napoli_079: "Contenta? Ha gli occhi rossi da tre giorni, e dice che è il fumo della cucina. Ma quale cucina, che il fuoco non lo accende da una settimana.",  // napoli.js:75
  napoli_080: "Mammà tua parla poco perché se parla piange. È fatta così. Ma ti vuole bene più di quanto sa dire.",  // napoli.js:75
  napoli_081: "Senti a me: lassù mangia tutto quello che ti danno, di' sempre grazie, e non ti scordare di chi sei figlio.",  // napoli.js:76
  napoli_082: "Zia Pacchiana mi mette in tasca un uovo sodo, ancora tiepido. Per il viaggio, dice. E poi si gira dall'altra parte.",  // napoli.js:77
  napoli_083: "Na monetina, guagliò… pe' carità.",  // napoli.js:79
  napoli_084: "Non tengo niente manco io, nonno.",  // napoli.js:79
  napoli_085: "E allora tie', piglia 'sta benedizione. È gratis.",  // napoli.js:79
  napoli_086: "Tenevo la casa a Porta Capuana. Mo' tengo 'stu muro.",  // napoli.js:79
  napoli_087: "Mi dispiace.",  // napoli.js:79
  napoli_088: "Non ti dispiacere, guagliò. Tu pensa a crescere.",  // napoli.js:79
  napoli_089: "Mio marito sta ancora in prigionia, in Russia. Aspetto le lettere.",  // napoli.js:79
  napoli_090: "Dio t'ascolti, figlio mio.",  // napoli.js:79
  napoli_091: "Un povero",  // napoli.js:80
  napoli_092: "Parla con il povero",  // napoli.js:82
  napoli_093: "Il mercato. Sui banchi c'è poco e niente: castagne, qualche cipolla, scarpe vecchie, roba americana che non si sa da dove viene.",  // napoli.js:89
  napoli_094: "Poi arriva una folata di vento dal mare e strappa tutti i panni stesi sopra il mercato. Le pezze volano dappertutto.",  // napoli.js:90
  napoli_095: "Una lavandaia (dal balcone)",  // napoli.js:91
  napoli_096: "Guagliò! Acchiappale prima che toccano terra, che sennò si sporcano e non le vende più nessuno!",  // napoli.js:91
  napoli_097: "Le ho prese quasi tutte. La lavandaia mi tira un bacio dal balcone e me ne lascia qualcuna per mammà.",  // napoli.js:95
  napoli_098: "Qualcuna l'ho presa, qualcuna è finita nelle pozzanghere. La lavandaia me ne lascia un paio per mammà.",  // napoli.js:95
  napoli_099: "Il vento è stato più veloce di me. Però la lavandaia ride, e una pezza me la regala lo stesso.",  // napoli.js:95
  napoli_100: "Il largo delle macerie. Qui una bomba ha preso la chiesa e mezza strada. Adesso ci giochiamo a pallone, e la mensa del popolo dà da mangiare a chi non ha niente.",  // napoli.js:98
  napoli_101: "Capitolo 1 · Napoli, 1946",  // napoli.js:104
  napoli_102: "Raggiungi Tommasino sugli scogli",  // napoli.js:107
  napoli_103: "Vai alla sezione del Partito, in piazza, e parla con Maddalena",  // napoli.js:108
  napoli_104: "Torna da mamma Antonietta, nel vicolo",  // napoli.js:109
  napoli_105: "Vai al tavolo del Comitato, nella piazzetta della fontana: fatti dare il cartellino",  // napoli.js:110
  napoli_106: "Raggiungi la stazione in fondo al vicolo",  // napoli.js:111
  napoli_107: "CAPITOLO 1",  // napoli.js:113
  napoli_108: "Il vicolo e il mare",  // napoli.js:113
  napoli_109: "Napoli · autunno 1946",  // napoli.js:113
  napoli_110: "<p>La guerra è finita, ma a Napoli manca ancora tutto: il lavoro, il pane, le scarpe. Il mare, invece, c'è sempre.</p>",  // napoli.js:113
  napoli_111: "Il romanzo è raccontato da Amerigo bambino, con la sua voce e i suoi modi di dire. Il «gioco delle scarpe» è una sua fissazione.",  // napoli.js:114
  napoli_112: "Nel film questa infanzia è raccontata come un ricordo: Amerigo corre tra i vicoli dei Quartieri Spagnoli.",  // napoli.js:114
  napoli_113: "Mamma Antonietta",  // napoli.js:115
  napoli_114: "Napoli, autunno 1946. La guerra è finita da un anno, ma la città porta ancora addosso le bombe.",  // napoli.js:125
  napoli_115: "Case sventrate, muri puntellati, macerie. Eppure nei vicoli si lava, si vende, si canta.",  // napoli.js:126
  napoli_116: "Mi chiamo Amerigo Speranza, ho sette anni e conosco tutte le scarpe del vicolo.",  // napoli.js:128
  napoli_117: "Mi chiamavo Amerigo Speranza, avevo sette anni, e conoscevo tutte le scarpe del vicolo.",  // napoli.js:128
  napoli_118: "Mio padre è andato in America a fare fortuna. Così dice mammà. Io non me lo ricordo, ma ogni tanto mi immagino le sue scarpe: nuove, lucide, da un punto.",  // napoli.js:129
  napoli_119: "Il mio gioco è semplice: scarpe buone, un punto. Scarpe rotte, zero. Io, con le mie, non ho mai fatto un punto.",  // napoli.js:130
  napoli_120: "Il mio gioco era semplice: scarpe buone, un punto. Scarpe rotte, zero. Io, con le mie, non facevo mai punti.",  // napoli.js:130
  napoli_121: "Voce di mamma (dal vicolo)",  // napoli.js:131
  napoli_122: "Amerì! Muoviti, va' a cercare pezze. Se non vendiamo le pezze, stasera non si mangia.",  // napoli.js:131
  napoli_123: "Muoviti con il joystick",  // napoli.js:133
  napoli_124: "Muoviti con WASD o le frecce",  // napoli.js:133
  napoli_125: "Le pezze sono sparse a ovest del vicolo: la strada del porto, il mercato, il largo",  // napoli.js:136
  napoli_126: "Zi' Nicola",  // napoli.js:139
  napoli_127: "Zi' Nicola aggiusta le scarpe di tutto il vicolo.",  // napoli.js:139
  napoli_128: "«Il ciabattino con le scarpe rotte, guagliò. È la regola del mestiere.»",  // napoli.js:139
  napoli_129: "La signora",  // napoli.js:140
  napoli_130: "La signora del secondo piano esce per la messa.",  // napoli.js:140
  napoli_131: "«Che guardi, scugnizzo? Queste vengono da Roma.»",  // napoli.js:140
  napoli_132: "Il soldato",  // napoli.js:141
  napoli_133: "Un soldato americano guarda il mare con le mani in tasca.",  // napoli.js:141
  napoli_134: "«Hey, kid! Chewing gum?» Non so cosa vuol dire, ma sorrido lo stesso.",  // napoli.js:141
  napoli_135: "Don Gennaro",  // napoli.js:142
  napoli_136: "Don Gennaro cammina di fretta, con la tonaca che svolazza.",  // napoli.js:142
  napoli_137: "«Benedetto figliolo, che hai da fissare?»",  // napoli.js:142
  napoli_138: "Il pescivendolo",  // napoli.js:143
  napoli_139: "Il pescivendolo grida «Alici fresche!» con i piedi nell'acqua del secchio.",  // napoli.js:143
  napoli_140: "«Le scarpe? E chi le ha mai avute, guagliò!»",  // napoli.js:143
  napoli_141: "Che scarpe sono?",  // napoli.js:148
  napoli_142: "Scarpe buone: un punto!",  // napoli.js:148
  napoli_143: "Scarpe rotte, o niente scarpe: zero.",  // napoli.js:148
  napoli_144: "Hai indovinato!",  // napoli.js:149
  napoli_145: "Sono scarpe buonissime.",  // napoli.js:149
  napoli_146: "Altro che scarpe buone.",  // napoli.js:149
  napoli_147: "Parla con l'acquafrescaio",  // napoli.js:151
  napoli_148: "Acqua e limone, fresca fresca! Due lire il bicchiere!",  // napoli.js:151
  napoli_149: "Non ho soldi, signò.",  // napoli.js:151
  napoli_150: "Posso guardare i limoni?",  // napoli.js:151
  napoli_151: "Tie', bevi. Per i guagliuni oggi è gratis. Ma non lo dire a nessuno!",  // napoli.js:151
  napoli_152: "Parla con Tommasino",  // napoli.js:152
  napoli_153: "Amerì, prima finisci con le pezze e con le scarpe. Poi ti sfido ai rimbalzi!",  // napoli.js:153
  napoli_154: "Vai da Maddalena, in piazza! Se ci vai tu, ci vengo pure io.",  // napoli.js:154
  napoli_155: "Amerì! Hai sentito? Maddalena della sezione dice che portano i bambini al Nord. Col treno!",  // napoli.js:155
  napoli_156: "E che ci andiamo a fare al Nord?",  // napoli.js:156
  napoli_157: "Al Nord? E chi ci conosce lassù?",  // napoli.js:156
  napoli_158: "Per mangiare! Dicono che lassù ti danno il latte, il pane bianco e pure le scarpe.",  // napoli.js:157
  napoli_159: "Però la vicina del terzo piano dice che i comunisti ai bambini tagliano le mani. E poi li mandano in Russia.",  // napoli.js:158
  napoli_160: "E tu ci credi?",  // napoli.js:159
  napoli_161: "Io senza mani non ci vado!",  // napoli.js:159
  napoli_162: "Io? Mah… Maddalena è comunista e le mani ce l'ha tutte e due.",  // napoli.js:160
  napoli_163: "Ahahah! Manco io. Però le scarpe nuove…",  // napoli.js:160
  napoli_164: "Mo' però facciamo a chi fa più rimbalzi coi sassi. Io ne ho fatti cinque!",  // napoli.js:161
  napoli_165: "Ahah, ho vinto io! Ma sei forte, eh.",  // napoli.js:164
  napoli_166: "Vai a sentire da Maddalena, in piazza. Se ci vai tu, ci vengo pure io.",  // napoli.js:165
  napoli_167: "Parla con Maddalena",  // napoli.js:166
  napoli_168: "Uè, Amerigo! Hai visto che bella giornata? Salutami tua madre.",  // napoli.js:167
  napoli_169: "Vai da tua madre. Serve il suo permesso.",  // napoli.js:168
  napoli_170: "Amerigo Speranza! Ti stavo aspettando. Tua madre ti ha detto del treno?",  // napoli.js:169
  napoli_171: "Mi ha detto solo di cercare pezze.",  // napoli.js:170
  napoli_172: "È vero che tagliate le mani ai bambini?",  // napoli.js:170
  napoli_173: "Le mani? Guarda le mie: tutte e due al loro posto. Sono chiacchiere di chi ha paura.",  // napoli.js:171
  napoli_174: "Ci sono famiglie al Nord, in Emilia, che vi ospitano per l'inverno. Vi danno da mangiare, vi mandano a scuola.",  // napoli.js:172
  napoli_175: "Nessuno vi fa l'elemosina, Amerigo. Ci si aiuta: oggi tocca a loro, domani darai tu una mano a qualcuno.",  // napoli.js:173
  napoli_176: "E… le scarpe? Mi danno pure le scarpe?",  // napoli.js:174
  napoli_177: "Pure le scarpe. Nuove, e della tua misura.",  // napoli.js:175
  napoli_178: "Scarpe nuove. Della mia misura. Tutti i punti del mondo.",  // napoli.js:176
  napoli_179: "Scarpe nuove, della mia misura. Mi sembravano tutti i punti del mondo.",  // napoli.js:176
  napoli_180: "Però serve il permesso di tua madre. Vai da lei.",  // napoli.js:177
  napoli_181: "Parla con mammà",  // napoli.js:178
  napoli_182: "Le pezze, Amerì. Le pezze non vengono da sole.",  // napoli.js:179
  napoli_183: "Bravo. Mo' lasciami lavorare.",  // napoli.js:179
  napoli_184: "Che aspetti? Il treno non aspetta a te.",  // napoli.js:180
  napoli_185: "Mammà, Maddalena dice che col treno vado al Nord e mi danno le scarpe nuove.",  // napoli.js:181
  napoli_186: "Lo so. Me l'ha detto.",  // napoli.js:182
  napoli_187: "Mammà, io ci voglio andare.",  // napoli.js:183
  napoli_188: "Se non vuoi, io resto qua con te.",  // napoli.js:183
  napoli_189: "E vai. Qua l'inverno è lungo e la pentola è vuota.",  // napoli.js:184
  napoli_190: "Restare a fare che? A morire di freddo? Tu parti.",  // napoli.js:184
  napoli_191: "Mia madre non mi abbraccia. Ha sempre le mani occupate: a lavare, a cucire, a contare i soldi che non ci sono.",  // napoli.js:185
  napoli_192: "Mia madre non mi abbracciò. Aveva sempre le mani occupate: a lavare, a cucire, a contare i soldi che non c'erano.",  // napoli.js:185
  napoli_193: "Io ho già firmato. Mo' vai al tavolo del Comitato, nella piazzetta della fontana: ti danno il cartellino col numero.",  // napoli.js:186
  napoli_194: "NAPOLI CENTRALE",  // napoli.js:192
  napoli_195: "Capitolo 1 · Il binario",  // napoli.js:195
  napoli_196: "Saluta mammà",  // napoli.js:195
  napoli_197: "Sali sul treno con gli altri bambini",  // napoli.js:195
  napoli_198: "La stazione è piena di gente: mamme che piangono, bambini col cartellino al collo, il treno che sbuffa come un drago.",  // napoli.js:200
  napoli_199: "La stazione era piena: mamme che piangevano, bambini col cartellino al collo, il treno che sbuffava come un drago.",  // napoli.js:200
  napoli_200: "Su, Amerigo, sali! Il tuo posto è nel quarto vagone.",  // napoli.js:202
  napoli_201: "Saluta tua madre, Amerigo. Poi sali.",  // napoli.js:202
  napoli_202: "Vai, Amerì.",  // napoli.js:203
  napoli_203: "Tieni. Un pezzo di pane, pe' 'o viaggio.",  // napoli.js:206
  napoli_204: "Abbraccia mammà",  // napoli.js:207
  napoli_205: "Salutala con la mano",  // napoli.js:207
  napoli_206: "La abbraccio. Lei resta ferma, rigida come un palo. Poi, per un secondo, mi tocca i capelli.",  // napoli.js:209
  napoli_207: "La abbracciai. Lei restò ferma, rigida come un palo. Poi, per un secondo, mi toccò i capelli.",  // napoli.js:209
  napoli_208: "Le faccio ciao con la mano. Lei annuisce, come si fa con i grandi.",  // napoli.js:210
  napoli_209: "Le feci ciao con la mano. Lei annuì, come si fa con i grandi.",  // napoli.js:210
  napoli_210: "Fatti onore, Amerì.",  // napoli.js:212
  napoli_211: "Sali sul treno",  // napoli.js:213
  napoli_212: "Dal finestrino la vedo diventare piccola. Non si muove. Non saluta. Ma resta lì finché il treno non sparisce.",  // napoli.js:218
  napoli_213: "Dal finestrino la vidi diventare piccola. Non si muoveva. Non salutava. Ma restò lì finché il treno non sparì.",  // napoli.js:218
  napoli_214: "I treni della felicità",  // napoli.js:220
  napoli_215: "Tra il 1945 e il 1952 circa 70.000 bambini del Sud e delle zone più colpite dalla guerra furono ospitati da famiglie del Centro-Nord. L'iniziativa fu organizzata dal Partito Comunista Italiano e dall'Unione Donne Italiane (UDI).",  // napoli.js:220

  /* ===== treno ===== */
  treno_001: "CAPITOLO 2",  // treno.js:4
  treno_002: "Il treno",  // treno.js:4
  treno_003: "Da Napoli verso il Nord · inverno 1946",  // treno.js:4
  treno_004: "<p>Un treno pieno di bambini, ognuno con un cartellino al collo e un nome da ricordare.</p>",  // treno.js:4
  treno_005: "Sul treno i bambini portavano con sé le paure dei grandi: le voci sui comunisti venivano messe in giro per spaventare le famiglie.",  // treno.js:5
  treno_006: "Nel film il viaggio è un momento corale: tanti bambini, tante paure, e le donne del Comitato che li accompagnano.",  // treno.js:5
  treno_007: "Fuori dal finestrino l'Italia scorre veloce: campi addormentati, case sparse, la nebbia che si mangia gli alberi uno alla volta.",  // treno.js:10
  treno_008: "Fuori l'Italia scorreva veloce: campi addormentati, case sparse, la nebbia che si mangiava gli alberi uno alla volta.",  // treno.js:10
  treno_009: "Da lontano, il nostro treno doveva sembrare una fila di lanterne accese in mezzo al niente.",  // treno.js:11
  treno_010: "Capitolo 2 · Il treno",  // treno.js:15
  treno_011: "Gioca alle parole con Mariuccia",  // treno.js:15
  treno_012: "Affacciati al finestrino aperto, in fondo",  // treno.js:15
  treno_013: "Torna al tuo posto e prova a dormire",  // treno.js:15
  treno_014: "Amerì… dicono che al Nord fa così freddo che ti cadono le dita dei piedi.",  // treno.js:17
  treno_015: "Ci danno i cappotti e le scarpe. L'ha detto Maddalena.",  // treno.js:17
  treno_016: "E allora? Le dita ricrescono.",  // treno.js:17
  treno_017: "Tienile in bocca, così stanno calde.",  // treno.js:17
  treno_018: "Davvero? Allora il cappotto me lo tengo pure per dormire.",  // treno.js:17
  treno_019: "Le dita NON ricrescono, Amerigo!",  // treno.js:17
  treno_020: "Che schifo! Le dita dei piedi in bocca?",  // treno.js:17
  treno_021: "È vero che i comunisti hanno le corna?",  // treno.js:18
  treno_022: "Maddalena è comunista. Gliele hai viste, le corna?",  // treno.js:18
  treno_023: "Solo quelli di Milano.",  // treno.js:18
  treno_024: "Sì, ma piccole piccole.",  // treno.js:18
  treno_025: "No… aveva solo un fazzoletto rosso.",  // treno.js:18
  treno_026: "E noi dove andiamo? A Milano?!",  // treno.js:18
  treno_027: "E se poi non ci fanno tornare più? Se mammà si scorda di me?",  // treno.js:19
  treno_028: "Torniamo a primavera, con le scarpe nuove. Promesso.",  // treno.js:19
  treno_029: "Meglio, così mangiamo per sempre.",  // treno.js:19
  treno_030: "Le mamme non si scordano. Mai.",  // treno.js:19
  treno_031: "…Hai ragione. Però tienimi il posto vicino al finestrino.",  // treno.js:19
  treno_032: "E mammà mia? Chi le porta le pezze?",  // treno.js:19
  treno_033: "Amerì, giochiamo alle parole? Mia zia dice che al Nord parlano strano: dicono «babbo» invece di papà!",  // treno.js:25
  treno_034: "Mamma mia, che memoria! Sembri un maestro.",  // treno.js:27
  treno_035: "Brava, anzi bravo! Mo' sappiamo parlare come quelli del Nord.",  // treno.js:27
  treno_036: "Cosa gli dici?",  // treno.js:29
  treno_037: "Il sole scende basso e rosso: entra dai finestrini e accende le facce di tutti.",  // treno.js:31
  treno_038: "Il sole scendeva basso e rosso: entrava dai finestrini e accendeva le facce di tutti.",  // treno.js:31
  treno_039: "Forse c'è una risposta migliore.",  // treno.js:32
  treno_040: "Signora del Comitato",  // treno.js:43
  treno_041: "Parla con la signora del Comitato",  // treno.js:45
  treno_042: "Coraggio, ragazzi. Domattina saremo arrivati. Aiutami tu con i più piccoli, Amerigo.",  // treno.js:45
  treno_043: "Bravo. Sei un ometto.",  // treno.js:45
  treno_044: "Nessuno di noi era mai salito su un treno. Fischia, sbuffa, e le case di Napoli scappano via dal finestrino.",  // treno.js:47
  treno_045: "Nessuno di noi era mai salito su un treno. Fischiava, sbuffava, e le case di Napoli scappavano via dal finestrino.",  // treno.js:47
  treno_046: "Qualcuno piange. Qualcuno fa finta di no.",  // treno.js:48
  treno_047: "Qualcuno piangeva. Qualcuno faceva finta di no.",  // treno.js:48
  treno_048: "Affacciati al finestrino",  // treno.js:49
  treno_049: "Il treno si ferma in una stazione. Sul binario ci sono mamme e fratelli venuti a salutare.",  // treno.js:52
  treno_050: "Ci hanno appena dato i cappotti. E qualcuno, all'improvviso, li lancia giù dal finestrino ai suoi: tanto al Nord ce ne daranno un altro.",  // treno.js:53
  treno_051: "Lancio anche io il cappotto, per i bambini del vicolo.",  // treno.js:54
  treno_052: "Lo tengo stretto: è il primo cappotto della mia vita.",  // treno.js:54
  treno_053: "Il cappotto vola giù. Una signora lo prende al volo e se lo stringe al petto. Qui dentro fa freddo, ma mi sento leggero.",  // treno.js:56
  treno_054: "Me lo stringo addosso. Sa di nuovo, di negozio. Penso a mammà, che un cappotto così non l'ha mai avuto.",  // treno.js:57
  treno_055: "In tasca trovo l'uovo sodo di Zia Pacchiana, ancora intero. Lo divido con Tommasino: metà per uno, come al vicolo.",  // treno.js:58
  treno_056: "Sa di casa, Amerì.",  // treno.js:58
  treno_057: "Fuori si fa buio. Si accendono le lampade, e nei vetri adesso vediamo le nostre facce.",  // treno.js:62
  treno_058: "Fuori si fece buio. Si accesero le lampade, e nei vetri vedevamo le nostre facce.",  // treno.js:62
  treno_059: "Siediti e dormi",  // treno.js:63
  treno_060: "Appoggio la fronte al vetro. I pali del telegrafo scappano via veloci; le colline invece camminano piano, come se non volessero lasciarci andare.",  // treno.js:67
  treno_061: "Appoggiai la fronte al vetro. I pali del telegrafo scappavano via veloci; le colline invece camminavano piano, come se non volessero lasciarci andare.",  // treno.js:67
  treno_062: "Mi sveglio che è mattina. Fuori dal finestrino è tutto bianco. È la neve: non l'avevo mai vista.",  // treno.js:70
  treno_063: "Mi svegliai che era mattina. Fuori era tutto bianco. Era la neve: non l'avevo mai vista.",  // treno.js:70
  treno_064: "Neve, nebbia e cartellini",  // treno.js:71
  treno_065: "Molti bambini del Sud non avevano mai visto la neve né un treno. All'arrivo ricevevano vestiti e cure, e venivano affidati alle famiglie che si erano offerte di ospitarli.",  // treno.js:71

  /* ===== modena ===== */
  modena_001: "Il fornaio",  // modena.js:9
  modena_002: "Parla con il fornaio",  // modena.js:10
  modena_003: "Sei uno dei bambini di Napoli, eh? Tieni, assaggia: è appena uscito dal forno.",  // modena.js:10
  modena_004: "Una pagnotta bianca, calda, che fuma. A Napoli il pane bianco lo vedevo solo dietro i vetri.",  // modena.js:11
  modena_005: "Grazie! Ne posso portare un pezzo a casa?",  // modena.js:12
  modena_006: "Ma qua il pane lo date così, a chiunque?",  // modena.js:12
  modena_007: "Portalo a Derna, e dille che il fornaio la saluta.",  // modena.js:13
  modena_008: "A chi ha fame, sì. Qua ci siamo dati la mano durante la guerra, e ce la diamo ancora.",  // modena.js:13
  modena_009: "Il pane bianco",  // modena.js:13
  modena_010: "Parla con l'edicolante",  // modena.js:16
  modena_011: "Il giornale di oggi! C'è scritto pure dei treni che sono arrivati da Napoli. Siete voi, quelli lì.",  // modena.js:16
  modena_012: "E che dice di noi?",  // modena.js:17
  modena_013: "Pure io sto sul giornale?",  // modena.js:17
  modena_014: "Che la città vi ha accolto come figli. E che dovete mangiare tanto, perché siete secchi come chiodi!",  // modena.js:17
  modena_015: "Il giornale",  // modena.js:17
  modena_016: "Il vigile",  // modena.js:19
  modena_017: "Parla con il vigile",  // modena.js:20
  modena_018: "Attento alle biciclette, piccolo! Qui a Modena le biciclette sono più delle persone.",  // modena.js:20
  modena_019: "È vero: passano da tutte le parti, con le ruote che fanno tic-tic sui sassi. A Napoli una bicicletta era un tesoro.",  // modena.js:21
  modena_020: "Le biciclette",  // modena.js:21
  modena_021: "I bambini del vicolo",  // modena.js:23
  modena_022: "Parla con i bambini",  // modena.js:24
  modena_023: "Un bambino",  // modena.js:24
  modena_024: "Tu vieni da Napoli? È vero che da voi c'è il vulcano che fuma?",  // modena.js:24
  modena_025: "Sì, il Vesuvio. Ma non fa niente, dorme.",  // modena.js:25
  modena_026: "E da voi c'è la neve che cade dal cielo!",  // modena.js:25
  modena_027: "Dai! Poi ce lo racconti meglio. Adesso aiutaci a fare il naso al pupazzo.",  // modena.js:26
  modena_028: "Perché, da voi non cade? Allora tieni, fai la prima palla!",  // modena.js:26
  modena_029: "I bambini di Modena",  // modena.js:26
  modena_030: "I ragazzi con lo slittino",  // modena.js:28
  modena_031: "Parla con i ragazzi",  // modena.js:31
  modena_032: "Un ragazzo",  // modena.js:32
  modena_033: "Oh, napoletano! Lo sai andare in slittino? Dietro la cascina c'è la collina: giù dritti fino al fosso, tra le bandierine.",  // modena.js:32
  modena_034: "Dammi lo slittino. Vi faccio vedere io.",  // modena.js:33
  modena_035: "Non adesso.",  // modena.js:33
  modena_036: "Ahah, hai abbracciato tutti gli alberi della collina! Però sei arrivato giù intero.",  // modena.js:37
  modena_037: "Giù per la collina il freddo mi entra negli occhi e mi fa piangere. Ma rido così forte che non me ne accorgo.",  // modena.js:38
  modena_038: "La discesa in slittino",  // modena.js:38
  modena_039: "Guarda il municipio",  // modena.js:40
  modena_040: "Il municipio ha la torre con l'orologio, e la gente si ferma a guardare l'ora. Qui le cose funzionano: le luci, le botteghe, perfino l'orologio, che segna l'ora giusta.",  // modena.js:40
  modena_041: "Il municipio",  // modena.js:40
  modena_042: "Oltre il paese c'è la città. Strade larghe, portici lunghissimi, botteghe con le vetrine piene. Nessuno qui ha le scarpe rotte.",  // modena.js:44
  modena_043: "La piazza. Il mercato ha i banchi pieni: formaggio, salame, mele, castagne. Mi viene da contare tutto, come facevo con le scarpe.",  // modena.js:47
  modena_044: "Capitolo 3 · Modena, inverno 1946",  // modena.js:52
  modena_045: "Parla con la donna dalla sciarpa rossa",  // modena.js:53
  modena_046: "Segui la strada fino alla cascina col fienile rosso",  // modena.js:54
  modena_047: "Saluta Rosa",  // modena.js:55
  modena_048: "Gioca con Rivo dietro il pollaio",  // modena.js:56
  modena_049: "Vai a scuola: la maestra ti aspetta",  // modena.js:58
  modena_050: "Vai da Alcide nel fienile",  // modena.js:59
  modena_051: "Torna a casa di Derna",  // modena.js:60
  modena_052: "CAPITOLO 3",  // modena.js:62
  modena_053: "La nebbia e il pane",  // modena.js:62
  modena_054: "Modena · inverno 1946",  // modena.js:62
  modena_055: "<p>Al Nord fa freddo, c'è la nebbia e nessuno parla napoletano. Ma in cucina c'è sempre qualcosa sul fuoco.</p>",  // modena.js:62
  modena_056: "Amerigo viene accolto da Derna, una donna sola e impegnata nel partito. Vicino a lei c'è la famiglia di Rosa e Alcide, rumorosa e affettuosa.",  // modena.js:63
  modena_057: "Nel film il rapporto tra Amerigo e Derna è il cuore della storia: due persone che non sanno bene come si vuole bene, e lo imparano insieme.",  // modena.js:63
  modena_058: "Alla stazione c'è un sacco di gente. Le famiglie chiamano i nomi dalla lista, e i bambini spariscono uno alla volta.",  // modena.js:68
  modena_059: "Alla stazione c'era un sacco di gente. Chiamavano i nomi dalla lista, e i bambini sparivano uno alla volta.",  // modena.js:68
  modena_060: "Il mio nome non lo chiama nessuno. Poi una donna con la sciarpa rossa mi guarda.",  // modena.js:72
  modena_061: "Il mio nome non lo chiamava nessuno. Poi una donna con la sciarpa rossa mi guardò.",  // modena.js:72
  modena_062: "La maestra",  // modena.js:79
  modena_063: "Parla con Derna",  // modena.js:83
  modena_064: "Tu sei Amerigo? Io sono Derna.",  // modena.js:86
  modena_065: "Ti dico la verità: non ho mai avuto bambini e non so bene come si fa. Però si impara, no?",  // modena.js:87
  modena_066: "Pure io non so come si fa a stare al Nord.",  // modena.js:88
  modena_067: "Sei comunista? Hai le corna?",  // modena.js:88
  modena_068: "Allora impariamo insieme.",  // modena.js:89
  modena_069: "Le corna no. La testa dura, quella sì.",  // modena.js:89
  modena_070: "Intanto queste sono per te. E anche il cappotto.",  // modena.js:90
  modena_071: "Scarpe nuove! Tutti i punti del mondo",  // modena.js:91
  modena_072: "Un paio di scarpe nuove. Nere, con i lacci. Della mia misura. Le guardo così tanto che inciampo.",  // modena.js:92
  modena_073: "Un paio di scarpe nuove, nere, con i lacci. Della mia misura. Le guardavo così tanto che inciampavo.",  // modena.js:92
  modena_074: "Adesso ti porto da Rosa e Alcide, in campagna. Vai pure avanti tu: segui la strada, la cascina è quella col fienile rosso.",  // modena.js:93
  modena_075: "Eccoti, musicista. È arrivata una lettera da Napoli. La firma è di tua madre, ma la grafia è di qualcun altro.",  // modena.js:98
  modena_076: "«Caro Amerigo, fai il bravo e ubbidisci. Qui stiamo bene. Mangia. Tua madre.»",  // modena.js:100
  modena_077: "Nella lettera non c'è scritto che le manco. Forse le lettere scritte da un altro non lo sanno dire.",  // modena.js:102
  modena_078: "Nella lettera non c'era scritto che le mancavo. Forse le lettere scritte da un altro non lo sanno dire.",  // modena.js:102
  modena_079: "Vuoi rispondere? Tu detti, io scrivo.",  // modena.js:104
  modena_080: "Cosa scrivi a mammà?",  // modena.js:105
  modena_081: "«Mammà, ho le scarpe nuove e un violino.»",  // modena.js:105
  modena_082: "«Mammà, qui si mangia. Ma la sera penso a te.»",  // modena.js:105
  modena_083: "«Mammà, posso restare un altro poco?»",  // modena.js:105
  modena_084: "Glielo scrivo così, parola per parola.",  // modena.js:106
  modena_085: "Domani si va a scuola, musicista.",  // modena.js:107
  modena_086: "Vai, vai alla cascina. Io arrivo dopo.",  // modena.js:107
  modena_087: "Hai fame? Dimmelo, che qua la fame non la facciamo patire a nessuno.",  // modena.js:109
  modena_088: "Ed ecco il napoletano! Madonna, quanto sei magro. Vieni, vieni a mangiare.",  // modena.js:110
  modena_089: "Cos'è questa cosa rosa con i puntini bianchi?",  // modena.js:111
  modena_090: "Grazie, signora. Ma è tutto per me?",  // modena.js:111
  modena_091: "È mortadella, cocco! Mangia, che ce n'è.",  // modena.js:112
  modena_092: "Tutto per te. E quando finisce, ce n'è dell'altro.",  // modena.js:112
  modena_093: "Mangio fino a farmi venire il mal di pancia. È il mal di pancia più bello della mia vita.",  // modena.js:113
  modena_094: "Mangiai fino a farmi venire il mal di pancia. Il mal di pancia più bello della mia vita.",  // modena.js:113
  modena_095: "Adesso va' a giocare con Rivo, che ti aspetta dietro il pollaio.",  // modena.js:114
  modena_096: "Parla con Rivo",  // modena.js:115
  modena_097: "Sei tu il napoletano? Io sono Rivo.",  // modena.js:116
  modena_098: "Io sono Amerigo. E tu sei quello delle galline?",  // modena.js:117
  modena_099: "Napoletano sarai tu.",  // modena.js:117
  modena_100: "Le galline sono del babbo. Prima di sera devono stare tutte nel pollaio.",  // modena.js:118
  modena_101: "Ma se sono di Modena! Vabbè. Senti qua.",  // modena.js:118
  modena_102: "Scommetto che non ne prendi neanche una. Ne servono cinque. Entra nel recinto e prendile!",  // modena.js:119
  modena_103: "Corri addosso alle galline!",  // modena.js:120
  modena_104: "Va bene, va bene: sei forte, napoletano. Anzi: sei forte, Amerigo.",  // modena.js:121
  modena_105: "Domani vieni a scuola con me? La maestra è severa, ma ti fa i disegni sulla lavagna.",  // modena.js:121
  modena_106: "Vai a scuola, la maestra ti aspetta!",  // modena.js:122
  modena_107: "Parla con la maestra",  // modena.js:131
  modena_108: "Buongiorno. Tu sei il bambino di Napoli? Ti aspetto in classe, quando hai finito di aiutare in cascina.",  // modena.js:132
  modena_109: "Bravo, Amerigo. Domani si fanno i dettati.",  // modena.js:133
  modena_110: "Benvenuto, Amerigo. Qui a scuola si impara insieme. Vediamo come vai con le tabelline.",  // modena.js:134
  modena_111: "Bravissimo! A Napoli te le hanno insegnate bene.",  // modena.js:137
  modena_112: "Niente male. Con un po' di esercizio diventi un campione.",  // modena.js:137
  modena_113: "Non importa: le tabelline si imparano. Le ripasseremo insieme.",  // modena.js:137
  modena_114: "A Napoli a scuola ci andavo poco. Qui la maestra mi chiama per nome, e mi guarda come si guarda uno che sa le cose.",  // modena.js:138
  modena_115: "A Napoli a scuola ci andavo poco. A Modena, invece, la maestra mi chiamava per nome, e mi guardava come si guarda uno che sa le cose.",  // modena.js:138
  modena_116: "Parla con Alcide",  // modena.js:140
  modena_117: "Buongiorno, ragazzo. Prima la scuola e le galline, poi vieni qua.",  // modena.js:141
  modena_118: "Suonalo ogni giorno, anche solo un poco. Il violino si offende se lo lasci solo.",  // modena.js:142
  modena_119: "Ah, sei tu. Senti qua.",  // modena.js:143
  modena_120: "Era di mio nonno. Vuoi provare? Non avere paura: il violino si accorge se hai paura.",  // modena.js:146
  modena_121: "Hai orecchio, ragazzo. Davvero.",  // modena.js:149
  modena_122: "Per essere la prima volta, niente male.",  // modena.js:149
  modena_123: "Stonato come una campana rotta! Ma tutti abbiamo cominciato così.",  // modena.js:149
  modena_124: "Sai cosa ti dico? Tienilo tu. A me le dita ormai non vanno più tanto.",  // modena.js:150
  modena_125: "Il violino pesa poco, ma lo tengo con tutte e due le mani, come una cosa viva.",  // modena.js:152
  modena_126: "Il violino pesava poco, ma lo tenevo con tutte e due le mani, come una cosa viva.",  // modena.js:152
  modena_127: "La cascina profuma di legna bruciata e di pane.",  // modena.js:156
  modena_128: "La cascina profumava di legna bruciata e di pane.",  // modena.js:156
  modena_129: "Le settimane passano. Imparo a dire «babbo», imparo le tabelline e tre canzoni al violino.",  // modena.js:159
  modena_130: "Le settimane passavano. Imparai a dire «babbo», imparai le tabelline e tre canzoni al violino.",  // modena.js:159
  modena_131: "Poi arriva dicembre, con la neve vera e le luci in piazza.",  // modena.js:161
  modena_132: "Poi arrivò dicembre, con la neve vera e le luci in piazza.",  // modena.js:161
  modena_133: "Chi ospitava i bambini",  // modena.js:163
  modena_134: "Le famiglie che accoglievano i bambini spesso non erano ricche: erano contadini e operai che dividevano quel poco che avevano. Per molti bambini fu la prima volta con un letto tutto per sé e tre pasti al giorno.",  // modena.js:163

  /* ===== natale ===== */
  natale_001: "Capitolo 3 · Il Natale al Nord",  // natale.js:5
  natale_002: "Compra le caldarroste per Derna",  // natale.js:6
  natale_003: "Sfida Rivo a palle di neve",  // natale.js:7
  natale_004: "Vai alla Casa del Popolo: Rosa ti aspetta",  // natale.js:8
  natale_005: "Porta le caldarroste a Derna, sotto i portici",  // natale.js:9
  natale_006: "CAPITOLO 3 · SECONDA PARTE",  // natale.js:10
  natale_007: "Il Natale al Nord",  // natale.js:10
  natale_008: "Modena · dicembre 1946",  // natale.js:10
  natale_009: "<p>Per la prima volta Amerigo vede una piazza piena di luci, di neve e di gente che canta. E per la prima volta qualcuno gli chiede: «Cosa vuoi per Natale?»</p>",  // natale.js:10
  natale_010: "Nel romanzo l'inverno al Nord è il tempo in cui Amerigo cresce: va a scuola, suona, impara a fidarsi di Derna. Le scene di questo capitolo sono inventate per il gioco, per raccontare quell'inverno.",  // natale.js:11
  natale_011: "Nel film l'inverno a Modena mostra Amerigo e Derna che, piano piano, imparano a conoscersi. Le scene di questo capitolo sono inventate per il gioco.",  // natale.js:11
  natale_012: "Il caldarrostaio",  // natale.js:13
  natale_013: "Derna mi porta in piazza. Sopra di noi c'è una torre altissima: la chiamano Ghirlandina.",  // natale.js:26
  natale_014: "Derna mi portò in piazza. Sopra di noi c'era una torre altissima: la chiamavano Ghirlandina.",  // natale.js:26
  natale_015: "La piazza è piena di luci e di gente che canta. A Napoli, dopo la guerra, la sera c'erano solo le candele.",  // natale.js:28
  natale_016: "La piazza era piena di luci e di gente che cantava. A Napoli, dopo la guerra, la sera c'erano solo le candele.",  // natale.js:28
  natale_017: "Parla con Derna",  // natale.js:30
  natale_018: "Guarda che bella la piazza. Tieni queste monete: comprami un cartoccio di caldarroste.",  // natale.js:31
  natale_019: "Poi va' pure a giocare con Rivo. Io ti aspetto qui sotto i portici, che fa meno freddo.",  // natale.js:31
  natale_020: "Hai ricevuto qualche moneta",  // natale.js:31
  natale_021: "Tienile al caldo, quelle caldarroste! Prima va' a divertirti.",  // natale.js:32
  natale_022: "Le caldarroste, Amerigo! Il caldarrostaio è vicino al braciere.",  // natale.js:32
  natale_023: "Le caldarroste sono ancora calde. Derna ne sbuccia una e la divide a metà con me.",  // natale.js:34
  natale_024: "Le caldarroste erano ancora calde. Derna ne sbucciò una e la divise a metà con me.",  // natale.js:34
  natale_025: "Allora, napoletano: cosa vuoi per Natale?",  // natale.js:35
  natale_026: "Un'altra lezione di violino da Alcide.",  // natale.js:36
  natale_027: "Che mammà stia bene, a Napoli.",  // natale.js:36
  natale_028: "Non lo so. Nessuno me l'ha mai chiesto.",  // natale.js:36
  natale_029: "Questo si può fare. Alcide sarà contento.",  // natale.js:37
  natale_030: "Allora domani le scriviamo, e glielo diciamo.",  // natale.js:37
  natale_031: "Allora hai tutto il tempo per pensarci.",  // natale.js:37
  natale_032: "Io invece lo so, cosa voglio. Ce l'ho già qui davanti, con le guance rosse dal freddo.",  // natale.js:38
  natale_033: "Parla con il caldarrostaio",  // natale.js:40
  natale_034: "Caldarroste! Calde, calde! Hai i soldi, cocco? Senza soldi niente castagne.",  // natale.js:41
  natale_035: "Buon Natale, napoletano!",  // natale.js:42
  natale_036: "Un cartoccio di caldarroste, per piacere. Per Derna.",  // natale.js:43
  natale_037: "Per la Derna? Allora te ne metto due in più. Attento che scottano!",  // natale.js:44
  natale_038: "Il cartoccio mi scalda le mani. A Napoli le castagne le vedevo solo da lontano, sul carretto.",  // natale.js:46
  natale_039: "Il cartoccio mi scaldava le mani. A Napoli le castagne le vedevo solo da lontano, sul carretto.",  // natale.js:46
  natale_040: "Parla con Rivo",  // natale.js:48
  natale_041: "Domani rifacciamo! Stavolta vinco io.",  // natale.js:49
  natale_042: "Amerigo! Facciamo a palle di neve? Ah già, a Napoli la neve non ce l'avete!",  // natale.js:50
  natale_043: "A Napoli tiriamo i sassi in mare. Sono più bravo io!",  // natale.js:51
  natale_044: "Insegnami. Poi però ti batto.",  // natale.js:51
  natale_045: "Vedremo! Noi ci nascondiamo dietro i muretti di neve.",  // natale.js:52
  natale_046: "Facile: prendi, stringi, tira!",  // natale.js:52
  natale_047: "Non male, per uno che la neve non l'aveva mai vista!",  // natale.js:57
  natale_048: "Ahah, sei tutto bianco! Però ti sei divertito, eh?",  // natale.js:57
  natale_049: "Parla con Rosa",  // natale.js:59
  natale_050: "Più tardi alla Casa del Popolo si balla! Prima finisci i tuoi giri, cocco.",  // natale.js:60
  natale_051: "Vai da Derna, che ti aspetta sotto i portici.",  // natale.js:61
  natale_052: "Eccolo, il mio napoletano! Dentro c'è la festa e la banda suona la mazurka. Ti insegno i passi, vieni!",  // natale.js:62
  natale_053: "La banda della Casa del Popolo esce in piazza e attacca una mazurka. Rosa mi prende per le mani: «Guarda i piedi, cocco. Poi tocca a te».",  // natale.js:63
  natale_054: "La banda della Casa del Popolo uscì in piazza e attaccò una mazurka. Rosa mi prese per le mani: «Guarda i piedi, cocco. Poi tocca a te».",  // natale.js:63
  natale_055: "Ma guarda come balla! Sembra nato qui.",  // natale.js:66
  natale_056: "Per essere la prima volta… mi hai pestato solo un piede!",  // natale.js:66
  natale_057: "La prossima volta, invece di ballare, suoni tu con la banda.",  // natale.js:67
  natale_058: "Tutti battono le mani a tempo. Per un momento dimentico di essere quello che viene da fuori.",  // natale.js:68
  natale_059: "Tutti battevano le mani a tempo. Per un momento dimenticai di essere quello che veniva da fuori.",  // natale.js:68
  natale_060: "Parla con Alcide",  // natale.js:70
  natale_061: "Hai visto? La musica è uguale dappertutto, a Napoli come a Modena.",  // natale.js:70
  natale_062: "Stasera alla Casa del Popolo suona la banda. Vieni a sentire!",  // natale.js:70
  natale_063: "Capitolo 3 · La casa di Derna",  // natale.js:76
  natale_064: "Siediti a tavola con Derna",  // natale.js:76
  natale_065: "Vai a dormire",  // natale.js:76
  natale_066: "A casa di Derna la stufa fa un rumore come un gatto che fa le fusa.",  // natale.js:79
  natale_067: "A casa di Derna la stufa faceva un rumore come un gatto che fa le fusa.",  // natale.js:79
  natale_068: "Buonanotte, Amerigo. Copriti bene.",  // natale.js:80
  natale_069: "Derna, perché tu non hai figli?",  // natale.js:81
  natale_070: "Non è capitato. Ho passato gli anni a fare riunioni, a scrivere volantini, a occuparmi dei figli degli altri.",  // natale.js:82
  natale_071: "Pensavo di non esserne capace. Poi sei arrivato tu, con quelle scarpe rotte e quella faccia da furbo.",  // natale.js:83
  natale_072: "«Pure io non ero capace di stare qui. Mo' sì.»",  // natale.js:84
  natale_073: "«A mammà le scrivo che sei brava.»",  // natale.js:84
  natale_074: "(La abbracci.)",  // natale.js:84
  natale_075: "Derna resta ferma un momento, sorpresa. Poi mi stringe forte, come se avesse paura che volassi via.",  // natale.js:85
  natale_076: "Derna restò ferma un momento, sorpresa. Poi mi strinse forte, come se avesse paura che volassi via.",  // natale.js:85
  natale_077: "Allora siamo in due a imparare.",  // natale.js:86
  natale_078: "Scrivile anche che mangi tutto. Le mamme vogliono sapere quello.",  // natale.js:86
  natale_079: "Domani ti insegno a fare i tortellini. A Napoli non li avete, eh?",  // natale.js:88
  natale_080: "No. Però abbiamo la pizza!",  // natale.js:89
  natale_081: "Derna ride. È la prima volta che la sento ridere così, con tutta la faccia.",  // natale.js:90
  natale_082: "Derna rise. Era la prima volta che la sentivo ridere così, con tutta la faccia.",  // natale.js:90
  natale_083: "Nel letto caldo penso a mammà. Mi chiedo se anche lei, a Napoli, ha la stufa accesa.",  // natale.js:93
  natale_084: "Nel letto caldo pensavo a mammà. Mi chiedevo se anche lei, a Napoli, aveva la stufa accesa.",  // natale.js:93
  natale_085: "Mi addormento con due madri nella testa. Non lo so ancora, ma è così che si cresce.",  // natale.js:94
  natale_086: "Mi addormentai con due madri nella testa. Non lo sapevo ancora, ma è così che si cresce.",  // natale.js:94
  natale_087: "L'inverno passa. La neve si scioglie e nei campi spuntano le prime viole.",  // natale.js:99
  natale_088: "L'inverno passò. La neve si sciolse e nei campi spuntarono le prime viole.",  // natale.js:99
  natale_089: "Poi arriva la primavera. E con la primavera una domanda che nessuno ha il coraggio di fare ad alta voce: e adesso?",  // natale.js:101
  natale_090: "Poi arrivò la primavera. E con la primavera una domanda che nessuno aveva il coraggio di fare ad alta voce: e adesso?",  // natale.js:101
  natale_091: "Le Case del Popolo",  // natale.js:103
  natale_092: "Le Case del Popolo erano luoghi di ritrovo dei lavoratori e delle loro associazioni: si facevano riunioni, feste, balli e corsi serali, e si giocava a carte. In Emilia-Romagna ce n'erano moltissime.",  // natale.js:103

  /* ===== finale ===== */
  finale_001: "Edoardo Masciantonio",  // finale.js:14
  finale_002: "Dieng Penda",  // finale.js:14
  finale_003: "Andrea Fallucchi",  // finale.js:14
  finale_004: "Manuel Aliberti",  // finale.js:14
  finale_005: "Il libro",  // finale.js:22
  finale_006: "Questa storia l'abbiamo letta in classe, una pagina alla volta.",  // finale.js:36
  finale_007: "All'inizio ci sembrava lontana: un altro secolo, un'altra fame, un'altra Napoli.",  // finale.js:36
  finale_008: "Poi, senza accorgercene, Amerigo ha smesso di essere un personaggio.",  // finale.js:36
  finale_009: "È diventato un bambino che conta le scarpe degli altri per non guardare le sue.",  // finale.js:42
  finale_010: "Che sale su un treno senza sapere dove porta, perché qualcuno ha deciso che era meglio così.",  // finale.js:42
  finale_011: "Che scopre che si può avere fame anche di carezze.",  // finale.js:42
  finale_012: "Ci siamo chiesti cosa vuol dire essere di un posto.",  // finale.js:46
  finale_013: "Se casa è dove nasci, o dove qualcuno ti aspetta con la luce accesa.",  // finale.js:46
  finale_014: "Se si può voler bene a due persone senza toglierne a nessuna.",  // finale.js:46
  finale_015: "Una risposta non l'abbiamo trovata. Forse il libro non vuole darcela.",  // finale.js:52
  finale_016: "Vuole che ce la portiamo dietro, come un cappotto troppo grande che un giorno andrà bene.",  // finale.js:52
  finale_017: "Come va a finire, non ve lo diciamo.",  // finale.js:60
  finale_018: "Il treno è partito. Il resto è nelle pagine.",  // finale.js:60
  finale_019: "Ci sono treni che partono una volta sola, e poi non smettono mai di partire.",  // finale.js:63
});
