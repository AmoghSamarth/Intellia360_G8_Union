/**
 * Educational content for Wonder, Story (8 slides), and Reflect phases.
 * All spoken strings maintain 1:1 parity with audioMap.js.
 */

export const WONDER_QUESTIONS = [
  {
    id: 'wonder_1',
    badge: 'School Fest Volunteers',
    statHighlight: '18 + 14 = 25?',
    question:
      '18 students signed up for the Coding Booth and 14 signed up for the Robotics Booth—yet only 25 T-shirts were needed for everyone! How can 18 plus 14 equal 25 unique students?',
    hint: 'Wait... could some names be hiding on both lists?',
    quickOptions: [
      'Some students signed up for both booths',
      '7 T-shirts went missing from the box',
      '18 + 14 always equals 25 in math',
    ],
    correctIdx: 0,
    reflectionNote: 'Aha! If 7 students are on BOTH lists, counting them once gives 18 + 14 - 7 = 25 unique students!',
  },
  {
    id: 'wonder_2',
    badge: 'Playlist Merger',
    statHighlight: '12 + 10 → 16 Songs',
    question:
      "Maya's study playlist has 12 songs and Liam's has 10 songs. When they merge both playlists and remove repeats, there are only 16 songs! What happened to the other 6?",
    hint: 'When two lists combine, should the same song play twice?',
    quickOptions: [
      '6 songs appeared on both playlists',
      '6 songs were deleted by mistake',
      'Playlists shrink automatically',
    ],
    correctIdx: 0,
    reflectionNote: 'Right! Those 6 tracks were already in both playlists, so merging removes duplicates.',
  },
  {
    id: 'wonder_3',
    badge: 'Allergy-Safe Menu',
    statHighlight: 'Peanuts + Dairy',
    question:
      'Chef Kai checks two warning lists for the school cafe: foods with Peanuts and foods with Dairy. If a student must avoid both, which single combined list keeps them safe?',
    hint: 'Think: does a food need to be on BOTH lists to be risky, or on AT LEAST ONE?',
    quickOptions: [
      'Every food on the Peanut list, Dairy list, or both',
      'Only foods that contain both peanuts and dairy together',
      'Foods that appear on neither list',
    ],
    correctIdx: 0,
    reflectionNote: 'Exactly! Combining all items from either list (or both) keeps the student completely safe.',
  },
  {
    id: 'wonder_4',
    badge: 'Bus Route Coverage',
    statHighlight: '6 + 5 = 11 Stops',
    question:
      'Bus A stops at 6 neighborhoods and Bus B stops at 5 completely different neighborhoods. Why does combining their routes give 11 stops here, whereas combining two playlists gave fewer?',
    hint: 'What changes when two groups share zero items in common?',
    quickOptions: [
      'There are zero shared stops to remove',
      'Bus stops cannot be combined',
      'Bus B has fewer stops than Bus A',
    ],
    correctIdx: 0,
    reflectionNote: 'Spot on! When two sets have zero overlap, every item in both sets is already unique.',
  },
  {
    id: 'wonder_5',
    badge: 'Duplicate Squad List',
    statHighlight: '9 + 9 = 9 Players',
    question:
      'Coach Reed accidentally copied the exact same 9-player basketball roster twice into a tournament spreadsheet. How many actual players are on the court?',
    hint: 'Does writing the same group twice actually create any new members?',
    quickOptions: [
      'Still 9 unique players',
      '18 players on the court',
      '0 players because of the duplicate',
    ],
    correctIdx: 0,
    reflectionNote: 'Yes! Merging a set with itself adds no new elements—it stays the exact same set.',
  },
];

