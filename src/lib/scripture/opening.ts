export type VerseSeed = {
  id: string;
  book: number;
  chapter: number;
  verse: number;
  bookTitle: string;
  chapterTitle: string;
  body: string;
};

const bookTitle = "Vairagya · Dispassion";

function verse(
  chapter: number,
  n: number,
  chapterTitle: string,
  body: string,
): VerseSeed {
  return {
    id: `1.${chapter}.${n}`,
    book: 1,
    chapter,
    verse: n,
    bookTitle,
    chapterTitle,
    body,
  };
}

/** Clear English of the traditional opening. Not the machine text on yogavasishtha.com. */
export const OPENING: VerseSeed[] = [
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
