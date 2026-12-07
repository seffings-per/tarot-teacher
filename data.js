// Card content. Upright meanings come from Sharon's tarot guide PDF.
// Fields marked draft:true (hints and reversed meanings) were written for the app
// and are NOT in the guide. Review and edit them freely.

const MAJORS = [
  { n: 0,  r: "0",     name: "The Fool",            kw: "New beginnings, spontaneity",
    hint: "A leap into the unknown with an open heart.",
    rev: "Recklessness or holding back from a leap you need to take. Look before you jump, or stop hesitating." },
  { n: 1,  r: "I",     name: "The Magician",        kw: "Manifestation, creativity",
    hint: "You already hold every tool you need.",
    rev: "Scattered or untapped skill, or tricks and manipulation. Talent is there but not focused." },
  { n: 2,  r: "II",    name: "The High Priestess",  kw: "Intuition, hidden knowledge",
    hint: "Be quiet and listen to what you already know.",
    rev: "Ignoring your intuition, or secrets kept from you. Time to turn inward again." },
  { n: 3,  r: "III",   name: "The Empress",         kw: "Fertility, nurturing, abundance",
    hint: "Something is ready to grow if you care for it.",
    rev: "Neglecting self-care or smothering others. Creative block or dependence." },
  { n: 4,  r: "IV",    name: "The Emperor",         kw: "Authority, structure, order",
    hint: "Build the frame and hold it steady.",
    rev: "Rigid control, or a lack of structure. Power used badly or not at all." },
  { n: 5,  r: "V",     name: "The Hierophant",      kw: "Tradition, spiritual guidance",
    hint: "The tried and true path, or a teacher.",
    rev: "Questioning tradition and rules, or following them blindly. Finding your own way." },
  { n: 6,  r: "VI",    name: "The Lovers",          kw: "Love, relationships, choices",
    hint: "A choice made from the heart and your values.",
    rev: "Disharmony, misaligned values, or avoiding an important choice." },
  { n: 7,  r: "VII",   name: "The Chariot",         kw: "Victory, control, determination",
    hint: "Steer opposing forces in one direction.",
    rev: "Losing direction or control, or pushing too hard. Scattered willpower." },
  { n: 8,  r: "VIII",  name: "Strength",            kw: "Inner courage, resilience",
    hint: "Gentle power tames the wild.",
    rev: "Self-doubt, low energy, or letting fear or anger take over." },
  { n: 9,  r: "IX",    name: "The Hermit",          kw: "Solitude, introspection",
    hint: "Step away and carry your own light.",
    rev: "Isolation that has gone too far, or refusing to look inward." },
  { n: 10, r: "X",     name: "Wheel of Fortune",    kw: "Destiny, change, cycles",
    hint: "What goes around comes around.",
    rev: "Resisting change, a run of bad luck, or feeling out of control of events." },
  { n: 11, r: "XI",    name: "Justice",             kw: "Balance, fairness, truth",
    hint: "Cause and effect; the truth will be weighed.",
    rev: "Imbalance, unfairness, or dodging accountability. (The guide's own example.)" },
  { n: 12, r: "XII",   name: "The Hanged Man",      kw: "Surrender, new perspective",
    hint: "Pause and see it upside down.",
    rev: "Stalling, needless sacrifice, or refusing to let go." },
  { n: 13, r: "XIII",  name: "Death",               kw: "Endings, transformation, rebirth",
    hint: "Something ends so something new can begin.",
    rev: "Resisting an ending, clinging to the past, slow or stuck transformation." },
  { n: 14, r: "XIV",   name: "Temperance",          kw: "Moderation, balance, harmony",
    hint: "Blend, don't force. Find the middle way.",
    rev: "Excess, impatience, or things out of balance." },
  { n: 15, r: "XV",    name: "The Devil",           kw: "Materialism, temptation",
    hint: "The chains are looser than they look.",
    rev: "Breaking free from an unhealthy habit or attachment; facing your shadow." },
  { n: 16, r: "XVI",   name: "The Tower",           kw: "Upheaval, chaos, sudden change",
    hint: "What is built on false ground will fall.",
    rev: "Avoiding a needed upheaval, or a crisis that is easing. Change from within." },
  { n: 17, r: "XVII",  name: "The Star",            kw: "Hope, inspiration, purpose",
    hint: "Calm after the storm; renewal.",
    rev: "Lost hope or faith, discouragement. Reconnect with what inspires you." },
  { n: 18, r: "XVIII", name: "The Moon",            kw: "Unconscious, intuition, fears",
    hint: "Not everything is as it seems by moonlight.",
    rev: "Confusion lifting, fears released, or truths coming to light." },
  { n: 19, r: "XIX",   name: "The Sun",             kw: "Joy, vitality, success",
    hint: "Warmth, clarity and play.",
    rev: "Joy that is dimmed or delayed, or too much optimism. The sun is still there behind clouds." },
  { n: 20, r: "XX",    name: "Judgment",            kw: "Self-reflection, awakening",
    hint: "A call to rise and review your life.",
    rev: "Self-doubt, harsh self-judgment, or ignoring an inner calling." },
  { n: 21, r: "XXI",   name: "The World",           kw: "Completion, fulfillment",
    hint: "A cycle comes full circle.",
    rev: "Loose ends, an unfinished cycle, or seeking closure." },
];

