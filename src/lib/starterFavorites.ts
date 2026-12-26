import type { FavoritePoem } from "./favorites";

const fromTheProphet = {
  poet: "Kahlil Gibran",
  poetDied: 1931,
  source: "The Prophet",
  firstPublished: 1923,
  translator: "",
  translatorDied: null,
  showing: "whole" as const,
  link: "",
  permission: "",
  note: "",
};

// The collection as it stands until it is first saved from the Writing Desk. After that the saved list is used.
export const STARTER_FAVORITES: FavoritePoem[] = [
  {
    id: "if",
    title: "If—",
    poet: "Rudyard Kipling",
    poetDied: 1936,
    source: "Rewards and Fairies",
    firstPublished: 1910,
    translator: "",
    translatorDied: null,
    showing: "whole",
    link: "",
    permission: "",
    note: "",
    text: `If you can keep your head when all about you
Are losing theirs and blaming it on you;
If you can trust yourself when all men doubt you,
But make allowance for their doubting too;
If you can wait and not be tired by waiting,
Or being lied about, don’t deal in lies,
Or being hated, don’t give way to hating,
And yet don’t look too good, nor talk too wise;

If you can dream—and not make dreams your master;
If you can think—and not make thoughts your aim,
If you can meet with Triumph and Disaster
And treat those two impostors just the same;
If you can bear to hear the truth you’ve spoken
Twisted by knaves to make a trap for fools,
Or watch the things you gave your life to, broken,
And stoop and build ’em up with worn-out tools;

If you can make one heap of all your winnings
And risk it on one turn of pitch-and-toss,
And lose, and start again at your beginnings
And never breathe a word about your loss;
If you can force your heart and nerve and sinew
To serve your turn long after they are gone,
And so hold on when there is nothing in you
Except the Will which says to them: ‘Hold on!’

If you can talk with crowds and keep your virtue,
Or walk with Kings—nor lose the common touch,
If neither foes nor loving friends can hurt you,
If all men count with you, but none too much;
If you can fill the unforgiving minute
With sixty seconds’ worth of distance run,
Yours is the Earth and everything that’s in it,
And—which is more—you’ll be a Man, my son!`,
  },
  {
    id: "fever-103",
    title: "Fever 103°",
    poet: "Sylvia Plath",
    poetDied: 1963,
    source: "Poetry magazine",
    firstPublished: 1963,
    translator: "",
    translatorDied: null,
    // Still in copyright, so only a few lines
    showing: "excerpt",
    link: "https://www.poetryfoundation.org/poetrymagazine/poems/29479/fever-103",
    permission: "",
    note: "",
    text: `I am too pure for you or anyone.
Your body
Hurts me as the world hurts God. I am a lantern—`,
  },
  {
    ...fromTheProphet,
    id: "on-children",
    title: "On Children",
    text: `And a woman who held a babe against her bosom said, Speak to us of Children.
And he said:
Your children are not your children.
They are the sons and daughters of Life’s longing for itself.
They come through you but not from you,
And though they are with you yet they belong not to you.

You may give them your love but not your thoughts,
For they have their own thoughts.
You may house their bodies but not their souls,
For their souls dwell in the house of tomorrow, which you cannot visit, not even in your dreams.
You may strive to be like them, but seek not to make them like you.
For life goes not backward nor tarries with yesterday.
You are the bows from which your children as living arrows are sent forth.
The archer sees the mark upon the path of the infinite, and He bends you with His might that His arrows may go swift and far.
Let your bending in the Archer’s hand be for gladness;
For even as he loves the arrow that flies, so He loves also the bow that is stable.`,
  },
  {
    ...fromTheProphet,
    id: "on-joy-and-sorrow",
    title: "On Joy and Sorrow",
    text: `Then a woman said, Speak to us of Joy and Sorrow.
And he answered:
Your joy is your sorrow unmasked.
And the selfsame well from which your laughter rises was oftentimes filled with your tears.
And how else can it be?
The deeper that sorrow carves into your being, the more joy you can contain.
Is not the cup that holds your wine the very cup that was burned in the potter’s oven?
And is not the lute that soothes your spirit, the very wood that was hollowed with knives?
When you are joyous, look deep into your heart and you shall find it is only that which has given you sorrow that is giving you joy.
When you are sorrowful look again in your heart, and you shall see that in truth you are weeping for that which has been your delight.

Some of you say, “Joy is greater than sorrow,” and others say, “Nay, sorrow is the greater.”
But I say unto you, they are inseparable.
Together they come, and when one sits alone with you at your board, remember that the other is asleep upon your bed.

Verily you are suspended like scales between your sorrow and your joy.
Only when you are empty are you at standstill and balanced.
When the treasure-keeper lifts you to weigh his gold and his silver, needs must your joy or your sorrow rise or fall.`,
  },
];
