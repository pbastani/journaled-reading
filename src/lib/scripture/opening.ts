export type VerseSeed = {
  id: string;
  work: string;
  workTitle: string;
  book: number;
  chapter: number;
  verse: number;
  bookTitle: string;
  chapterTitle: string;
  body: string;
};

function verse(chapter: number, n: number, chapterTitle: string, body: string): VerseSeed {
  return {
    id: `1.${chapter}.${n}`,
    work: "vasishtha",
    workTitle: "Yoga Vasishtha",
    book: 1,
    chapter,
    verse: n,
    bookTitle: "Vairagya · Dispassion",
    chapterTitle,
    body,
  };
}

function line(
  work: string,
  workTitle: string,
  bookTitle: string,
  chapter: number,
  n: number,
  chapterTitle: string,
  body: string,
): VerseSeed {
  return {
    id: `${work}.${chapter}.${n}`,
    work,
    workTitle,
    book: 1,
    chapter,
    verse: n,
    bookTitle,
    chapterTitle,
    body,
  };
}

const VASISHTHA: VerseSeed[] = [
  verse(1, 1, "Homage", "I bow to that awareness which is already itself, from which every being appears, in which each one continues, and into which all of them return."),
  verse(1, 2, "Homage", "It is not reached by travel, and it is not missed by those who never leave home. It is the one who sees, present before the eye looks outward."),
  verse(1, 3, "Homage", "Sages have called it Rama when they mean the joy that does not depend on a scene, and they have called it the Self when they refuse every smaller name."),
  verse(1, 4, "Homage", "What is written here is a conversation, not a doctrine to be won. A prince asks, and a teacher answers, mostly by telling stories."),
  verse(1, 5, "Homage", "The prince is Rama, newly home from a pilgrimage and unable to take pleasure in the life waiting for him. The teacher is Vasishtha, of his father’s house."),
  verse(1, 6, "Homage", "Between them the court is quiet. The question is not how to win a kingdom. The question is why a kingdom, once won, still fails to quiet the mind."),
  verse(1, 7, "Homage", "Whoever reads this slowly may set the story down at any verse and ask what it has stirred. The text is long because the mind is inventive, not because freedom is far."),
  verse(1, 8, "Homage", "Let the first movement be dispassion: not contempt for the world, but the willingness to see it without being hired by it."),
  verse(1, 9, "Homage", "A person can honor father, teacher, and duty and still notice that none of these, by themselves, end the ache of being a separate someone."),
  verse(1, 10, "Homage", "So the book begins with a bow, and then with a young man who has done what was asked of him and finds that obedience is not the same as peace."),

  verse(2, 1, "The asking", "There was a sage who kept a question the way other people keep a lamp: not to display it, but because the room was dark without it."),
  verse(2, 2, "The asking", "He asked his teacher for the conversation in which Vasishtha freed Rama from the fatigue of the world. He did not ask for a shorter life, or a louder one."),
  verse(2, 3, "The asking", "The teacher said: this telling has passed from one clear mind to another, and it does not grow smaller by being given away."),
  verse(2, 4, "The asking", "Hear it as you would hear someone describe a country you are already standing in. The news is not elsewhere."),
  verse(2, 5, "The asking", "Rama had been sent to see the holy places. He saw them. He bathed where he was told to bathe, and he listened where he was told to listen."),
  verse(2, 6, "The asking", "On the road back he grew quiet in a way that worried the people who loved him. He was not ill. He was no longer persuaded by the errands of a prince."),
  verse(2, 7, "The asking", "Pleasure looked thin. Praise looked like a draft through an open door. Even virtue, when he pictured it as a possession, looked like another thing that could be lost."),
  verse(2, 8, "The asking", "He did not announce this in the market. He carried it home, the way a person carries weather in his clothes."),
  verse(2, 9, "The asking", "His father, Dasaratha, saw the change and did not scold it. A king can recognize the moment when command would only make a true question hide."),
  verse(2, 10, "The asking", "At that same time the sage Visvamitra came to the court on an errand of his own. The two needs met: a teacher was required, and a teacher had arrived."),

  verse(3, 1, "Rama speaks", "Brought before the assembly, Rama did not perform grief. He described what he had seen, starting with the body that everyone trusts and no one keeps."),
  verse(3, 2, "Rama speaks", "This body is borrowed warmth. It is careful for a while, and then it is a story other people tell. I cannot find a self in it that was there before the story."),
  verse(3, 3, "Rama speaks", "Wealth is a guest that rearranges the house and still leaves. I have watched men guard it as if the guarding were a life."),
  verse(3, 4, "Rama speaks", "Power is the agreement of the frightened. It thins the moment the agreement thins. I do not want a height that requires someone else to be low."),
  verse(3, 5, "Rama speaks", "Youth is praised by those who have already lost it, and spent by those who have not yet noticed it leaving. Neither of them is holding it."),
  verse(3, 6, "Rama speaks", "I looked at duty and found it noble, and I also found that a person can fulfill every duty and remain a stranger to himself."),
  verse(3, 7, "Rama speaks", "Scripture, when I clutched it as an argument, made me quicker in speech and no quieter in mind. I am not mocking it. I am refusing to use it as a hiding place."),
  verse(3, 8, "Rama speaks", "The world is not my enemy. It is a picture that keeps changing its frame. I am tired of mistaking the picture for the one who sees it."),
  verse(3, 9, "Rama speaks", "If there is a happiness that does not arrive by appointment and does not leave when the room does, I ask to be shown the way into it."),
  verse(3, 10, "Rama speaks", "I will not pretend to be content in order to comfort this court. I would rather be a poor student of the truth than a convincing prince of a life I do not believe."),
  verse(3, 11, "Rama speaks", "The elders listened. No one called him ungrateful. The silence after his words was the first teaching, and it belonged to everyone in the hall."),
  verse(3, 12, "Rama speaks", "Vasishtha looked at the prince the way a person looks at a fire that has at last been given air. Then he began to answer, not with a command, but with a story."),
];

