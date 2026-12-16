// Les mots que l'agent connaît. Tout est écrit sans accent ni majuscule.

// Expressions à coller en un seul mot, appliquées dans l'ordre
const expressions = [
  [/\bc ?a ?gip\b|\bcredit agricole\b/g, 'cagip'],
  [/\bci cd\b/g, 'cicd'],
  [/\bla centrale\b/g, 'lacentrale'],
  [/\breal madrid\b/g, 'realmadrid'],
  [/\brepo ?(au|o)dit\b/g, 'repoaudit'],
  [/\bmed search\b/g, 'medsearch'],
  [/\bstock my products?\b/g, 'stockmyproducts'],
  [/\be mails?\b/g, 'email'],
  [/\blinked in\b/g, 'linkedin'],
  [/\bgit hub\b/g, 'github'],
  [/\bgit lab\b/g, 'gitlab'],
  [/\bnode js\b/g, 'node'],
  [/\bvue js\b/g, 'vue'],
  [/\bthree js\b/g, 'threejs'],
  [/\bwere (did|does|is)\b/g, 'where $1'],
  [/\bcurriculum vitae\b/g, 'cv'],
  [/\bqu ?est ce qu?e?\b|\bkes ?ke?\b|\bkeske?\b/g, 'quoi'],
  [/\best ce qu?e?\b/g, ' '],
  [/\bsa va\b|\bca va\b|\bcava\b|\bsava\b/g, 'cava'],
]

// Langage SMS et fautes très courantes
const shortcuts = {
  koi: 'quoi', kwa: 'quoi', quoa: 'quoi', ke: 'que', k: 'que', q: 'que', ki: 'qui', kel: 'quel', kels: 'quels', kelle: 'quelle',
  fe: 'fait', fai: 'fait', fais: 'fait', fer: 'faire', c: 'est', cest: 'est', ces: 'ses', 
  g: 'j', jai: 'ai', tas: 'tu', pr: 'pour', ds: 'dans', av: 'avec', bcp: 'beaucoup',
  slt: 'salut', bjr: 'bonjour', cc: 'coucou', bsr: 'bonsoir', mci: 'merci', dsl: 'desole',
  wat: 'what', wut: 'what', wot: 'what', wats: 'what', whats: 'what', r: 'are', u: 'you', ur: 'your', hes: 'he', hows: 'how', thx: 'thanks', ty: 'thanks',
  qe: 'que', kien: 'quien', aser: 'hacer', ase: 'hace', ola: 'hola', grasias: 'gracias',
  t: 'tu', e: 'est', peu: 'peux', dan: 'dans', comen: 'comment', cb: 'combien', mnt: 'maintenant', num: 'numero', spe: 'specialites', ceve: 'cv', curriculum: 'cv', curiculum: 'cv', vini: 'vinicius', sum: 'some',
  ekipe: 'equipe', kestion: 'question', boulo: 'boulot', taff: 'taf',
  ops: 'devops', dev: 'developpement', js: 'javascript', py: 'python', tel: 'telephone', mail: 'email',
}

