export interface OpeningQuote {
  text: string;
  author: string;
}

// Quotes for the opening screen on the home page. One is picked at random per visit.
// The screen only stays up for 3.5 seconds, so keep each one to about 25 words.
// Every quote should carry a note of where the words come from.
export const OPENING_QUOTES: OpeningQuote[] = [
  // Conversations on the Craft of Poetry (1959)
  { text: "I could define poetry this way: it is that which is lost out of both prose and verse in translation.", author: "Robert Frost" },
  { text: "A complete poem is one where an emotion has found its thought and the thought has found the words.", author: "Robert Frost" },
  // From a letter; most printings shorten it with an ellipsis after "A poem"
  { text: "A poem begins as a lump in the throat, a sense of wrong, a homesickness, a lovesickness.", author: "Robert Frost" },
  // As printed in Martha Dickinson Bianchi, Life and Letters of Emily Dickinson (1924)
  { text: "If I read a book and it makes my whole body so cold no fire can ever warm me, I know that is poetry.", author: "Emily Dickinson" },
  { text: "Poetry might be defined as the clear expression of mixed feelings.", author: "W.H. Auden" },
  // Both from "Tentative (First Model) Definitions of Poetry"
  { text: "Poetry is an echo asking a shadow dancer to be a partner.", author: "Carl Sandburg" },
  { text: "Poetry is the journal of a sea animal living on land, wanting to fly the air.", author: "Carl Sandburg" },
  // Reply to "The Cost of Letters", Horizon, September 1946
  { text: "To be a poet is a condition rather than a profession.", author: "Robert Graves" },
  // Original interview not traced
  { text: "Poetry is language at its most distilled and most powerful.", author: "Rita Dove" },
  // Dante (1929)
  { text: "Genuine poetry can communicate before it is understood.", author: "T.S. Eliot" },
  // Preface to Lyrical Ballads
  { text: "All good poetry is the spontaneous overflow of powerful feelings.", author: "William Wordsworth" },

  // "What Song Shall We Sing", from Rediscovery (1964)
  { text: "What song shall we sing?", author: "Kofi Awoonor" },
  // "Of Home and Sea I Already Sang", in The Promise of Hope
  { text: "Let the dream not die, master; let the dove coo at dawn again.", author: "Kofi Awoonor" },
  // "The Back without Which There Is No Front", Africa Today 50(2), 2003
  { text: "Our dialogue with the future must begin with ‘The back without which there is no front.’", author: "Kofi Anyidoho" },
  // Interview, Adult Education and Development 84 (2017)
  { text: "Nobody could tell me writing was a man’s job.", author: "Ama Ata Aidoo" },
  // Se wo were fi na wosankofa a yenkyi
  { text: "It is not wrong to go back for that which you have forgotten.", author: "Akan proverb" },
  // Homegoing (2016), spoken by Yaw
  { text: "When you study history, you must always ask yourself, whose story am I missing?", author: "Yaa Gyasi" },
  // Interview with Bill Moyers, 1988
  { text: "It is the storyteller, in fact, that makes us what we are, that creates history.", author: "Chinua Achebe" },
  // The Paris Review, The Art of Fiction No. 139
  { text: "Until the lions have their own historians, the history of the hunt will always glorify the hunter.", author: "Proverb, told by Chinua Achebe" },
  // The Man Died (1972), p. 13
  { text: "The man dies in all who keep silent in the face of tyranny.", author: "Wole Soyinka" },
  // Decolonising the Mind (1986), p. 15
  { text: "Language as culture is the collective memory bank of a people’s experience in history.", author: "Ngũgĩ wa Thiong’o" },
  // "The Danger of a Single Story", TED, 2009
  { text: "Stories can break the dignity of a people, but stories can also repair that broken dignity.", author: "Chimamanda Ngozi Adichie" },
  // So Long a Letter (1979)
  { text: "Books knit generations together in the same continuing effort that leads to progress.", author: "Mariama Bâ" },

  // "Poetry Is Not a Luxury"
  { text: "Poetry is the way we help give name to the nameless so it can be thought.", author: "Audre Lorde" },
  // Cincinnati Enquirer, 27 September 1981
  { text: "If you find a book you really want to read but it hasn’t been written yet, then you must write it.", author: "Toni Morrison" },
  // Letter to John Taylor, 27 February 1818
  { text: "If poetry comes not as naturally as the leaves to a tree, it had better not come at all.", author: "John Keats" },
  // A Defence of Poetry
  { text: "Poetry lifts the veil from the hidden beauty of the world.", author: "Percy Bysshe Shelley" },
];
