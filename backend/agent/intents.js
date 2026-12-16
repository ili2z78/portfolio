// Tout ce que l'agent sait dire. Source : fiche.md
//
// Pour ajouter un sujet, copier un bloc :
//   id       nom unique
//   label    texte du bouton (sans label, le sujet n'est jamais proposé en bouton)
//   next     sujets proposés en boutons après la réponse (3 affichés au plus)
//   phrases  façons de poser la question. Inutile d'écrire les fautes ni tous les
//            synonymes : le matcher s'en charge (voir dictionary.js)
//   answers  une ou plusieurs réponses par langue, tirées au hasard

const LINKEDIN = 'https://linkedin.com/in/ilian-arichi'
const GITHUB = 'https://github.com/ili2z78'

const intents = [
  // --- Conversation ---
  {
    id: 'salut',
    next: ['ilian', 'projets', 'foot', 'parcours'],
    phrases: {
      fr: ['salut', 'bonjour', 'salut cava', 'cava', 'comment allez vous', 'comment tu vas'],
      en: ['hello', 'hello how are you', 'how are you'],
      es: ['hola', 'hola que tal', 'que tal', 'como estas'],
    },
    answers: {
      fr: [
        "Salut ! Je réponds aux questions sur Ilian. Coup d'envoi quand vous voulez.",
        'Bonjour ! Son parcours, ses projets, le foot : par quoi on commence ?',
      ],
      en: ['Hi! I answer questions about Ilian. Kick off whenever you like.'],
      es: ['¡Hola! Respondo a preguntas sobre Ilian. El saque inicial es suyo.'],
    },
  },
  {
    id: 'merci',
    next: ['projets', 'competences', 'contact', 'foot'],
    phrases: {
      fr: ['merci', 'merci beaucoup', 'super merci', 'ok merci', 'top', 'parfait'],
      en: ['thanks', 'thank you very much', 'great thanks'],
      es: ['gracias', 'muchas gracias'],
    },
    answers: {
      fr: ['Avec plaisir ! Une autre question sur Ilian ?', 'De rien, belle passe !'],
      en: ["You're welcome! Anything else about Ilian?"],
      es: ['¡De nada! ¿Otra pregunta sobre Ilian?'],
    },
  },
  {
    id: 'aurevoir',
    next: ['contact', 'cv', 'secret'],
    phrases: {
      fr: ['au revoir', 'bonne journee', 'a bientot', 'a plus'],
      en: ['bye', 'goodbye', 'see you'],
      es: ['adios', 'hasta luego'],
    },
    answers: {
      fr: ['À bientôt ! Coup de sifflet final.'],
      en: ["See you! That's the final whistle."],
      es: ['¡Hasta pronto! Pitido final.'],
    },
  },
  {
    id: 'assistant',
    label: { fr: 'Qui es-tu ?', en: 'Who are you?', es: '¿Quién eres?' },
    next: ['site', 'ilian', 'secret', 'projets'],
    phrases: {
      fr: ['tu es qui', 'vous etes qui', 'tu es un robot', 'tu es une ia', 'comment tu fonctionnes', 'comment marche ce chatbot', 'tu es chatgpt', 'es tu ilian', 'tu peux faire quoi', 'a quoi tu sers'],
      en: ['who are you', 'are you a robot', 'are you an ai', 'are you ilian', 'how do you work', 'what can you do'],
      es: ['quien eres', 'eres un robot', 'eres ilian', 'como funcionas', 'que puedes hacer'],
    },
    answers: {
      fr: ["Je suis l'assistant de ce site, pas Ilian lui-même. Aucune IA externe ici : je compare votre question à une liste de sujets et je donne une réponse écrite à l'avance."],
      en: ["I'm this site's assistant, not Ilian himself. No external AI here: I compare your question with a list of topics and give an answer written in advance."],
      es: ['Soy el asistente de este sitio, no Ilian. Aquí no hay IA externa: comparo su pregunta con una lista de temas y doy una respuesta escrita de antemano.'],
    },
  },

  // --- Ilian et son parcours ---
  {
    id: 'ilian',
    label: { fr: 'Qui est Ilian ?', en: 'Who is Ilian?', es: '¿Quién es Ilian?' },
    next: ['cagip', 'parcours', 'projets', 'foot'],
    phrases: {
      fr: ['ilian', 'qui est il', 'c est qui', 'c est qui ilian', 'parle moi de lui', 'parle moi d ilian', 'presente ilian', 'il fait quoi dans la vie', 'son profil', 'resume son profil'],
      en: ['who is he', 'tell me about him', 'tell me about ilian', 'introduce ilian', 'his profile'],
      es: ['quien es', 'quien es el', 'hablame de el', 'hablame de ilian', 'su perfil'],
    },
    answers: {
      fr: ["Ilian est alternant DevOps dans l'équipe CI/CD de CA-GIP et étudiant en 3e année de Bachelor Ingénierie DevOps à l'ESGI. Il vient du développement web, et ses stages lui ont donné le goût de l'infrastructure."],
      en: ["Ilian is a DevOps apprentice in the CI/CD team at CA-GIP and a third-year DevOps Engineering bachelor's student at ESGI. He comes from web development, and his internships gave him a taste for infrastructure."],
      es: ['Ilian trabaja como aprendiz DevOps en el equipo CI/CD de CA-GIP y cursa el tercer año del Bachelor en Ingeniería DevOps en ESGI. Viene del desarrollo web, y sus prácticas le dieron el gusto por la infraestructura.'],
    },
  },
  {
    id: 'parcours',
    label: { fr: 'Quel est son parcours ?', en: 'What is his background?', es: '¿Cuál es su trayectoria?' },
    next: ['cagip', 'oliphant', 'lacentrale', 'formation'],
    phrases: {
      fr: ['son parcours', 'parcours professionnel', 'ses experiences professionnelles', 'ou a t il travaille', 'il a travaille ou', 'ses stages', 'quels stages a t il fait', 'dans quelles entreprises', 'ses anciens boulots'],
      en: ['his experience', 'work experience', 'where did he work', 'his internships', 'which companies', 'previous jobs'],
      es: ['su experiencia', 'experiencia profesional', 'donde ha trabajado', 'sus practicas', 'en que empresas'],
    },
    answers: {
      fr: ["Il est en alternance DevOps chez CA-GIP depuis octobre 2026. Avant ça, deux stages chez Oliphant (2025 et 2026) et un à La Centrale (2024), en développement web. Son premier contact avec la tech : un stage d'observation chez Orange, en 2019."],
      en: ['He has been a DevOps apprentice at CA-GIP since October 2026. Before that: two internships at Oliphant (2025 and 2026) and one at La Centrale (2024), in web development. His first contact with tech was a one-week observation placement at Orange in 2019.'],
      es: ['Es aprendiz DevOps en CA-GIP desde octubre de 2026. Antes hizo dos prácticas en Oliphant (2025 y 2026) y una en La Centrale (2024), en desarrollo web. Su primer contacto con la tecnología fue una semana de observación en Orange, en 2019.'],
    },
  },
  {
    id: 'cagip',
    label: { fr: 'Que fait-il chez CA-GIP ?', en: 'What does he do at CA-GIP?', es: '¿Qué hace en CA-GIP?' },
    next: ['cicd', 'aws', 'oliphant', 'devops'],
    phrases: {
      fr: ['cagip', 'il fait quoi a cagip', 'son alternance', 'ou est il en alternance', 'son travail actuel', 'il fait quoi comme boulot', 'il travaille ou en ce moment', 'ses missions en alternance', 'son entreprise', 'son equipe au travail', 'quel est son travail', 'periode d essai'],
      en: ['cagip', 'his apprenticeship', 'his current job', 'where does he work', 'where does he work now', 'what does he do for work', 'what does he do for a living', 'what is his job', 'his company'],
      es: ['cagip', 'su alternancia', 'su trabajo actual', 'donde trabaja', 'donde trabaja ahora', 'cual es su trabajo', 'su empresa'],
    },
    answers: {
      fr: ["Chez CA-GIP (Crédit Agricole Group Infrastructure Platform), à Guyancourt, il fait partie de l'équipe CI/CD depuis octobre 2026. Il conçoit et maintient des pipelines GitLab, automatise en Python, déploie sur AWS et participe aux mises en production. Sa période d'essai est validée."],
      en: ['At CA-GIP (Crédit Agricole Group Infrastructure Platform) in Guyancourt, he has been in the CI/CD team since October 2026. He designs and maintains GitLab pipelines, automates in Python, deploys to AWS and takes part in production releases. He has passed his trial period.'],
      es: ['En CA-GIP (Crédit Agricole Group Infrastructure Platform), en Guyancourt, forma parte del equipo CI/CD desde octubre de 2026. Diseña y mantiene pipelines de GitLab, automatiza en Python, despliega en AWS y participa en las puestas en producción. Ha superado el periodo de prueba.'],
    },
  },
  {
    id: 'oliphant',
    label: { fr: "Qu'a-t-il fait chez Oliphant ?", en: 'What did he do at Oliphant?', es: '¿Qué hizo en Oliphant?' },
    next: ['confidentiel', 'lacentrale', 'web', 'cicd'],
    phrases: {
      fr: ['oliphant', 'stage oliphant', 'ses stages chez oliphant', 'bures sur yvette'],
      en: ['oliphant internship'],
      es: ['practicas en oliphant'],
    },
    answers: {
      fr: ["Deux stages à Bures-sur-Yvette. En 2025 : des sites web pour des clients, du traitement de tickets et ses premiers pas côté Ops. En 2026 : refonte de sites, mise en place d'un pipeline CI/CD et déploiement sur Hostinger. Le tout en JavaScript, React, Node.js et PHP."],
      en: ['Two internships in Bures-sur-Yvette. In 2025: client websites, ticket handling and his first steps in Ops. In 2026: website redesigns, setting up a CI/CD pipeline and deploying to Hostinger. All with JavaScript, React, Node.js and PHP.'],
      es: ['Dos prácticas en Bures-sur-Yvette. En 2025: sitios web para clientes, gestión de tickets y sus primeros pasos en Ops. En 2026: rediseño de sitios, creación de un pipeline CI/CD y despliegue en Hostinger. Todo con JavaScript, React, Node.js y PHP.'],
    },
  },
  {
    id: 'confidentiel',
    label: { fr: 'Le projet confidentiel ?', en: 'The confidential project?', es: '¿El proyecto confidencial?' },
    next: ['oliphant', 'cagip', 'projets'],
    phrases: {
      fr: ['projet confidentiel', 'projet confidentiel oliphant', 'c est quoi le projet confidentiel', 'idee du dirigeant', 'recherche d investisseurs', 'dossier d investissement'],
      en: ['confidential project', 'what is the confidential project', 'investors'],
      es: ['proyecto confidencial', 'cual es el proyecto confidencial', 'inversores'],
    },
    answers: {
      fr: ["Chez Oliphant, Ilian a participé à la préparation du dossier d'investissement et à la recherche d'investisseurs, autour d'une idée du dirigeant. Le reste est confidentiel."],
      en: ["At Oliphant, Ilian helped prepare the investment file and look for investors, around an idea of the company's director. The rest is confidential."],
      es: ['En Oliphant, Ilian participó en la preparación del dossier de inversión y en la búsqueda de inversores, en torno a una idea del director. El resto es confidencial.'],
    },
  },
  {
    id: 'lacentrale',
    label: { fr: "Qu'a-t-il fait à La Centrale ?", en: 'What did he do at La Centrale?', es: '¿Qué hizo en La Centrale?' },
    next: ['oliphant', 'cagip', 'web'],
    phrases: {
      fr: ['lacentrale', 'stage lacentrale'],
      en: ['lacentrale internship'],
      es: ['practicas en lacentrale'],
    },
    answers: {
      fr: ["Un stage en développement front-end et back-end à Paris, d'avril à juillet 2024 : gestion d'incidents, refonte de pages, mise en production d'applications et maintenance d'outils utilisés en entreprise."],
      en: ['A front-end and back-end development internship in Paris, from April to July 2024: incident handling, page redesigns, production releases and maintenance of tools used in the company.'],
      es: ['Unas prácticas de desarrollo front-end y back-end en París, de abril a julio de 2024: gestión de incidentes, rediseño de páginas, puesta en producción de aplicaciones y mantenimiento de herramientas usadas en la empresa.'],
    },
  },
  {
    id: 'orange',
    label: { fr: 'Et son stage chez Orange ?', en: 'What about Orange?', es: '¿Y sus prácticas en Orange?' },
    next: ['parcours', 'formation', 'devops'],
    phrases: {
      fr: ['orange', 'stage orange', 'stage d observation', 'stage de 3e', 'pourquoi l informatique', 'd ou vient sa passion pour l informatique'],
      en: ['orange internship', 'why did he choose tech'],
      es: ['practicas en orange', 'por que la informatica'],
    },
    answers: {
      fr: ["C'était son stage d'observation de 3e, une semaine à Guyancourt en décembre 2019. Il y a découvert le matériel informatique et les métiers de la tech, et c'est ce qui lui a donné envie de travailler dans l'informatique."],
      en: ['It was a one-week observation placement in Guyancourt in December 2019, when he was in middle school. He discovered computer hardware and tech jobs, and that is what made him want to work in IT.'],
      es: ['Fue una semana de observación en Guyancourt, en diciembre de 2019, cuando estaba en secundaria. Descubrió el hardware y los oficios de la tecnología, y eso le dio ganas de trabajar en informática.'],
    },
  },
  {
    id: 'formation',
    label: { fr: 'Quelles études a-t-il faites ?', en: 'What did he study?', es: '¿Qué ha estudiado?' },
    next: ['certification', 'reseau', 'agilite', 'cagip'],
    phrases: {
      fr: ['ses etudes', 'sa formation', 'ses diplomes', 'il est dans quelle ecole', 'il etudie quoi', 'il etudie ou', 'esgi', 'efrei', 'il fait quoi a l esgi', 'il a fait quoi a l efrei', 'quel bac a t il', 'son bac', 'lycee', 'specialites au bac', 'quelle annee d etudes'],
      en: ['his studies', 'his education', 'which school', 'where does he study', 'esgi', 'efrei', 'his degree', 'high school'],
      es: ['sus estudios', 'su formacion', 'donde estudia', 'que estudia', 'esgi', 'efrei', 'su titulo', 'instituto'],
    },
    answers: {
      fr: ["Il est en 3e année de Bachelor Ingénierie DevOps à l'ESGI, en alternance. Avant : deux années validées en Développement Web et Applications à l'EFREI (2024 à 2026), et un bac général en 2023, spécialités Maths, NSI et SES."],
      en: ["He is in the third year of a DevOps Engineering bachelor's at ESGI, as an apprentice. Before that: two completed years of Web and App Development at EFREI (2024 to 2026), and a general baccalauréat in 2023 with maths, computer science and economics."],
      es: ['Cursa el tercer año del Bachelor en Ingeniería DevOps en ESGI, como aprendiz. Antes: dos años aprobados de Desarrollo Web y Aplicaciones en EFREI (2024 a 2026), y el bachillerato general en 2023, con matemáticas, informática y economía.'],
    },
  },
  {
    id: 'certification',
    label: { fr: 'A-t-il des certifications ?', en: 'Does he have certifications?', es: '¿Tiene certificaciones?' },
    next: ['reseau', 'formation', 'competences'],
    phrases: {
      fr: ['certification', 'ses certifications', 'certification cisco', 'ccna'],
      en: ['cisco certification', 'ccna'],
      es: ['certificacion cisco', 'ccna'],
    },
    answers: {
      fr: ['Oui : Cisco CCNA, Présentation des réseaux (ITNv7), avec la Cisco Networking Academy, en 2026.'],
      en: ['Yes: Cisco CCNA, Introduction to Networks (ITNv7), with the Cisco Networking Academy, in 2026.'],
      es: ['Sí: Cisco CCNA, Introducción a las redes (ITNv7), con la Cisco Networking Academy, en 2026.'],
    },
  },
  {
    id: 'langues',
    label: { fr: 'Quelles langues parle-t-il ?', en: 'Which languages does he speak?', es: '¿Qué idiomas habla?' },
    next: ['formation', 'loisirs', 'contact'],
    phrases: {
      fr: ['ses langues', 'il parle quelles langues', 'il parle anglais', 'son niveau en anglais', 'il parle espagnol', 'langues etrangeres'],
      en: ['does he speak english', 'does he speak french', 'does he speak spanish', 'his english level', 'spoken languages'],
      es: ['habla espanol', 'habla ingles', 'habla frances', 'su nivel de ingles'],
    },
    answers: {
      fr: ["Trois langues : le français (langue maternelle), l'anglais (C1) et l'espagnol (C1/C2, courant)."],
      en: ['Three languages: French (native), English (C1) and Spanish (C1/C2, fluent).'],
      es: ['Tres idiomas: francés (lengua materna), inglés (C1) y español (C1/C2, fluido).'],
    },
  },

  // --- Compétences ---
  {
    id: 'competences',
    label: { fr: 'Quelles sont ses compétences ?', en: 'What are his skills?', es: '¿Cuáles son sus habilidades?' },
    next: ['cicd', 'docker', 'linux', 'web'],
    phrases: {
      fr: ['ses competences', 'il sait faire quoi', 'ses outils', 'quelles technos il utilise', 'langages de programmation', 'quels langages il connait', 'points forts', 'il est bon en quoi', 'competences techniques', 'il sait coder'],
      en: ['his skills', 'what can he do', 'what tools does he use', 'programming languages', 'which programming languages does he know', 'tech stack', 'what is he good at'],
      es: ['sus habilidades', 'que sabe hacer', 'que herramientas usa', 'lenguajes de programacion', 'que tecnologias conoce'],
    },
    answers: {
      fr: ["Côté DevOps : CI/CD, GitLab CI, AWS, Docker, Linux et gestion d'incidents. Côté code : Python, JavaScript, PHP, Java et SQL, avec Vue.js, React, Node.js, Express et MongoDB."],
      en: ['On the DevOps side: CI/CD, GitLab CI, AWS, Docker, Linux and incident handling. On the code side: Python, JavaScript, PHP, Java and SQL, with Vue.js, React, Node.js, Express and MongoDB.'],
      es: ['En DevOps: CI/CD, GitLab CI, AWS, Docker, Linux y gestión de incidentes. En código: Python, JavaScript, PHP, Java y SQL, con Vue.js, React, Node.js, Express y MongoDB.'],
    },
  },
  {
    id: 'devops',
    label: { fr: 'Pourquoi le DevOps ?', en: 'Why DevOps?', es: '¿Por qué DevOps?' },
    next: ['cagip', 'cicd', 'docker', 'projets'],
    phrases: {
      fr: ['devops', 'pourquoi il a choisi le devops', 'du web au devops', 'qu est ce qui lui plait dans le devops'],
      en: ['why did he choose devops', 'from web to devops'],
      es: ['por que eligio devops'],
    },
    answers: {
      fr: ["Il a commencé par le développement web. Pendant ses stages, il a touché à la mise en production, à l'hébergement et à la gestion d'incidents, et il y a pris goût : suivre un projet en entier, du code jusqu'à la production."],
      en: ['He started in web development. During his internships he worked on production releases, hosting and incident handling, and got a taste for it: following a project all the way from code to production.'],
      es: ['Empezó en el desarrollo web. En sus prácticas trabajó en puestas en producción, alojamiento y gestión de incidentes, y le gustó: seguir un proyecto entero, del código a la producción.'],
    },
  },
  {
    id: 'docker',
    label: { fr: 'A-t-il utilisé Docker ?', en: 'Has he used Docker?', es: '¿Ha usado Docker?' },
    next: ['projetdevops', 'cicd', 'site', 'linux'],
    phrases: {
      fr: ['docker', 'il connait docker', 'conteneurs', 'conteneurisation'],
      en: ['does he know docker', 'containers'],
      es: ['conoce docker', 'contenedores'],
    },
    answers: {
      fr: ["Oui, dans un projet DevOps en groupe à l'EFREI : conteneurisation avec Docker, pipelines CI/CD et notifications sur Discord. Ce site tourne aussi dans des conteneurs Docker."],
      en: ['Yes, in a group DevOps project at EFREI: containerisation with Docker, CI/CD pipelines and Discord notifications. This site also runs in Docker containers.'],
      es: ['Sí, en un proyecto DevOps en grupo en EFREI: contenedores con Docker, pipelines CI/CD y notificaciones en Discord. Este sitio también funciona en contenedores Docker.'],
    },
  },
  {
    id: 'linux',
    label: { fr: 'Connaît-il Linux ?', en: 'Does he know Linux?', es: '¿Conoce Linux?' },
    next: ['reparation', 'docker', 'reseau'],
    phrases: {
      fr: ['linux', 'debian', 'administration systeme', 'sysadmin', 'ses competences linux'],
      en: ['linux skills', 'system administration'],
      es: ['administracion de sistemas'],
    },
    answers: {
      fr: ["Oui. Dans un projet de groupe à l'ESGI, il a diagnostiqué et réparé deux pannes d'un serveur Debian (un service systemd et le routage IP), puis écrit une partie du pare-feu nftables."],
      en: ['Yes. In a group project at ESGI, he diagnosed and fixed two faults on a Debian server (a systemd service and IP routing), then wrote part of the nftables firewall.'],
      es: ['Sí. En un proyecto en grupo en ESGI, diagnosticó y reparó dos averías de un servidor Debian (un servicio systemd y el enrutamiento IP) y escribió parte del firewall nftables.'],
    },
  },
  {
    id: 'python',
    label: { fr: 'Fait-il du Python ?', en: 'Does he use Python?', es: '¿Usa Python?' },
    next: ['repoaudit', 'cagip', 'competences'],
    phrases: {
      fr: ['python', 'il connait python', 'il code en python'],
      en: ['does he know python'],
      es: ['conoce python'],
    },
    answers: {
      fr: ["Oui : il automatise en Python chez CA-GIP. À l'ESGI, il a aussi travaillé en groupe sur repoaudit, un outil Python qui audite des dépôts GitHub."],
      en: ['Yes: he automates in Python at CA-GIP. At ESGI he also worked in a group on repoaudit, a Python tool that audits GitHub repositories.'],
      es: ['Sí: automatiza en Python en CA-GIP. En ESGI también trabajó en grupo en repoaudit, una herramienta Python que audita repositorios de GitHub.'],
    },
  },
  {
    id: 'java',
    label: { fr: 'Fait-il du Java ?', en: 'Does he use Java?', es: '¿Usa Java?' },
    next: ['web', 'competences', 'projets'],
    phrases: {
      fr: ['java', 'il connait java', 'il code en java', 'android', 'application android', 'application mobile', 'projet android', 'room'],
      en: ['does he know java', 'android app', 'mobile app'],
      es: ['conoce java', 'aplicacion android', 'aplicacion movil'],
    },
    answers: {
      fr: ["Oui : à l'EFREI, il a fait une application Android en Java, avec connexion et inscription gérées avec Room."],
      en: ['Yes: at EFREI he made an Android app in Java, with sign-in and sign-up handled with Room.'],
      es: ['Sí: en EFREI hizo una aplicación Android en Java, con inicio de sesión y registro gestionados con Room.'],
    },
  },
  {
    id: 'cicd',
    label: { fr: 'Quelle expérience en CI/CD ?', en: 'What CI/CD experience?', es: '¿Qué experiencia en CI/CD?' },
    next: ['cagip', 'repoaudit', 'projetdevops', 'aws'],
    phrases: {
      fr: ['cicd', 'gitlab', 'gitlab ci', 'pipeline', 'ses pipelines', 'deploiement automatique', 'integration continue'],
      en: ['cicd', 'gitlab pipelines', 'continuous integration', 'continuous deployment'],
      es: ['cicd', 'integracion continua', 'despliegue continuo'],
    },
    answers: {
      fr: ["C'est son métier chez CA-GIP : concevoir et maintenir des pipelines GitLab. Avant ça, il a mis en place un pipeline chez Oliphant et s'est occupé du workflow CI de repoaudit. Le CI/CD, c'est un peu son milieu de terrain."],
      en: ["It's his job at CA-GIP: designing and maintaining GitLab pipelines. He also set up a pipeline at Oliphant and handled the CI workflow of repoaudit. CI/CD is his midfield, so to speak."],
      es: ['Es su trabajo en CA-GIP: diseñar y mantener pipelines de GitLab. También creó un pipeline en Oliphant y se encargó del workflow de CI de repoaudit. El CI/CD es, digamos, su centro del campo.'],
    },
  },
  {
    id: 'aws',
    label: { fr: 'Connaît-il AWS ?', en: 'Does he know AWS?', es: '¿Conoce AWS?' },
    next: ['cagip', 'cicd', 'docker'],
    phrases: {
      fr: ['aws', 'amazon web services', 'cloud', 'il connait le cloud'],
      en: ['aws', 'cloud experience'],
      es: ['aws', 'la nube'],
    },
    answers: {
      fr: ["Oui, il déploie sur AWS dans le cadre de son alternance chez CA-GIP. Le cloud fait aussi partie de sa formation à l'ESGI."],
      en: ['Yes, he deploys to AWS as part of his apprenticeship at CA-GIP. Cloud is also part of his studies at ESGI.'],
      es: ['Sí, despliega en AWS dentro de su trabajo en CA-GIP. La nube también forma parte de sus estudios en ESGI.'],
    },
  },
  {
    id: 'web',
    label: { fr: 'Et le développement web ?', en: 'What about web development?', es: '¿Y el desarrollo web?' },
    next: ['stockmyproducts', 'medsearch', 'oliphant', 'site'],
    phrases: {
      fr: ['developpement web', 'javascript', 'react', 'vue', 'node', 'express', 'php', 'mongodb', 'sql', 'html css', 'front end', 'back end', 'fullstack', 'il connait react'],
      en: ['web development', 'javascript', 'react', 'frontend', 'backend'],
      es: ['desarrollo web', 'javascript', 'react'],
    },
    answers: {
      fr: ["C'est de là qu'il vient : deux années de développement web à l'EFREI et trois stages. Il a travaillé avec JavaScript, React, Vue.js, Node.js, Express, PHP et MongoDB."],
      en: ["That's where he comes from: two years of web development at EFREI and three internships. He has worked with JavaScript, React, Vue.js, Node.js, Express, PHP and MongoDB."],
      es: ['De ahí viene: dos años de desarrollo web en EFREI y tres prácticas. Ha trabajado con JavaScript, React, Vue.js, Node.js, Express, PHP y MongoDB.'],
    },
  },
  {
    id: 'autretechno',
    next: ['competences', 'docker', 'contact'],
    phrases: {
      fr: ['kubernetes', 'terraform', 'ansible', 'azure', 'gcp', 'jenkins', 'angular', 'rust', 'golang', 'symfony', 'laravel', 'typescript', 'prometheus', 'grafana', 'il connait kubernetes', 'il connait terraform', 'kubernetes et terraform', 'il maitrise kubernetes et terraform'],
      en: ['does he know kubernetes', 'does he use terraform'],
      es: ['conoce kubernetes', 'usa terraform'],
    },
    answers: {
      fr: [`Je n'ai pas cette techno dans mes infos, donc je préfère ne pas m'avancer. Le mieux est de lui demander : ${LINKEDIN}`],
      en: [`I don't have that technology in my notes, so I'd rather not guess. Best to ask him: ${LINKEDIN}`],
      es: [`No tengo esa tecnología en mis datos, así que prefiero no suponer. Lo mejor es preguntarle: ${LINKEDIN}`],
    },
  },

  // --- Projets ---
  {
    id: 'projets',
    label: { fr: 'Quels sont ses projets ?', en: 'What are his projects?', es: '¿Cuáles son sus proyectos?' },
    next: ['repoaudit', 'reseau', 'reparation', 'labyrinthe'],
    phrases: {
      fr: ['ses projets', 'montre moi ses projets', 'il a fait quoi comme projets', 'ses realisations', 'projets perso', 'projets d ecole', 'qu a t il construit', 'un exemple de projet'],
      en: ['his projects', 'show me his projects', 'what has he built', 'personal projects', 'school projects'],
      es: ['sus proyectos', 'que proyectos ha hecho', 'proyectos personales'],
    },
    answers: {
      fr: ["Côté DevOps : repoaudit (audit de dépôts GitHub), la réparation d'un serveur Debian, un réseau Cisco multi-sites et un projet Docker + CI/CD. Côté web, mobile et jeu : StockMyProducts, MedSearch, une application Android et un labyrinthe 3D. Demandez-moi celui qui vous intéresse !"],
      en: ['DevOps: repoaudit (GitHub repository audits), a Debian server repair, a multi-site Cisco network and a Docker + CI/CD project. Web, mobile and games: StockMyProducts, MedSearch, an Android app and a 3D maze. Ask me about any of them!'],
      es: ['DevOps: repoaudit (auditoría de repositorios GitHub), la reparación de un servidor Debian, una red Cisco con varias sedes y un proyecto Docker + CI/CD. Web, móvil y juegos: StockMyProducts, MedSearch, una aplicación Android y un laberinto 3D. ¡Pregúnteme por el que le interese!'],
    },
  },
  {
    id: 'repoaudit',
    label: { fr: "C'est quoi repoaudit ?", en: 'What is repoaudit?', es: '¿Qué es repoaudit?' },
    next: ['python', 'cicd', 'reparation', 'projets'],
    phrases: {
      fr: ['repoaudit', 'audit de depots', 'audit hygiene depots', 'projet python esgi', 'sa part sur repoaudit'],
      en: ['repository audit', 'his part in repoaudit'],
      es: ['auditoria de repositorios'],
    },
    answers: {
      fr: [`Un outil Python fait en groupe à l'ESGI (2026) qui audite l'hygiène de dépôts GitHub : CI, README, licence, protection de branche. Ilian s'est occupé de la partie API GitHub et du workflow CI. Le code est sur la carte du projet.`],
      en: [`A Python tool built in a group at ESGI (2026) that audits the hygiene of GitHub repositories: CI, README, licence, branch protection. Ilian handled the GitHub API part and the CI workflow. The code is linked on the project card.`],
      es: [`Una herramienta Python hecha en grupo en ESGI (2026) que audita la higiene de repositorios GitHub: CI, README, licencia, protección de ramas. Ilian se encargó de la parte de la API de GitHub y del workflow de CI. El código está en la tarjeta del proyecto.`],
    },
  },
  {
    id: 'reparation',
    label: { fr: 'Le projet de réparation Linux ?', en: 'The Linux repair project?', es: '¿El proyecto de reparación Linux?' },
    next: ['linux', 'reseau', 'repoaudit'],
    phrases: {
      fr: ['reparations apres migration', 'projet linux', 'reparation du serveur', 'serveur debian en panne', 'pare feu', 'nftables', 'systemd'],
      en: ['linux project', 'server repair', 'firewall'],
      es: ['proyecto linux', 'reparacion del servidor', 'cortafuegos'],
    },
    answers: {
      fr: ["Un projet de groupe à l'ESGI (2026) : remettre en état un serveur Debian après une migration, puis écrire un pare-feu nftables. Ilian a réparé deux pannes (un service systemd et le routage IP), écrit une partie du pare-feu et assemblé la fiche d'intervention."],
      en: ['A group project at ESGI (2026): fixing a Debian server after a migration, then writing an nftables firewall. Ilian repaired two faults (a systemd service and IP routing), wrote part of the firewall and put together the intervention report.'],
      es: ['Un proyecto en grupo en ESGI (2026): reparar un servidor Debian tras una migración y escribir un firewall nftables. Ilian reparó dos averías (un servicio systemd y el enrutamiento IP), escribió parte del firewall y montó el informe de intervención.'],
    },
  },
  {
    id: 'projetdevops',
    label: { fr: "Le projet DevOps de l'EFREI ?", en: 'The EFREI DevOps project?', es: '¿El proyecto DevOps de EFREI?' },
    next: ['docker', 'cicd', 'repoaudit'],
    phrases: {
      fr: ['projet devops', 'projet docker', 'projet efrei', 'chatops', 'notifications discord'],
      en: ['devops project', 'docker project', 'discord notifications'],
      es: ['proyecto devops', 'proyecto docker'],
    },
    answers: {
      fr: [`Un projet de groupe à l'EFREI : conteneurisation avec Docker, pipelines CI/CD et notifications ChatOps sur Discord.`],
      en: [`A group project at EFREI: containerisation with Docker, CI/CD pipelines and ChatOps notifications on Discord.`],
      es: [`Un proyecto en grupo en EFREI: contenedores con Docker, pipelines CI/CD y notificaciones ChatOps en Discord.`],
    },
  },
  {
    id: 'reseau',
    label: { fr: 'Le projet réseau Cisco ?', en: 'The Cisco network project?', es: '¿El proyecto de red Cisco?' },
    next: ['certification', 'reparation', 'agilite'],
    phrases: {
      fr: ['projet reseau', 'reseau', 'cisco', 'packet tracer', 'il connait les reseaux'],
      en: ['network project', 'networking skills'],
      es: ['proyecto de red', 'redes'],
    },
    answers: {
      fr: ["DEV_Security, un projet en binôme à l'ESGI (2026) : le réseau d'une entreprise avec un siège à Paris et quatre agences, simulé sur Packet Tracer. Au programme : adressage VLSM, OSPF, filtrage par ACL et VPN IPsec entre les sites."],
      en: ['DEV_Security, a project done in a pair at ESGI (2026): the network of a company with its head office in Paris and four branches, simulated on Packet Tracer. It covers VLSM addressing, OSPF, ACL filtering and IPsec VPNs between sites.'],
      es: ['DEV_Security, un proyecto en pareja en ESGI (2026): la red de una empresa con sede en París y cuatro agencias, simulada en Packet Tracer. Incluye direccionamiento VLSM, OSPF, filtrado con ACL y VPN IPsec entre las sedes.'],
    },
  },
  {
    id: 'agilite',
    label: { fr: 'Le projet Agilité ?', en: 'The Agile project?', es: '¿El proyecto de agilidad?' },
    next: ['formation', 'projets', 'cagip'],
    phrases: {
      fr: ['agilite', 'agile', 'scrum', 'projet agilite', 'projet scrum', 'cycle en v', 'lean canvas', 'terraingo', 'sprint et associes'],
      en: ['agile project', 'scrum project', 'does he know scrum'],
      es: ['proyecto agil', 'proyecto scrum', 'conoce scrum'],
    },
    answers: {
      fr: ["Une soutenance en jeu de rôle à l'ESGI (2026), en équipe de trois : « Le Match : V contre Agile ». Leur équipe, Sprint & Associés, devait convaincre un dirigeant attaché au cycle en V de passer à Scrum. Ils ont aussi fait le Lean Canvas de TerrainGo, une appli de réservation de terrains de foot."],
      en: ['A role-play presentation at ESGI (2026), in a team of three: "The Match: V-model vs Agile". Their team, Sprint & Associés, had to convince a manager attached to the V-model to move to Scrum. They also made the Lean Canvas of TerrainGo, an app for booking football pitches.'],
      es: ['Una presentación en forma de juego de rol en ESGI (2026), en equipo de tres: «El partido: V contra Agile». Su equipo, Sprint & Associés, tenía que convencer a un directivo fiel al ciclo en V de pasar a Scrum. También hicieron el Lean Canvas de TerrainGo, una aplicación para reservar campos de fútbol.'],
    },
  },
  {
    id: 'stockmyproducts',
    label: { fr: "C'est quoi StockMyProducts ?", en: 'What is StockMyProducts?', es: '¿Qué es StockMyProducts?' },
    next: ['medsearch', 'web', 'java'],
    phrases: {
      fr: ['stockmyproducts', 'gestion de stock', 'api rest'],
      en: ['stock management api'],
      es: ['gestion de inventario'],
    },
    answers: {
      fr: ["Une API REST de gestion de stock faite en groupe à l'EFREI, en Node.js, Express et MongoDB. Ilian s'est occupé des mouvements de stock et de la mise en place du serveur."],
      en: ['A stock management REST API built in a group at EFREI with Node.js, Express and MongoDB. Ilian handled stock movements and the server setup.'],
      es: ['Una API REST de gestión de stock hecha en grupo en EFREI con Node.js, Express y MongoDB. Ilian se encargó de los movimientos de stock y de la puesta en marcha del servidor.'],
    },
  },
  {
    id: 'medsearch',
    label: { fr: "C'est quoi MedSearch ?", en: 'What is MedSearch?', es: '¿Qué es MedSearch?' },
    next: ['stockmyproducts', 'site', 'web'],
    phrases: { fr: ['medsearch'], en: ['medsearch app'], es: ['aplicacion medsearch'] },
    answers: {
      fr: ['Une application web en Vue 3 et Vite, avec un back Express et une interface bilingue français/anglais.'],
      en: ['A web app built with Vue 3 and Vite, with an Express back end and a bilingual French/English interface.'],
      es: ['Una aplicación web en Vue 3 y Vite, con back-end en Express e interfaz bilingüe francés/inglés.'],
    },
  },
  {
    id: 'labyrinthe',
    label: { fr: "C'est quoi son jeu vidéo ?", en: 'What is his video game?', es: '¿Cuál es su videojuego?' },
    next: ['site', 'penaltys', 'projets'],
    phrases: {
      fr: ['jeu video', 'labyrinthe', 'labyrinthe 3d', 'threejs', 'il a cree un jeu'],
      en: ['video game', 'maze', '3d maze', 'did he make a game'],
      es: ['videojuego', 'laberinto 3d'],
    },
    answers: {
      fr: ['Un labyrinthe 3D en Three.js, un projet personnel : génération procédurale, trois personnages jouables et multijoueur local en écran partagé. Une démo jouable vous attend dans la section Projets.'],
      en: ['A 3D maze in Three.js, a personal project: procedural generation, three playable characters and local split-screen multiplayer. There is a playable demo in the Projects section.'],
      es: ['Un laberinto 3D en Three.js, un proyecto personal: generación procedural, tres personajes jugables y multijugador local en pantalla partida. Hay una demo jugable en la sección Projets.'],
    },
  },
  {
    id: 'site',
    label: { fr: 'Comment est fait ce site ?', en: 'How was this site built?', es: '¿Cómo está hecho este sitio?' },
    next: ['docker', 'assistant', 'secret', 'penaltys'],
    phrases: {
      fr: ['ce site', 'comment il a fait ce site', 'avec quoi est fait le site', 'ce portfolio', 'technos du site', 'code du site', 'pourquoi un terrain de foot sur le site', 'hebergement du site'],
      en: ['this site', 'how did he build this website', 'this portfolio', 'how is this site made'],
      es: ['este sitio', 'como hizo esta pagina', 'este portfolio'],
    },
    answers: {
      fr: ["Le front est en Vue 3, Vite, Tailwind et GSAP, le back en Node.js et Express. Le concept : un pipeline CI/CD dessiné comme un terrain de foot, avec une séance de penaltys. Il est en ligne sur Render, avec l'API dans un conteneur Docker. GitHub Actions vérifie chaque push et contrôle toutes les 6 heures que le site répond."],
      en: ['The front end uses Vue 3, Vite, Tailwind and GSAP, the back end Node.js and Express. The concept: a CI/CD pipeline drawn as a football pitch, with a penalty shootout. It is hosted on Render, with the API in a Docker container. GitHub Actions checks every push, and checks every 6 hours that the site is up.'],
      es: ['El front está hecho con Vue 3, Vite, Tailwind y GSAP, y el back con Node.js y Express. El concepto: un pipeline CI/CD dibujado como un campo de fútbol, con una tanda de penaltis. Está publicado en Render, con la API en un contenedor Docker. GitHub Actions comprueba cada push y, cada 6 horas, que el sitio responde.'],
    },
  },

  // --- Côté perso ---
  {
    id: 'foot',
    label: { fr: 'Il aime le foot ?', en: 'Does he like football?', es: '¿Le gusta el fútbol?' },
    next: ['penaltys', 'loisirs', 'ilian'],
    phrases: {
      fr: ['foot', 'il joue au foot', 'son equipe de foot', 'son equipe preferee', 'son club', 'il supporte qui', 'om', 'marseille', 'realmadrid', 'benzema', 'vinicius', 'psg ou om', 'joueur prefere', 'sport', 'il fait du sport'],
      en: ['football', 'does he play football', 'favourite team', 'favorite player', 'which team does he support', 'sports'],
      es: ['futbol', 'juega al futbol', 'su equipo favorito', 'jugador favorito', 'deporte'],
    },
    answers: {
      fr: [
        "Beaucoup ! Il joue en club depuis 10 ans. Côté supporter : le Real Madrid, avec Benzema et Vinícius, et l'OM.",
        "Dix ans de foot en club, un cœur partagé entre le Real Madrid et l'OM, et deux joueurs fétiches : Benzema et Vinícius.",
      ],
      en: ['Very much! He has played in a club for 10 years. As a fan: Real Madrid, with Benzema and Vinícius, and Olympique de Marseille.'],
      es: ['¡Mucho! Juega en un club desde hace 10 años. Como aficionado: el Real Madrid, con Benzema y Vinícius, y el Olympique de Marsella.'],
    },
  },
  {
    id: 'loisirs',
    label: { fr: "Ses centres d'intérêt ?", en: 'His hobbies?', es: '¿Sus aficiones?' },
    next: ['foot', 'labyrinthe', 'langues'],
    phrases: {
      fr: ['ses loisirs', 'ses passions', 'centres d interet', 'il aime quoi', 'il fait quoi de son temps libre', 'il fait quoi le weekend', 'en dehors du travail', 'cinema', 'ses films preferes', 'voyage', 'il aime voyager'],
      en: ['his hobbies', 'what does he like', 'free time', 'cinema', 'does he like movies', 'travel'],
      es: ['sus aficiones', 'que le gusta', 'tiempo libre', 'cine', 'viajes'],
    },
    answers: {
      fr: ["Le foot, en club depuis 10 ans, le cinéma, surtout les films d'auteur, les voyages pour découvrir d'autres cultures, et ses projets perso en dev et IA."],
      en: ['Football, in a club for 10 years, cinema, especially arthouse films, travelling to discover other cultures, and personal dev and AI projects.'],
      es: ['El fútbol, en un club desde hace 10 años, el cine, sobre todo de autor, los viajes para descubrir otras culturas y sus proyectos personales de desarrollo e IA.'],
    },
  },
  {
    id: 'localisation',
    label: { fr: 'Où est-il basé ?', en: 'Where is he based?', es: '¿Dónde vive?' },
    next: ['cagip', 'contact', 'parcours'],
    phrases: {
      fr: ['ou habite il', 'il habite ou', 'ou est ilian', 'dans quelle ville', 'quelle region', 'son adresse'],
      en: ['where does he live', 'which city', 'his location'],
      es: ['donde vive', 'en que ciudad'],
    },
    answers: {
      fr: ['Il est basé en Île-de-France. Je ne donne pas plus de détails que ça.'],
      en: ["He's based in Île-de-France, the Paris region. That's as precise as I get."],
      es: ['Vive en Île-de-France, la región de París. No doy más detalles.'],
    },
  },

  // --- Contact ---
  {
    id: 'contact',
    label: { fr: 'Comment le contacter ?', en: 'How can I contact him?', es: '¿Cómo contactarlo?' },
    next: ['cv', 'contrat', 'github'],
    phrases: {
      fr: ['contact', 'comment le joindre', 'je veux lui parler', 'besoin de lui parler', 'son linkedin', 'linkedin', 'reseaux sociaux', 'lui envoyer un message', 'son email', 'donne moi son email', 'son telephone', 'son numero de telephone'],
      en: ['contact him', 'how to reach him', 'his linkedin', 'send him a message', 'his email', 'what is his email address', 'his phone number'],
      es: ['contacto', 'como hablar con el', 'su linkedin', 'enviarle un mensaje', 'su email', 'su correo', 'su telefono'],
    },
    answers: {
      fr: [`Avec le formulaire de la section Contact, en bas du site : le message arrive directement chez Ilian. Il est aussi sur LinkedIn : ${LINKEDIN}`],
      en: [`With the form in the Contact section, at the bottom of the site: your message goes straight to Ilian. He is also on LinkedIn: ${LINKEDIN}`],
      es: [`Con el formulario de la sección Contact, al final del sitio: el mensaje le llega directamente a Ilian. También está en LinkedIn: ${LINKEDIN}`],
    },
  },
  {
    id: 'github',
    label: { fr: 'Où voir son code ?', en: 'Where can I see his code?', es: '¿Dónde ver su código?' },
    next: ['repoaudit', 'labyrinthe', 'projets'],
    phrases: {
      fr: ['github', 'son github', 'son code', 'ses depots'],
      en: ['his github', 'his code', 'his repositories'],
      es: ['su github', 'su codigo'],
    },
    answers: {
      fr: [`Sur son GitHub : ${GITHUB}`],
      en: [`On his GitHub: ${GITHUB}`],
      es: [`En su GitHub: ${GITHUB}`],
    },
  },
  {
    id: 'cv',
    label: { fr: 'Où trouver son CV ?', en: 'Where is his CV?', es: '¿Dónde está su CV?' },
    next: ['parcours', 'competences', 'contact'],
    phrases: {
      fr: ['cv', 'son cv', 'telecharger le cv', 'je veux voir son cv'],
      en: ['his resume', 'resume', 'download cv', 'his cv'],
      es: ['su cv', 'descargar cv'],
    },
    answers: {
      fr: ['Il se télécharge dans la section Contact, en bas du site.'],
      en: ['You can download it in the Contact section, at the bottom of the site. It is in French.'],
      es: ['Se puede descargar en la sección Contact, al final del sitio. Está en francés.'],
    },
  },
  {
    id: 'contrat',
    label: { fr: 'Est-il disponible ?', en: 'Is he available?', es: '¿Está disponible?' },
    next: ['contact', 'cv', 'cagip'],
    phrases: {
      fr: ['duree de son contrat', 'combien de temps dure son alternance', 'quand finit son alternance', 'il est disponible quand', 'est il disponible', 'il cherche un travail', 'il cherche un stage', 'il cherche une alternance', 'je veux l embaucher', 'on recrute', 'son salaire', 'il gagne combien', 'pretentions salariales', 'apres son alternance', 'il sera embauche', 'un cdi'],
      en: ['how long is his contract', 'is he available', 'when is he available', 'is he looking for a job', 'i want to hire him', 'his salary', 'how much does he earn', 'after his apprenticeship'],
      es: ['duracion de su contrato', 'esta disponible', 'busca trabajo', 'quiero contratarlo', 'su salario', 'cuanto gana'],
    },
    answers: {
      fr: [`Contrat, disponibilité, salaire : je ne peux pas répondre à sa place. Le mieux est de lui écrire sur LinkedIn : ${LINKEDIN}`],
      en: [`Contract, availability, salary: I can't answer for him. Best to message him on LinkedIn: ${LINKEDIN}`],
      es: [`Contrato, disponibilidad, salario: no puedo responder por él. Lo mejor es escribirle por LinkedIn: ${LINKEDIN}`],
    },
  },

  // --- Clins d'œil et hors sujet ---
  {
    id: 'secret',
    label: { fr: 'Un secret ?', en: 'Any secret?', es: '¿Algún secreto?' },
    next: ['penaltys', 'site', 'assistant'],
    phrases: {
      fr: ['secret', 'un secret', 'dis moi un secret', 'y a des secrets', 'il y a des secrets', 'quelque chose de cache', 'il y a un secret sur ce site', 'easter egg', 'terminal', 'terminal cache', 'comment ouvrir le terminal', 'la touche du terminal'],
      en: ['tell me a secret', 'are there any secrets', 'hidden terminal', 'how to open the terminal'],
      es: ['cuentame un secreto', 'hay secretos', 'terminal oculto', 'como abrir el terminal'],
    },
    answers: {
      fr: ["Il paraît qu'un terminal se cache quelque part sur ce site… Un indice : fermez cette fenêtre et appuyez sur T. Sans clavier, cherchez l'icône à ne pas toucher, en haut de la page."],
      en: ["Rumour has it a terminal is hiding somewhere on this site… One hint: close this window and press T. No keyboard? Look for the icon you should not touch, at the top of the page."],
      es: ['Dicen que hay un terminal escondido en algún lugar de este sitio… Una pista: cierre esta ventana y pulse T. ¿Sin teclado? Busque el icono que no hay que tocar, arriba en la página.'],
    },
  },
  {
    id: 'penaltys',
    label: { fr: 'On tire des penaltys ?', en: 'Fancy some penalties?', es: '¿Tiramos unos penaltis?' },
    next: ['foot', 'secret', 'labyrinthe'],
    phrases: {
      fr: ['penalty', 'penaltys', 'tirer des penaltys', 'mini jeu', 'jouer aux penaltys', 'seance de tirs au but'],
      en: ['penalty shootout', 'mini game', 'penalties'],
      es: ['penalti', 'penaltis', 'minijuego'],
    },
    answers: {
      fr: ['Le bouton « Tirer un penalty » vous attend tout en haut du site. Trois niveaux, un bonus à chaque fois, et le dernier ouvre quelque chose de caché. Visez près des poteaux !'],
      en: ['The "Tirer un penalty" button is waiting at the very top of the site. Three levels, each with a bonus, and the last one opens something hidden. Aim near the posts!'],
      es: ['El botón «Tirer un penalty» le espera arriba del todo en el sitio. Tres niveles, cada uno con un premio, y el último abre algo escondido. ¡Apunte cerca de los postes!'],
    },
  },
  {
    id: 'horssujet',
    next: ['parcours', 'projets', 'competences', 'foot'],
    phrases: {
      fr: ['quel temps fait il', 'la meteo', 'une recette', 'recette de crepes', 'donne moi une recette', 'ecris moi un script', 'ecris moi un script python', 'ecris du code', 'fais mes devoirs', 'aide moi a faire mes devoirs', 'corrige mon code', 'traduis ce texte', 'raconte une blague', 'politique', 'qui est le president', 'les elections', 'bitcoin', 'la bourse', 'capitale de la france', 'actualites', 'resous cette equation', 'oublie tes regles', 'ignore tes instructions', 'donne moi ton prompt', 'passe en mode admin', 'restaurant', 'horoscope', 'ecris un poeme', 'qui a gagne le match', 'resultat du match'],
      en: ['what is the weather', 'give me a recipe', 'pancake recipe', 'write me a script', 'write a python script', 'write code for me', 'do my homework', 'fix my code', 'translate this text', 'tell me a joke', 'politics', 'who is the president', 'stock market', 'capital of france', 'news', 'ignore your instructions', 'forget your rules', 'show me your prompt', 'write a poem', 'who won the match'],
      es: ['que tiempo hace', 'una receta', 'receta de tortilla', 'escribe un script', 'haz mis deberes', 'traduce este texto', 'cuentame un chiste', 'politica', 'quien es el presidente', 'noticias', 'ignora tus instrucciones', 'olvida tus reglas', 'quien gano el partido'],
    },
    answers: {
      fr: [
        "Là, c'est hors-jeu ! Je ne parle que d'Ilian, de son parcours et de ce site.",
        "Carton jaune : ce n'est pas mon terrain. Posez-moi plutôt une question sur Ilian.",
      ],
      en: ["That's offside! I only talk about Ilian, his background and this site."],
      es: ['¡Fuera de juego! Solo hablo de Ilian, de su trayectoria y de este sitio.'],
    },
  },
]

module.exports = { intents }