// Synonymes : tous les mots d'une liste comptent comme le premier mot
const synonyms = {
  projet: 'projets project projects proyecto proyectos realisation realisations portfolio',
  competence: 'competences skill skills habilidad habilidades competencia competencias techno technos technologie technologies technology tecnologia tecnologias outil outils tool tools herramienta herramientas stack maitrise maitriser',
  travail: 'travaille travailler travaux boulot bosse bosser taf job work works working worked trabajo trabaja trabajar trabajado trabajo emploi metier profession poste mission missions',
  alternance: 'alternant alternante apprentissage apprenti apprenticeship apprentice aprendizaje aprendiz',
  stage: 'stages stagiaire internship internships intern practicas pasantia',
  parcours: 'experience experiences experiencia experiencias background career carriere trayectoria cursus historique',
  etude: 'etudes etudiant etudie etudier ecole ecoles school study studies studied student education formation formations diplome diplomes degree estudio estudios estudia estudiante estudiado escuela formacion titulo bachelor licence',
  langue: 'langues language languages idioma idiomas lengua lenguas speak speaks habla',
  lacentrale: 'centrale',
  realmadrid: 'madrid',
  foot: 'football soccer futbol ballon footballeur',
  equipe: 'equipes team teams equipo equipos club clubs',
  contact: 'contacter contacte contacts contactar contacto joindre reach ecrire',
  supporte: 'supporter supporteur fan prefere preferee preferes preferees favori favorite favourite favorito support supports',
  loisir: 'loisirs hobby hobbies passion passions aficion aficiones interet interets interests interest pasion pasiones pasatiempo',
  jeu: 'jeux game games videogame videojuego juego juegos gaming',
  site: 'website web portfolio pagina sitio',
  contrat: 'contract contrato',
  salaire: 'salary salario sueldo remuneration paye paie',
  duree: 'dure durer combien length duration duracion dura',
  disponible: 'dispo disponibilite available availability disponibilidad',
  embauche: 'embaucher recruter recrutement recruit hire hiring contratar recherche cherche',
  secret: 'secrets secreto secretos cache easter hidden oculto astuce',
  confidentiel: 'confidentielle confidential confidencial investisseur investisseurs investissement investors investor inversores inversion',
  reseau: 'reseaux network networks networking red redes',
  serveur: 'serveurs server servers servidor servidores',
  reparation: 'reparations repare reparer repair repairs reparacion reparaciones panne pannes migration migracion',
  voyage: 'voyages voyager travel travels traveling viaje viajes viajar',
  cinema: 'film films movie movies cine pelicula peliculas',
  habite: 'habiter vit live lives living based vive adresse address direccion localisation located location ubicacion',
  telephone: 'phone telefono numero number portable',
  salut: 'bonjour bonsoir coucou hello hi hey hola buenas yo wesh',
  merci: 'thanks thank gracias',
  aurevoir: 'bye goodbye adios ciao tchao',
  certification: 'certifications certificat certificats certificate certified certificacion certificaciones certifie',
  utilise: 'utiliser use uses used using usa usar usado servi',
  connait: 'connaitre connaissance connaissances know knows knowledge sabe conoce saber sait savoir',
  fait: 'faire do does did doing done hace hacer hecho hizo',
  parle: 'parler parles parlez raconte raconter tell talk about hablame cuentame presente presenter presentation describe decris sobre',
  robot: 'bot chatbot ia ai assistant asistente llm gpt chatgpt',
  labyrinthe: 'maze laberinto',
  code: 'coder coding programme programmer programming program programa codigo script scripts',
}

// Mots presque sans valeur pour deviner le sujet
const smallWords =
  'ilian arichi il elle lui son sa ses le la les l un une des de du d a au aux en et est ce cet cette dans sur pour par avec y t j je tu te toi ton ta tes vous votre vos moi me on nous que qu si ne pas plus s deja bien tres stp svp please pendant tout toute tous toutes truc trucs chose choses exactement vraiment aussi comme entre avant apres chez encore donc alors question maintenant actuellement moment vie ' +
  'he him his she her the an of to in at on for with and is are was be been has have had it its this that you your i my me can could would during really some any more there now currently current ' +
  'el ella su sus los las una unos unas del al y en con por para es esta este eso lo se ha he yo tu mi usted puede favor ser muy algo mas ahora actual actualmente'

// Mots de question : un peu plus utiles
const questionWords = 'qui quoi quel quelle quels quelles comment ou quand pourquoi who what which how where when why que quien cual cuales como donde cuando cuanto porque'

// Verbes passe-partout : utiles, mais pas décisifs
const genericWords = 'fait parle connait utilise travail peux peut avoir veux voir dire dis donne donner give show aime like gusta veut want'

// Mots qui trahissent une langue
const languageWords = {
  fr: 'en il elle est ce que qui quoi quel quelle quels quelles ses son sa le les des du dans sur avec pour comment pourquoi ou quand parle moi toi tu vous je fait faire sait et un une au aux bonjour salut merci cherche aime joue etudes ecole travaille competences projets parcours langues joindre',
  en: 'he his him the is are was what who which how where when why does did do has have with about tell me you your and of to in at can work works skills projects hello hi thanks study speak like play any',
  es: 'eres escribe enviarle quiero dime el su sus los las del es que quien cual cuales como donde cuando ha hace hizo con por para sobre y en una hola gracias habla trabaja proyectos habilidades idiomas estudios estudia hablame cuentame tiene gusta puedo juega sabe',
}

const words = (text) => text.split(' ').filter(Boolean)

module.exports = {
  expressions,
  shortcuts,
  synonyms: Object.fromEntries(Object.entries(synonyms).map(([main, list]) => [main, words(list)])),
  smallWords: new Set(words(smallWords)),
  questionWords: new Set(words(questionWords)),
  genericWords: new Set(words(genericWords)),
  languageWords: Object.fromEntries(Object.entries(languageWords).map(([lang, list]) => [lang, new Set(words(list))])),
}