const SUITS = {
  Wands:     { el: "Fire",  sym: "🔥", color: "#c2552b",
    about: "Creativity, passion, action. Ambition, inspiration, enthusiasm.",
    higher: "achievement & success",
    hint: "Fire: energy, drive, and what you're passionate about." },
  Cups:      { el: "Water", sym: "💧", color: "#2f6fa8",
    about: "Emotions, feelings, intuition. Love, relationships, spiritual growth.",
    higher: "fulfillment & harmony",
    hint: "Water: feelings, relationships and intuition." },
  Swords:    { el: "Air",   sym: "🗡️", color: "#6b6f86",
    about: "Intellect, thoughts, communication. Conflict, challenge, difficult decisions.",
    higher: "growth & overcoming",
    hint: "Air: thoughts, words and decisions." },
  Pentacles: { el: "Earth", sym: "🪙", color: "#4e7a3a",
    about: "Material matters, money, practicality. Security, stability, prosperity.",
    higher: "abundance & fulfillment",
    hint: "Earth: money, work, body and the practical world." },
};
const SUIT_ORDER = ["Wands", "Cups", "Swords", "Pentacles"];

const NUMBERS = [
  { n: 1,  name: "Ace",   theme: "New Beginnings",   about: "Raw potential, seeds, inspiration, fresh start" },
  { n: 2,  name: "Two",   theme: "Balance & Choice", about: "Partnership, duality, decision, waiting" },
  { n: 3,  name: "Three", theme: "Growth",           about: "Creativity, expansion, expression, early success" },
  { n: 4,  name: "Four",  theme: "Stability",        about: "Structure, foundation, security, consolidation" },
  { n: 5,  name: "Five",  theme: "Conflict",         about: "Instability, challenge, change, disruption" },
  { n: 6,  name: "Six",   theme: "Harmony",          about: "Recovery, adjustment, cooperation, generosity" },
  { n: 7,  name: "Seven", theme: "Reflection",       about: "Assessment, inner work, perseverance, strategy" },
  { n: 8,  name: "Eight", theme: "Movement",         about: "Power, mastery, action, momentum" },
  { n: 9,  name: "Nine",  theme: "Near-Completion",  about: "Fulfillment, attainment, intensity, almost there" },
  { n: 10, name: "Ten",   theme: "Completion",       about: "Finality, transition, cycles ending, transformation" },
];

