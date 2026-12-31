export interface ChapterMeta {
  index: number;
  number: string;
  label: string;
  shortLabel: string;
}

export const CHAPTERS: ChapterMeta[] = [
  { index: 0, number: '01', label: 'A New Beginning', shortLabel: 'Beginning' },
  { index: 1, number: '02', label: 'A Letter From My Heart', shortLabel: 'Letter' },
  { index: 2, number: '03', label: 'Our Little Memories', shortLabel: 'Memories' },
  { index: 3, number: '04', label: 'A Little Surprise', shortLabel: 'Surprise' },
];

export const ASSETS = {
  winterBackdrop: '/src/assets/images/winter_night_backdrop_1798707699824.jpg',
  figurineShy: '/src/assets/images/winter_figurine_shy_1798707700364.jpg',
  figurineReveal: '/src/assets/images/winter_figurine_reveal_1798707702161.jpg',
  blushFlorals: '/src/assets/images/blush_winter_florals_1798707700779.jpg',
} as const;

export const SLIDE_1_COPY = {
  prefix: 'Happy new year my loveee, ',
  name: 'Nehuu',
  subtitle: 'A little surprise, made with all my love. 💗',
  cta: 'Open Your Surprise ♡',
};

export const SLIDE_2_COPY = {
  aboveEnvelope: 'A little something from my heart to yours…',
  belowEnvelope: 'Tap to open your letter 💌',
  closing: 'Forever yours ♡',
  cta: 'Let’s relive our memories →',
  paragraphs: [
    'Happy new year nehuuu💗. This year was really special to me since i met you🫂. We had really great time together🥹🌻. From billions of hands in the world , we found each other’s to hold🫶🏻🌸. This years was really beautiful for me and the reason is you bacchu. I say you , choose you and now you are mine and now you bully me😝. There were many ups and downs throughout the journey but i learned how to love you , i learned how to be the man you wanted me to be . Still work in progress for 2027. We made many memories together. We fought , we fixed , we stayed. And i really appreciate the way you love me , its really amazing to experience , thank you malkin ji🙇 for everything.',
    'Sorry for everything which hurt you. Sorry for my behaviors where i was not careful about you. Sorry for not being there for you sometimes. I will not repeat my mistakes again in near future bcz i don’t want to lose you at any cost. You are very special to me , you are very precious to me🥹💗🌎.',
    'This years gave me a very precious gift which is you. I will continue loving you in 2027 to the very last breath i will have. I promise and thats what i truly want to do. It’s my choice to love you forever and i will keep loving you.🙇💗',
    'I still have many more thoughts in my head which i am not able to express in words so sorry for that , i will save them for later.',
    'I loveee youu my sunshine and moonlight😘😚🫶🏻🌻.',
  ],
};

export const SLIDE_3_COPY = {
  heading: 'Our Little World ♡',
  subtitle: '27 little pieces of happiness, countless beautiful memories.',
  closing: 'Every picture has a story, and every story has you in it. 💗',
  cta: 'One Last Surprise 🎁',
};

export const SLIDE_4_COPY = {
  heading: 'Waittt… I have something for you! 🎀',
  subtitle: 'Your New Year surprise is waiting…',
  instruction: 'Open your gift, bacchuuu! 🎁',
  note: 'haha , its me loving you for the rest of our life. Js kidding , i am cooking something for you but you have to wait. Till then it is a suspense😚',
  closingPrimary: 'To more memories, more laughter, more love and more years together. 💗',
  closingSecondary: 'Happy New Year, my Nehuuu! 🫶🏻',
};
