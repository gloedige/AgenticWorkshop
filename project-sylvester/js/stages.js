window.STAGES = [
  {
    stage: 1,
    type: "mc",
    question: "Welches Land begrüßt das neue Jahr traditionell als erstes?",
    options: ["Australien", "Neuseeland", "Kiribati (Line Islands)", "Fidschi"],
    correctIndex: 2,
    reward: "✨ Funke gezündet — Lunte 1 brennt!",
    fuseLabel: "Lunte 1"
  },
  {
    stage: 2,
    type: "mc",
    question: "Was wünscht man sich in Deutschland traditionell zu Silvester?",
    options: ["Einen guten Rutsch", "Frohe Ostern", "Schöne Ferien", "Guten Appetit"],
    correctIndex: 0,
    reward: "🎇 Die zweite Lunte zischt los!",
    fuseLabel: "Lunte 2"
  },
  {
    stage: 3,
    type: "text",
    question:
      "Wie heißt der deutsche Brauch, bei dem man flüssiges Metall in Wasser gießt und daraus die Zukunft deutet?",
    answer: "Bleigießen",
    acceptedAnswers: ["Bleigiessen", "Bleiguss"],
    reward: "💥 Bleigießen gelöst — die Lunte sprüht!",
    fuseLabel: "Lunte 3"
  },
  {
    stage: 4,
    type: "mc",
    question:
      "Was isst man in Spanien zu Silvester traditionell zu jedem Glockenschlag um Mitternacht?",
    options: ["Weintrauben", "Oliven", "Nüsse", "Churros"],
    correctIndex: 0,
    reward: "🍇 Zwölf Trauben, zwölf Funken!",
    fuseLabel: "Lunte 4"
  },
  {
    stage: 5,
    type: "memory",
    question: "Finde alle acht Sylvester-Paare.",
    pairs: 8,
    symbols: ["🚀", "🐷", "🍀", "🥂", "🕛", "🎆", "⭐", "🪙"],
    reward: "🐷 Glücksschwein-Paar gefunden — Lunte 5 brennt!",
    fuseLabel: "Lunte 5"
  },
  {
    stage: 6,
    type: "mc",
    question: "In welchem Land wurde das Feuerwerk erfunden?",
    options: ["China", "Italien", "Deutschland", "Brasilien"],
    correctIndex: 0,
    reward: "🎆 Chinesisches Pulver, deutscher Funke!",
    fuseLabel: "Lunte 6"
  },
  {
    stage: 7,
    type: "text",
    question:
      "Wie heißt der Brauch, bei dem man sich zu Silvester gute Vorsätze für das neue Jahr vornimmt?",
    answer: "Neujahrsvorsatz",
    acceptedAnswers: [
      "Neujahrsvorsätze",
      "Vorsatz",
      "Vorsätze",
      "gute Vorsätze",
      "gute Vorsaetze"
    ],
    reward: "📝 Vorsatz gefasst — Lunte brennt!",
    fuseLabel: "Lunte 7"
  },
  {
    stage: 8,
    type: "speedclick",
    question:
      "Klicke die sechs Raketen in der richtigen Reihenfolge an — von 1 bis 6.",
    targetCount: 6,
    timeLimitMs: 15000,
    reward: "🚀 Raketen gezündet — Lunte 8 brennt!",
    fuseLabel: "Lunte 8"
  },
  {
    stage: 9,
    type: "mc",
    question: "Wie heißen die traditionellen japanischen Neujahrsgerichte?",
    options: ["Osechi", "Sushi", "Ramen", "Tempura"],
    correctIndex: 0,
    reward: "🍱 Osechi gelöst — Feuer frei!",
    fuseLabel: "Lunte 9"
  },
  {
    stage: 10,
    type: "text",
    question:
      "Wie heißt der letzte Tag des Jahres, benannt nach Papst Silvester I.?",
    answer: "Silvester",
    acceptedAnswers: ["Sylvester", "Silvesterabend"],
    reward: "🕛 Silvester-Funke springt weiter!",
    fuseLabel: "Lunte 10"
  },
  {
    stage: 11,
    type: "speedclick",
    question:
      "Sechs Funken wirbeln durcheinander. Triff sie in der Reihenfolge 1 bis 6.",
    targetCount: 6,
    timeLimitMs: 15000,
    reward: "✨ Funkenreigen gelöst — Lunte 11 brennt!",
    fuseLabel: "Lunte 11"
  },
  {
    stage: 12,
    type: "mc",
    question:
      "In welcher Stadt findet das bekannteste Silvester-Feuerwerk Deutschlands statt?",
    options: ["Berlin", "München", "Hamburg", "Köln"],
    correctIndex: 0,
    reward: "🎆 Die letzte Lunte ist gezündet!",
    fuseLabel: "Lunte 12"
  }
];