export const STORY_SLIDES = [
  {
    id: 1,
    title: 'The Festival Roster Chaos',
    audioKey: 'story_1',
    image: '/assets/images/slide1.png',
    body: 'Maya and Liam are organizing the Grade 8 Tech Fest. Volunteers signed up on sticky notes for Art, Gaming, and Coding, and names are scattered everywhere! To stay organized, Maya groups related items into clear, well-defined collections called sets.',
    quote: 'A set is a well-defined collection of distinct objects.',
    bubble: "No vague guesses—every item either belongs in the set or it doesn't!",
  },
  {
    id: 2,
    title: 'Elements, Braces & Membership',
    audioKey: 'story_2',
    image: '/assets/images/slide2.png',
    body: 'Each item inside a set is called an element, written inside curly braces like A = {Zoe, Noah, Priya}. We write Noah ∈ A to show Noah is an element of A, and Kai ∉ A when Kai is not on that list. Every element is listed only once!',
    quote: "∈ means 'is an element of'  |  ∉ means 'is not an element of'",
    bubble: 'Curly braces { } hold the team together—and duplicates are never allowed!',
  },
  {
    id: 3,
    title: 'Empty Lists & Overlapping Teams',
    audioKey: 'story_3',
    image: '/assets/images/slide3.png',
    body: 'Before opening day, the Drone Race booth has zero sign-ups—an empty set written as Ø or { }. Meanwhile, Maya notices that Leo and Ava signed up for BOTH Coding and Gaming. Two different sets can easily share some of the same members!',
    quote: 'Empty Set: Ø = { }  |  Real sets often share overlapping elements',
    bubble: 'Even an empty clipboard is a valid set—it just has zero elements!',
  },
  {
    id: 4,
    title: 'Introducing the Union (A ∪ B)',
    audioKey: 'story_4',
    image: '/assets/images/slide4.png',
    body: 'To print one master pass list for the Coding Team A and Gaming Team B, Maya combines both sets into a single Union, written A ∪ B. Every student in A, or in B, or in both goes into A ∪ B—and shared names like Leo and Ava appear just once!',
    quote: 'A ∪ B = all distinct elements in A, in B, or in both',
    bubble: 'Think of the cup symbol ∪ as scooping both sets together into one!',
  },
  {
    id: 5,
    title: 'Seeing Unions with Venn Diagrams',
    audioKey: 'story_5',
    image: '/assets/images/slide5.png',
    body: 'Lists get long fast, so SetBot draws two overlapping circles called a Venn diagram. Circle A holds Coding, Circle B holds Gaming, and the middle overlap holds students in both. Shading ALL of both circles shows the complete union A ∪ B!',
    quote: 'In a Venn diagram, A ∪ B covers every region inside Circle A or Circle B.',
    bubble: 'Left crescent + center overlap + right crescent = the full union!',
  },
  {
    id: 6,
    title: 'Special Cases: Disjoint Sets & Subsets',
    audioKey: 'story_6',
    image: '/assets/images/slide6.png',
    body: 'What if two booths share nobody? Those are disjoint sets—separate circles whose union simply joins every item from both. And what if every member of Set C is already inside Set D? Then C is a subset of D, and their union C ∪ D equals D itself!',
    quote: 'Disjoint: no overlap  |  Subset (C ⊆ D): C ∪ D = D',
    bubble: 'Merging a smaller team into a bigger team that already has them adds nothing new!',
  },
  {
    id: 7,
    title: 'Three Handy Union Rules',
    audioKey: 'story_7',
    image: '/assets/images/slide7.png',
    body: 'Before launching the festival, Liam discovers three reliable shortcuts for any sets A and B. Swapping order gives the same union: A ∪ B = B ∪ A. Merging a set with itself gives A ∪ A = A, and merging with the empty set gives A ∪ Ø = A!',
    quote: 'A ∪ B = B ∪ A   |   A ∪ A = A   |   A ∪ Ø = A',
    bubble: "Order doesn't matter, repeats vanish, and adding zero changes nothing!",
  },
  {
    id: 8,
    title: 'Step Into the Set Lab!',
    audioKey: 'story_8',
    image: '/assets/images/slide8.png',
    body: "Awesome work! You now understand sets, membership, union notation, Venn diagrams, and union properties. Step into the Simulation Lab to sort elements, discover double-count traps, and solve reverse-set puzzles!",
    quote: 'Ready to build, test, and master A ∪ B?',
    bubble: 'Click below to enter the interactive Set Lab!',
  },
];

export const REFLECT_RECAP_QUESTIONS = [
  {
    id: 'r1',
    question: 'What symbol connects two sets to form their union?',
    options: ['∪', '∈', 'Ø'],
    correctIndex: 0,
  },
  {
    id: 'r2',
    question: 'If an element appears in both A and B, how many times is it listed in A ∪ B?',
    options: ['Twice', 'Once (no duplicates)', 'Zero times'],
    correctIndex: 1,
  },
  {
    id: 'r3',
    question: 'Which regions of a Venn diagram make up A ∪ B?',
    options: ['Only the middle overlap', 'Everything inside Circle A, Circle B, or both', 'Only outside the circles'],
    correctIndex: 1,
  },
  {
    id: 'r4',
    question: 'Does A ∪ B ever differ from B ∪ A?',
    options: ['No — union is commutative (always equal)', 'Yes — order changes the elements'],
    correctIndex: 0,
  },
  {
    id: 'r5',
    question: 'What does A ∪ Ø equal for any set A?',
    options: ['Ø', 'Set A itself'],
    correctIndex: 1,
  },
];

export const KEY_TAKEAWAYS = [
  'Set = {distinct, well-defined elements}',
  'A ∪ B = elements in A, in B, or in both',
  'Shared elements are counted ONCE',
  'A ∪ B = B ∪ A  |  A ∪ A = A  |  A ∪ Ø = A',
];

export const CONFIDENCE_LEVELS = [
  { id: 'exploring', label: 'Still Exploring', emoji: '🌱' },
  { id: 'confident', label: 'Getting Confident', emoji: '⚡' },
  { id: 'master', label: 'Union Master!', emoji: '🏆' },
];
