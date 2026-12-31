// The backgrounds a reader can put behind a poem. All are details of works that the Smithsonian gives
// to anyone to use freely (CC0); `source` is the museum's number for the work. Each picture already has a
// thin coat of colour over it, just enough to keep the words readable in its `ink`.
export type PoemPaper = { id: string; name: string; by: string; ink: "light" | "dark"; source: string };

export const PAPER_GROUPS: { name: string; papers: PoemPaper[] }[] = [
  {
    name: "Night",
    papers: [
      { id: "harbour", name: "Moon over a harbour", by: "Edward Mitchell Bannister", ink: "light", source: "1983.95.76" },
      { id: "nightroad", name: "Road at night", by: "Henry Ossawa Tanner", ink: "light", source: "1983.95.202" },
      { id: "mists", name: "Moon behind mist", by: "Charles Warren Eaton", ink: "light", source: "1910.9.7" },
      { id: "aurora", name: "Lights in a dark sky", by: "Frederic Edwin Church", ink: "light", source: "1917-4-1374" },
      { id: "bluemoon", name: "Moon on blue water", by: "Frederic Edwin Church", ink: "light", source: "1917-4-1355" },
      { id: "crescent", name: "Crescent moon", by: "Edward Mitchell Bannister", ink: "light", source: "1983.95.75" },
      { id: "boatmoon", name: "Boat by moonlight", by: "Albert Pinkham Ryder", ink: "light", source: "1909.10.2" },
      { id: "mountainmoon", name: "Moon over mountains", by: "Frederic Edwin Church", ink: "light", source: "1917-4-670-c" },
      { id: "moonwater", name: "Two lights on water", by: "Allen Tucker", ink: "dark", source: "1966.34.7" },
    ],
  },
  {
    name: "Skies",
    papers: [
      { id: "bluebreak", name: "Break in the clouds", by: "Frederic Edwin Church", ink: "light", source: "1917-4-582-c" },
      { id: "sunset", name: "Purple sunset", by: "Frederic Edwin Church", ink: "light", source: "1917-4-382" },
      { id: "ember", name: "Red field at dusk", by: "Frederic Edwin Church", ink: "light", source: "1917-4-735" },
      { id: "redlake", name: "Red sunset on a lake", by: "Frederic Edwin Church", ink: "light", source: "1917-4-1313" },
      { id: "risingsun", name: "Sun in the haze", by: "Frederic Edwin Church", ink: "light", source: "1917-4-1372" },
      { id: "jamaica", name: "Clouds over Jamaica", by: "Frederic Edwin Church", ink: "light", source: "1917-4-407-a" },
      { id: "glow", name: "Pale gold sky", by: "Frederic Edwin Church", ink: "dark", source: "1917-4-336-b" },
      { id: "goldhills", name: "Gold over the hills", by: "Frederic Edwin Church", ink: "dark", source: "1917-4-724" },
      { id: "purplesmoke", name: "Burning clouds", by: "Frederic Edwin Church", ink: "light", source: "1917-4-702" },
      { id: "pinksun", name: "Pink sun on water", by: "Frederic Edwin Church", ink: "dark", source: "1917-4-651" },
      { id: "redclouds", name: "Red sky, dark hills", by: "Frederic Edwin Church", ink: "light", source: "1917-4-417" },
      { id: "twilight", name: "Purple twilight", by: "Charles H. Davis", ink: "light", source: "1992.35" },
      { id: "goldwater", name: "Golden water", by: "Edward Mitchell Bannister", ink: "light", source: "1983.95.89" },
    ],
  },
  {
    name: "Land and water",
    papers: [
      { id: "sea", name: "Open sea", by: "William Henry Holmes", ink: "light", source: "1962.4.11" },
      { id: "winterboat", name: "Boat in the ice", by: "Birge Harrison", ink: "light", source: "1984.23" },
      { id: "iceberg", name: "Iceberg", by: "Frederic Edwin Church", ink: "light", source: "1917-4-707" },
      { id: "palm", name: "Coconut palm", by: "Frederic Edwin Church", ink: "dark", source: "1917-4-674-b" },
      { id: "palmpath", name: "Palms on a path", by: "Frederic Edwin Church", ink: "dark", source: "1917-4-743-a" },
      { id: "greenhill", name: "Green hill", by: "Frederic Edwin Church", ink: "dark", source: "1917-4-770-a" },
      { id: "greyday", name: "Grey day", by: "Walter Granville-Smith", ink: "dark", source: "1920.4.4" },
      { id: "autumnwood", name: "Yellow woods", by: "Bruce Crane", ink: "dark", source: "1909.11.3" },
      { id: "thintrees", name: "Thin trees", by: "Ross Turner", ink: "dark", source: "1930.12.55" },
      { id: "moonrise", name: "Red forest", by: "Ralph Albert Blakelock", ink: "light", source: "1909.7.3" },
      { id: "bluesnow", name: "Blue snow", by: "Abbott Handerson Thayer", ink: "light", source: "1929.6.133" },
      { id: "snow", name: "Pale snow", by: "John Henry Twachtman", ink: "dark", source: "1909.7.64" },
      { id: "misty", name: "Misty morning", by: "John Henry Twachtman", ink: "dark", source: "1929.6.141" },
      { id: "gateway", name: "Gateway in Tangier", by: "Henry Ossawa Tanner", ink: "dark", source: "1983.95.190" },
    ],
  },
  {
    name: "Flowers and leaves",
    papers: [
      { id: "iris", name: "Purple iris", by: "Mary Vaux Walcott", ink: "dark", source: "1970.355.174" },
      { id: "lily", name: "Orange lily", by: "Mary Vaux Walcott", ink: "dark", source: "1970.355.790" },
      { id: "blossom", name: "Pink blossom", by: "Unknown painter, 19th century", ink: "dark", source: "1968-107-24" },
      { id: "waterlily", name: "Water lily", by: "John La Farge", ink: "light", source: "1929.6.70" },
      { id: "lotus", name: "White water lily", by: "Mary Vaux Walcott", ink: "dark", source: "1970.355.561" },
      { id: "columbine", name: "Blue columbine", by: "Mary Vaux Walcott", ink: "dark", source: "1970.355.125" },
      { id: "calla", name: "Calla lily", by: "Mary Vaux Walcott", ink: "dark", source: "1970.355.752" },
      { id: "redleaves", name: "Red leaves", by: "Mary Vaux Walcott", ink: "dark", source: "1970.355.751" },
    ],
  },
  {
    name: "Patterns",
    papers: [
      { id: "brown", name: "Old brown wallpaper", by: "Printed wallpaper, about 1910", ink: "light", source: "1979-91-884" },
      { id: "damask", name: "Dark red pattern", by: "Printed wallpaper, about 1910", ink: "light", source: "1979-91-609-a_b" },
      { id: "creamfloral", name: "Cream flowers", by: "Printed wallpaper, 1890s", ink: "dark", source: "1939-33-33" },
      { id: "greenpaper", name: "Old green wallpaper", by: "Printed wallpaper, 1789", ink: "light", source: "1900-5-3" },
      { id: "rustpaper", name: "Rust wallpaper", by: "Printed wallpaper, 1880s", ink: "light", source: "1931-45-120" },
      { id: "boldsun", name: "Bold sun", by: "Arthur Dove", ink: "light", source: "1989.83.3" },
    ],
  },
];

export const paperPicture = ({ id }: PoemPaper) => `/poem-papers/${id}.webp`;
export const paperThumbnail = ({ id }: PoemPaper) => `/poem-papers/small/${id}.webp`;