// [upright meaning from the guide's table, DRAFT reversed meaning]
const PIPS = {
  Wands: [
    ["Passion spark", "A spark that won't catch: delays, stagnation, lost motivation. (The guide's own example.)"],
    ["Weighing paths", "Fear of the unknown, or a plan that stays on paper."],
    ["First steps achieved", "Setbacks after a start, or plans that outgrow you."],
    ["Rest after effort", "Unsettled home or celebration postponed; tension where there should be rest."],
    ["Competition or loss", "Avoiding conflict, or the fight finally ending."],
    ["Homecoming", "Recognition withheld, ego, or a fall from favour."],
    ["Holding ground", "Feeling overwhelmed and ready to give up the fight."],
    ["Racing ahead", "Delays, frustration, or rushing and losing focus."],
    ["Great resilience", "Exhausted, defensive, close to burnout."],
    ["Overwhelmed", "Learning to put burdens down and delegate."],
  ],
  Cups: [
    ["Emotional offer", "Blocked or bottled-up feelings, an offer of love not yet received."],
    ["Weighing feelings", "Imbalance or a rift in a relationship."],
    ["Celebration & joy", "Overindulgence, gossip, or feeling left out."],
    ["Boredom, withdrawal", "Coming out of apathy and seeing the offer in front of you. (Guide: can signal disconnection.)"],
    ["Loss & grief", "Acceptance, forgiveness, and moving on."],
    ["Nostalgia, reunion", "Stuck in the past, or ready to leave it behind."],
    ["Fantasy, dreaming", "Clarity, cutting through illusion to make a real choice."],
    ["Leaving for more", "Fear of leaving, or drifting without direction."],
    ["Deep content", "Smugness or dissatisfaction even when wishes come true."],
    ["Joy overflows", "Disconnection or strain in home and family."],
  ],
  Swords: [
    ["New idea or truth", "Confusion, muddled thinking, or truth used harshly."],
    ["Stalemate", "Information overload; the stalemate breaks."],
    ["Heartbreak", "Healing, releasing pain, forgiveness."],
    ["Rest after conflict", "Restlessness, burnout, refusing to rest."],
    ["Defeat, dishonesty", "Making amends, or lingering resentment."],
    ["Moving on", "Unable to move on, unfinished business."],
    ["Deception & strategy", "Coming clean, or a plan that's exposed."],
    ["Feeling trapped", "Freedom, seeing the way out was there all along."],
    ["Anxiety, resilience", "Worry easing, or despair that needs support."],
    ["Painful ending", "Recovery, the worst is over."],
  ],
  Pentacles: [
    ["Material opportunity", "A missed or delayed opportunity, poor planning."],
    ["Budgeting, juggling", "Overcommitted, dropping balls."],
    ["Teamwork, skill", "Poor teamwork, lack of effort or recognition."],
    ["Saving, hoarding", "Letting go of control, or overspending."],
    ["Hardship, isolation", "Recovery from hardship, or hardship that lingers. (Guide: reversal hints at hardship.)"],
    ["Generosity, charity", "Strings attached, debt, or one-sided giving."],
    ["Hard work, patience", "Impatience, effort without reward."],
    ["Steady craft", "Perfectionism, or skill without passion."],
    ["Abundance, reward", "Over-working, or self-worth tied to things."],
    ["Wealth & legacy", "Family money troubles, short-term thinking."],
  ],
};

const COURT_RANKS = [
  { name: "Page",   who: "Child / Student", about: "Messages, curiosity, new beginnings, playfulness, learning mindset" },
  { name: "Knight", who: "Young Adult",     about: "Action, intensity, movement; can be reckless or laser-focused" },
  { name: "Queen",  who: "Mature Adult",    about: "Mastery from within, nurturing, emotional intelligence, inner focus" },
  { name: "King",   who: "Mature Adult",    about: "External authority, leadership, control, outward mastery" },
];

// [personality from the guide, DRAFT reversed]
const COURTS = {
  Wands: [
    ["Enthusiastic & adventurous. Wild creative spark.", "Restless, all ideas and no follow-through."],
    ["Daring & impulsive. Fast, bold, sometimes reckless.", "Hot-headed, scattered, burning out fast."],
    ["Magnetic & confident. Inspires with creative warmth.", "Jealous, demanding, or confidence knocked."],
    ["Visionary & charismatic. Entrepreneurial authority.", "Domineering, impulsive, all talk."],
  ],
  Cups: [
    ["Dreamy & sensitive. Open to emotions, imaginative.", "Moody, immature, or creatively blocked."],
    ["Romantic & idealistic. Pursues love, sometimes lost.", "Unrealistic, jealous, or moody."],
    ["Empathetic & intuitive. Holds space with deep wisdom.", "Overwhelmed by feelings, codependent."],
    ["Compassionate & calm. Leads with emotional balance.", "Emotional manipulation, or feelings shut away."],
  ],
  Swords: [
    ["Curious & sharp. Eager to learn, quick-witted.", "Gossip, all talk, scattered thinking."],
    ["Fierce & fast. Cuts through problems, can be blunt.", "Aggressive, rash, words that wound."],
    ["Perceptive & direct. Clear-eyed, speaks truth plainly.", "Cold, bitter, or overly critical."],
    ["Analytical & just. Masters intellect with cool authority.", "Cold, controlling, abusing power of the mind."],
  ],
  Pentacles: [
    ["Diligent & grounded. Studies hard, builds skills.", "Lazy, distracted, or lacking progress."],
    ["Methodical & reliable. Moves steadily toward goals.", "Stuck in a rut, stubborn, or bored."],
    ["Nurturing & resourceful. Creates abundance and warmth.", "Work-home imbalance, self-neglect."],
    ["Prosperous & dependable. Built empire through patience.", "Greedy, materialistic, or stubborn."],
  ],
};