const GITA: VerseSeed[] = [
  line("gita", "Bhagavad Gita", "Arjuna’s question", 1, 1, "The field", "On the field of Kuru, armies faced each other, and a prince asked his charioteer to drive him between them so he could see whom he was asked to fight."),
  line("gita", "Bhagavad Gita", "Arjuna’s question", 1, 2, "The field", "He saw teachers, cousins, and friends. The bow slipped in his hand. The war, which had been a duty, became a room full of people he loved."),
  line("gita", "Bhagavad Gita", "Arjuna’s question", 1, 3, "The field", "He said: I cannot see what is won if the winning unmakes the family that would enjoy it."),
  line("gita", "Bhagavad Gita", "Arjuna’s question", 1, 4, "The field", "He sat down in the chariot. He did not ask for a strategy. He asked for a way to see clearly."),
  line("gita", "Bhagavad Gita", "The answer begins", 2, 1, "What does not die", "The charioteer did not shame the grief. He treated it as the start of a question worth answering."),
  line("gita", "Bhagavad Gita", "The answer begins", 2, 2, "What does not die", "Bodies end. The one who knows the body is not ended by the ending of a form."),
  line("gita", "Bhagavad Gita", "The answer begins", 2, 3, "What does not die", "Your duty is not a license to be cruel, and your sorrow is not a license to abandon what is yours to do."),
  line("gita", "Bhagavad Gita", "The answer begins", 2, 4, "What does not die", "Act, and do not hire yourself out to the fruit of the action. The fruit is a guest. The action can be clean."),
];

const DHAMMA: VerseSeed[] = [
  line("dhamma", "Dhammapada", "The twin verses", 1, 1, "Mind first", "Mind comes before words and deeds. If a person speaks or acts with a troubled mind, suffering follows the way a wheel follows the ox that pulls it."),
  line("dhamma", "Dhammapada", "The twin verses", 1, 2, "Mind first", "Mind comes before words and deeds. If a person speaks or acts with a quiet mind, happiness follows the way a shadow follows the body."),
  line("dhamma", "Dhammapada", "The twin verses", 1, 3, "Mind first", "He abused me, he struck me, he defeated me, he robbed me: those who dwell on these thoughts do not still their hatred."),
  line("dhamma", "Dhammapada", "The twin verses", 1, 4, "Mind first", "Hatred does not end by hatred, in any place, at any time. It ends by the refusal to continue it. This is an old law."),
  line("dhamma", "Dhammapada", "Vigilance", 2, 1, "Awake", "Vigilance is the path of the living. Carelessness is a kind of sleep. Those who stay awake do not waste the night."),
  line("dhamma", "Dhammapada", "Vigilance", 2, 2, "Awake", "The wise guard their attention the way a town on a frontier guards its gate, because what enters the mind does not stay a visitor."),
];

const TAO: VerseSeed[] = [
  line("tao", "Tao Te Ching", "The way", 1, 1, "What can be named", "A way that can be fully told is not the lasting way. A name that can be pinned down is not the lasting name."),
  line("tao", "Tao Te Ching", "The way", 1, 2, "What can be named", "Nameless, it is the beginning of heaven and earth. Named, it is the mother of the ten thousand things."),
  line("tao", "Tao Te Ching", "The way", 1, 3, "What can be named", "Free of desire, you see the mystery. Caught in desire, you see only the outcomes. The two come from the same source and are named differently."),
  line("tao", "Tao Te Ching", "The way", 1, 4, "What can be named", "Darkness within darkness: the gate of every subtlety."),
  line("tao", "Tao Te Ching", "Practice", 2, 1, "Not forcing", "When everyone calls something beautiful, the idea of ugly has already been made. When everyone calls something good, the idea of bad is standing beside it."),
  line("tao", "Tao Te Ching", "Practice", 2, 2, "Not forcing", "The sage does the work and does not cling to it. The work is done, and the sage does not remain standing in the doorway to be thanked."),
];

/** Clear English for study. Not a copy of any modern translation. */
export const OPENING: VerseSeed[] = [...VASISHTHA, ...GITA, ...DHAMMA, ...TAO];

