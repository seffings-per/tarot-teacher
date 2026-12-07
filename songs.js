// Built-in song pairings, found online (mostly from fan sites and The Eras Tarot deck).
// Added to each card's notes once; after that they are ordinary notes you can edit or delete.
const SONG_NOTES_VERSION = 1;
const SONG_NOTES = [
 {
  "card": "M0",
  "id": "song1",
  "text": "Fifteen — Taylor Swift\nA leap of faith: trusting someone at fifteen without knowing the fall ahead.\nSource: ProfessorMeredith (Substack)"
 },
 {
  "card": "M1",
  "id": "song2",
  "text": "Mastermind — Taylor Swift\nDeliberate planning and making things happen by will.\nSource: ProfessorMeredith; Tara Simone"
 },
 {
  "card": "M1",
  "id": "song3",
  "text": "The Prophecy — Taylor Swift\nThe pairing chosen by The Eras Tarot deck.\nSource: The Eras Tarot"
 },
 {
  "card": "M1",
  "id": "song4",
  "text": "You Can Do Magic — America\nManifesting what you want through belief.\nSource: Musicto playlist"
 },
 {
  "card": "M2",
  "id": "song5",
  "text": "The Sound of Silence — Disturbed\nFor the High Priestess reversed: silence and blocked inner knowing.\nSource: Musicto playlist"
 },
 {
  "card": "M3",
  "id": "song6",
  "text": "Mother — Pink Floyd\nNurturing, and its smothering shadow side.\nSource: Musicto playlist"
 },
 {
  "card": "M4",
  "id": "song7",
  "text": "Vigilante Shit — Taylor Swift\nSomeone overstepping, and taking your power back.\nSource: Tara Simone"
 },
 {
  "card": "M5",
  "id": "song8",
  "text": "Clara Bow — Taylor Swift\nInherited traditions and the women who came before, questioned rather than obeyed.\nSource: The Eras Tarot (sneak peek)"
 },
 {
  "card": "M6",
  "id": "song9",
  "text": "Love Story — Taylor Swift\nThe obvious one: choosing love.\nSource: The Eras Tarot"
 },
 {
  "card": "M6",
  "id": "song10",
  "text": "Lavender Haze — Taylor Swift\nA balanced, emotionally fulfilling relationship.\nSource: Tara Simone"
 },
 {
  "card": "M9",
  "id": "song11",
  "text": "You're On Your Own, Kid — Taylor Swift\nLearning life's lessons alone; self-reflection.\nSource: Tara Simone"
 },
 {
  "card": "M11",
  "id": "song12",
  "text": "Karma — Taylor Swift\nWhat you put out comes back to you.\nSource: Tara Simone"
 },
 {
  "card": "M13",
  "id": "song13",
  "text": "This Is Me Trying — Taylor Swift\nThe in-between of transformation: the old self ending, the new one not yet formed.\nSource: ProfessorMeredith (Substack)"
 },
 {
  "card": "M13",
  "id": "song14",
  "text": "Look What You Made Me Do — Taylor Swift\n\"The old Taylor\" ending so a new era can begin.\nSource: Tumblr"
 },
 {
  "card": "M14",
  "id": "song15",
  "text": "You Need To Calm Down — Taylor Swift\nBalance and cooling things off.\nSource: The Eras Tarot"
 },
 {
  "card": "M16",
  "id": "song16",
  "text": "Firestarter — The Prodigy\nSudden upheaval that comes from within.\nSource: Musicto playlist"
 },
 {
  "card": "M17",
  "id": "song17",
  "text": "Bejeweled — Taylor Swift\nComing out of a hard time and shining as yourself again.\nSource: Tara Simone"
 },
 {
  "card": "M17",
  "id": "song18",
  "text": "Stay Beautiful — Taylor Swift\nHope, inspiration and positivity.\nSource: Tumblr"
 },
 {
  "card": "M18",
  "id": "song19",
  "text": "The Archer — Taylor Swift\nIntuition mixed with anxiety, fear and self-deception.\nSource: Tumblr"
 },
 {
  "card": "M19",
  "id": "song20",
  "text": "Fearless — Taylor Swift\nJoy, confidence and happiness.\nSource: Tumblr"
 },
 {
  "card": "M20",
  "id": "song21",
  "text": "You Get What You Give — New Radicals\nAwakening and leaving the past behind.\nSource: Musicto playlist"
 },
 {
  "card": "W8",
  "id": "song22",
  "text": "Snow on the Beach — Taylor Swift\nSudden, fated, mutual feelings arriving fast.\nSource: Tara Simone"
 },
 {
  "card": "W9",
  "id": "song23",
  "text": "Who's Afraid of Little Old Me? — Taylor Swift\nBattle-weary but still standing under scrutiny.\nSource: The Eras Tarot (sneak peek)"
 },
 {
  "card": "W10",
  "id": "song24",
  "text": "Carry That Weight — The Beatles\nTaking on too much.\nSource: Musicto playlist"
 },
 {
  "card": "C2",
  "id": "song25",
  "text": "Sweet Nothing — Taylor Swift\nA safe, balanced, mutual relationship.\nSource: Tara Simone"
 },
 {
  "card": "C5",
  "id": "song26",
  "text": "Brick — Ben Folds Five\nGrief and letting go.\nSource: Musicto playlist"
 },
 {
  "card": "C6",
  "id": "song27",
  "text": "Question...? — Taylor Swift\nDwelling on the past instead of moving on.\nSource: Tara Simone"
 },
 {
  "card": "C10",
  "id": "song28",
  "text": "Celebration — Kool & The Gang\nContentment and happiness.\nSource: Musicto playlist"
 },
 {
  "card": "S2",
  "id": "song29",
  "text": "The Fate of Ophelia — Taylor Swift\nThe Eras Tarot bonus card, tied to The Life of a Showgirl.\nSource: The Eras Tarot"
 },
 {
  "card": "S3",
  "id": "song30",
  "text": "Maroon — Taylor Swift\nHeartbreak over a lost love.\nSource: Tara Simone"
 },
 {
  "card": "S8",
  "id": "song31",
  "text": "Anti-Hero — Taylor Swift\nSelf-blame and beliefs that feel like a trap.\nSource: Tara Simone"
 },
 {
  "card": "S9",
  "id": "song32",
  "text": "Labyrinth — Taylor Swift\nAnxiety and old hurts looping at night.\nSource: Tara Simone"
 },
 {
  "card": "PKn",
  "id": "song33",
  "text": "Midnight Rain — Taylor Swift\nChoosing a steady personal goal over a relationship.\nSource: Tara Simone"
 },
 {
  "card": "P6",
  "id": "song34",
  "text": "Thank You (Falettinme Be Mice Elf Agin) — Sly & The Family Stone\nAccepting help without shame.\nSource: Musicto playlist"
 },
 {
  "card": "P8",
  "id": "song35",
  "text": "I Can Do It With a Broken Heart — Taylor Swift\nMastery through discipline; showing up while hurting.\nSource: The Eras Tarot (sneak peek)"
 },
 {
  "card": "M10",
  "id": "song36",
  "text": "Big Wheel — Tori Amos\nThe wheel turns, and she's riding it on her own terms.\nSuggestion, not from a published list"
 },
 {
  "card": "M5",
  "id": "song37",
  "text": "God — Tori Amos\nArguing with religious authority, the way the Hierophant invites you to question tradition.\nSuggestion, not from a published list"
 },
 {
  "card": "M12",
  "id": "song38",
  "text": "Crucify — Tori Amos\nSelf-sacrifice and martyrdom you choose.\nSuggestion, not from a published list"
 },
 {
  "card": "M2",
  "id": "song39",
  "text": "Silent All These Years — Tori Amos\nHolding a voice inside until it's ready to be heard.\nSuggestion, not from a published list"
 },
 {
  "card": "M8",
  "id": "song40",
  "text": "Me and a Gun — Tori Amos\nQuiet courage and surviving through inner strength.\nSuggestion, not from a published list"
 },
 {
  "card": "S5",
  "id": "song41",
  "text": "Cornflake Girl — Tori Amos\nBetrayal between women and a hollow \"win\".\nSuggestion, not from a published list"
 },
 {
  "card": "M4",
  "id": "song42",
  "text": "Winter — Tori Amos\nA father figure, and growing up away from his protection. (Also fits the Six of Cups.)\nSuggestion, not from a published list"
 },
 {
  "card": "C6",
  "id": "song43",
  "text": "Winter — Tori Amos\nChildhood memories and growing up. (Also fits The Emperor.)\nSuggestion, not from a published list"
 },
 {
  "card": "C2",
  "id": "song44",
  "text": "A Sorta Fairytale — Tori Amos\nFor the Two of Cups reversed: a road-trip romance that doesn't quite last.\nSuggestion, not from a published list"
 },
 {
  "card": "M3",
  "id": "song45",
  "text": "Mother — Tori Amos\nMotherhood and letting a child go.\nSuggestion, not from a published list"
 }
];