const REVERSAL_WAYS = [
  { name: "Opposite meaning", about: "Card energy is flipped. Reversed Justice signals imbalance." },
  { name: "Blocked energy",   about: "The quality is stuck. Reversed Ace of Wands suggests stagnation." },
  { name: "Inner conflict",   about: "Internal struggle. Reversed Four of Cups signals disconnection." },
  { name: "Delay or setback", about: "Progress slowed. Reversed Five of Pentacles hints at hardship." },
];

const READER_TIPS = [
  "You are a guide, not a fortune-teller. Remove ego and bias: the cards speak to the querent, not you.",
  "Reversals need not be negative. They can signal introspection or a shift in perspective.",
  "You may always flip a card upright and continue.",
  "Many court cards in a spread? Personal interactions matter more here than external events.",
  "Higher numbers in a suit lean toward that suit's outcome: Wands toward success, Cups toward harmony, Swords toward overcoming, Pentacles toward abundance.",
  "Lots of Major Arcana in a reading? Big life themes are at play.",
  "Look at which suit shows up most: it tells you the area of life the reading is about.",
];

// Build the full 78-card deck with hint, full reading and reversed reading for each card.
function buildDeck() {
  const deck = [];
  for (const m of MAJORS) {
    deck.push({
      id: "M" + m.n, kind: "major", name: m.name, label: m.r, color: "#1b8a86", sym: "✦",
      keywords: m.kw,
      hint: m.hint, hintDraft: true,
      full: `${m.name} (${m.r}) is a Major Arcana card, so it points to a big life theme. ` +
            `Its meaning: ${m.kw.toLowerCase()}.`,
      rev: m.rev, revDraft: true,
    });
  }
  for (const s of SUIT_ORDER) {
    const S = SUITS[s];
    NUMBERS.forEach((num, i) => {
      const [up, rev] = PIPS[s][i];
      const name = `${num.name} of ${s}`;
      deck.push({
        id: s[0] + num.n, kind: "pip", suit: s, num: num.n, name,
        label: num.n === 1 ? "A" : String(num.n), color: S.color, sym: S.sym,
        keywords: up,
        hint: `${S.hint} ${num.name}: ${num.theme.toLowerCase()}.`, hintDraft: false,
        full: `${name}: ${up}. ` +
              `${s} (${S.el}) is about ${S.about.split(".")[0].toLowerCase()}, ` +
              `and ${/^[AE]/.test(num.name) ? "an" : "a"} ${num.name} brings ${num.theme.toLowerCase()} ` +
              `(${num.about.toLowerCase()}).`,
        rev, revDraft: true,
      });
    });
    COURT_RANKS.forEach((rank, i) => {
      const [up, rev] = COURTS[s][i];
      const name = `${rank.name} of ${s}`;
      deck.push({
        id: s[0] + rank.name.slice(0, 2), kind: "court", suit: s, rank: rank.name, name,
        label: rank.name[0], color: S.color, sym: S.sym,
        keywords: up,
        hint: `A ${rank.who.toLowerCase()} with ${S.el.toLowerCase()} energy. ${rank.name}s: ${rank.about.split(",")[0].toLowerCase()}.`,
        hintDraft: false,
        full: `${name}: ${up} ` +
              `As a ${rank.name}, this can be a person in your life or a side of yourself: ${rank.about.toLowerCase()}.`,
        rev, revDraft: true,
      });
    });
  }
  // Card art: Pamela Colman Smith, Rider-Waite-Smith deck (1909), public domain.
  for (const c of deck) c.img = `cards/${c.id}.jpg`;
  return deck;
}

const DECK = buildDeck();
