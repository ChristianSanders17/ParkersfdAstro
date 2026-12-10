// The site's content, as it was on the Gatsby site (with light copy fixes).
//
// Two jobs:
//  1. scripts/generate-seed.mjs turns it into studio/seed/content.ndjson,
//     which is imported into Sanity once to fill the dataset.
//  2. The site falls back to it when no Sanity project is configured, so it
//     builds (and previews) before Sanity is set up.
//
// Once Sanity is live, edit content in the Studio, not here.
//
// Plain data on purpose: Node runs this file directly (type stripping), so
// keep to type-only imports and no TS-only syntax (enums, namespaces…).

import type {
  HomePage,
  PTBlock,
  PTSpan,
  RichText,
  SiteSettings,
  Testimonial,
} from './types';

// --- A tiny "markdown to Portable Text" helper -----------------------------
// Supports **bold**, *italic* and [links](url), which is all the copy uses.

let keyCounter = 0;
const key = () => `k${(keyCounter++).toString(36)}`;

function block(text: string, extra: Partial<PTBlock> = {}): PTBlock {
  const markDefs: PTBlock['markDefs'] = [];
  const children: PTSpan[] = [];
  const re = /\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) children.push(span(text.slice(last, m.index)));
    if (m[1]) children.push(span(m[1], ['strong', 'em']));
    else if (m[2]) children.push(span(m[2], ['strong']));
    else if (m[3]) children.push(span(m[3], ['em']));
    else {
      const k = key();
      markDefs.push({ _type: 'link', _key: k, href: m[5] });
      children.push(span(m[4], [k]));
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) children.push(span(text.slice(last)));
  return { _type: 'block', _key: key(), style: 'normal', markDefs, children, ...extra };
}

function span(text: string, marks: string[] = []): PTSpan {
  return { _type: 'span', _key: key(), text, marks };
}

/** Paragraphs; a string starting with "- " is a bullet, "### " a subheading. */
function rich(...paras: string[]): RichText {
  return paras.map((p) => {
    if (p.startsWith('- ')) return block(p.slice(2), { listItem: 'bullet', level: 1 });
    if (p.startsWith('### ')) return block(p.slice(4), { style: 'h3' });
    return block(p);
  });
}

// --- Site settings -----------------------------------------------------------

export const settings: SiteSettings = {
  name: "Parker's",
  strapline: 'Independent Family Funeral Directors',
  phone: '01626 437001',
  email: 'parkersfd@gmail.com',
  facebookUrl:
    'https://www.facebook.com/Parkers-Independent-Family-Funeral-Directors-134451466749432/',
  seoDescription:
    'An independent, family run funeral directors in Newton Abbot and Bovey Tracey, Devon. Caring, personal funerals, available 24 hours a day.',
  offices: [
    {
      name: 'Newton Abbot',
      addressLines: ['9 Devon Square', 'Newton Abbot', 'Devon', 'TQ12 2HN'],
      services: [
        '24 hour care and attention',
        'Chapel of rest',
        'Funeral cars',
        'Funeral flowers',
        'Green funerals',
        'Horse drawn carriages',
        'Non-religious funerals',
        'Monumental masons & memorials',
        'Pre-paid funerals',
      ],
      mapQuery: 'Parkers Funeral Directors, 9 Devon Square, Newton Abbot TQ12 2HN',
    },
    {
      name: 'Bovey Tracey',
      addressLines: ['87 Fore Street', 'Bovey Tracey', 'Devon', 'TQ13 9AB'],
      note: 'Please call for an appointment',
      services: [
        '24 hour care and attention',
        'Funeral cars',
        'Funeral flowers',
        'Green funerals',
        'Pre-paid funerals',
        'Horse drawn carriages',
        'Non-religious funerals',
        'Monumental masons & memorials',
      ],
      mapQuery: '87 Fore Street, Bovey Tracey TQ13 9AB',
    },
  ],
};

// --- Home page ---------------------------------------------------------------

export const home: HomePage = {
  hero: {
    heading: 'Your family funeral directors',
    lead: 'We are a family run service which aims to help you and your family, every step of the way, at your time of need.',
    image: { file: 'building.png', alt: "Parker's Funeral Directors' premises on Devon Square, Newton Abbot" },
  },
  about: {
    heading: 'A personal, dignified service',
    body: rich(
      'We have two premises, in Newton Abbot and Bovey Tracey.',
      "Here at Parker's we have a range of services to suit every individual need. Whether you are deciding on a burial or cremation, we can guide you in the right direction and make sure all the necessary arrangements are made for a unique, personal and dignified service.",
      'With one simple phone call, we can guide you through this difficult time and create the perfect send off for your loved one.',
      'We are proud members of the National Society of Allied & Independent Funeral Directors (SAIF) and the British Institute of Funeral Directors (BIFD), and fully qualified funeral directors through the National Association of Funeral Directors (NAFD). These institutions support us in keeping to the highest standards of care expected within the funeral industry.',
    ),
    image: { file: 'parkersfd.jpg', alt: "The front of Parker's Funeral Directors in Newton Abbot" },
  },
  team: {
    heading: 'Meet the team',
    tagline: 'Our family to your family',
    body: rich(
      'We are a local family service in the heart of Newton Abbot and Bovey Tracey. We are all family who work here, and we take a lot of pride in offering a caring and professional service to our community when called upon in their time of need.',
      'We provide a unique service, with the personal and attentive care only a family can give. We treat every person as one of our own.',
      'If you have any questions or worries, please call. We are always on the other end of the phone.',
      '*Nick, Jamie, Karen, Laura, Michael and Matt (the Parker family)*',
    ),
    groupPhoto: { file: 'family.png', alt: 'The Parker family standing in front of the Parker’s sign' },
    members: [
      { name: 'Nick', photo: { file: 'nick.png', alt: 'Nick Parker' } },
      { name: 'Jamie', photo: { file: 'jamie.png', alt: 'Jamie Parker' } },
      { name: 'Karen', photo: { file: 'karen.png', alt: 'Karen Parker' } },
      { name: 'Laura', photo: { file: 'laura.png', alt: 'Laura Parker' } },
      { name: 'Michael', photo: { file: 'michael.jpg', alt: 'Michael' } },
      { name: 'Matt', photo: { file: 'matt.jpg', alt: 'Matt' } },
    ],
  },
  services: {
    heading: 'Our service',
    body: rich(
      'From the moment you make contact, we will guide you step by step to create the best and most personal service possible for your loved one.',
      'There are many options to choose from: non-religious services, church services or green burials. We can cater for all of them.',
      'We work from two offices, one in Newton Abbot and the other in Bovey Tracey. We chose these locations because we are a Newton Abbot family and we grew up in Bovey Tracey.',
      'We now have our own service chapel in Newton Abbot, which seats up to 70 people, with the option of a room for refreshments after the service.',
    ),
  },
  prices: {
    heading: 'Prices and documents',
    intro: 'Our prices and terms are published in full. Each document opens as a PDF.',
    documents: [
      { title: 'Standard prices', file: 'standard.pdf' },
      { title: 'Torbay Crematorium prices', file: 'torbay_fees.pdf' },
      { title: 'Exeter and Devon Crematorium prices', file: 'exeter_devon_fees.pdf' },
      { title: 'Optional extras', file: 'optional_extras.pdf' },
      { title: 'Terms of business', file: 'terms_business.pdf' },
      { title: 'Disclosure of interest', file: 'disclosure.pdf' },
      { title: 'Complaints policy', file: 'complaints.pdf' },
    ],
  },
  locations: {
    heading: 'Our locations',
    intro: 'Take a look around our Newton Abbot premises.',
    videoUrl: 'https://streamable.com/e/mr3wbh?loop=0',
  },
  transport: {
    heading: 'Transport',
    body: rich(
      "At Parker's, we understand how important it is to travel to the service with your family and friends as they help you through this difficult time. We have the traditional Jaguar hearse and limousine, and a 4 seater car if required. If you would like something a little more unique, we also offer a horse and carriage, a bike hearse or our exclusive classic Austin Mini hearse (extra cost applies).",
      'We take a lot of pride in looking after our vehicles and making sure they are perfect for the day.',
      'There are many other options to make things more personal, such as lorries, vans, tractors and even boats.',
    ),
    images: [
      { file: 'carsv2.png', alt: 'Our two black Jaguar funeral cars' },
      { file: 'horses.png', alt: 'A horse drawn funeral carriage' },
      { file: 'austin.png', alt: 'Our classic Austin Mini hearse' },
    ],
  },
  planning: {
    heading: 'Pre-paid funeral plans',
    body: rich(
      'Planning ahead for your funeral is one of the most thoughtful and caring things you can do. Some people never get round to discussing funeral wishes with their loved ones, which can lead to all sorts of worry when the time comes.',
      'Taking out a funeral plan is a simple and straightforward way to remove this worry, and it can bring real financial benefits too. You can:',
      '- Pre-arrange the details of your funeral and record any special wishes, such as hymns, music and any other personal touches you would like your plan to include',
      '- Make financial provision for your funeral',
      '- Choose your funeral director in advance',
      '- Make sure your family has expert help and advice at what can be a difficult time',
      'Our funeral plan is available to UK residents and there are no complicated medical forms to complete. You can also appoint a nominated representative, who we will keep informed about your plan according to your instructions.',
      "Our plans cover our costs (as specified in the plan paperwork) as long as we carry out the funeral and your requirements don't change. You can also contribute towards third party costs, such as cremation fees, which are outside our control.",
      '### How your funds are held',
      'All funeral plan pre-payments are held in an individual whole of life assurance policy for your peace of mind.',
      '### Backed by a trusted, national provider',
      'Our funeral plans are provided by Ecclesiastical Planning Services Limited, part of a specialist, UK-based financial services group.',
      '### Flexible payment options',
      'You can pay for your funeral plan as a lump sum or in instalments. There is an additional cost for paying over two or more years and eligibility criteria apply. Please read the [instalment Q&A](https://www.funeralplans.co.uk/documents/EPS%20Instalment%20Q%26A%20%28PDF%29.pdf) and the [terms and conditions](https://www.funeralplans.co.uk/documents/EPS-Funeral-Plan-Terms-and-Conditions.pdf) for more information. We can give you a personalised quote.',
      "Once your plan is in place, you'll receive a welcome booklet with the details of your plan and your funeral plan certificate. Your nominated representative can also receive a copy if you ask.",
      '[Terms and conditions](https://www.funeralplans.co.uk/documents/EPS-Funeral-Plan-Terms-and-Conditions.pdf) apply to funeral plans. Please ask us if you have any questions.',
    ),
    brochure: { title: 'Funeral plans brochure', file: 'pre_paid_info.pdf' },
    smallPrint:
      'We are an Appointed Representative of Ecclesiastical Planning Services Limited Reg. No. 2644860, registered in England at Benefact House, 2000 Pioneer Avenue, Gloucester Business Park, Brockworth, Gloucester, GL3 4AW, UK, which is authorised and regulated by the Financial Conduct Authority. Firm Reference Number 958152. The Financial Conduct Authority regulates pre-paid funeral plans only.',
  },
  feedback: {
    heading: 'Feedback from our families',
    intro: 'We always try to give every family a personal service, and we welcome your thoughts and comments.',
  },
  contact: {
    heading: 'Contact us',
    intro: "We're here 24 hours a day, 7 days a week. Call us at any time, or send a message and we'll get back to you.",
  },
};

// --- Testimonials (newest first; undated ones keep their original order) ----

export const testimonials: Testimonial[] = [
  { name: 'F. Barton', date: '2024-11-01', text: "The Parker's family are just the best, kind, sensitive, caring folk who will take care of you and your loved ones. I know my father would have approved wholeheartedly and they don't try to sell you anything you don't need or want, which would have made him very happy." },
  { name: 'J. Darke', date: '2024-10-01', text: "We can't thank you enough Nick, Karen, Jamie, Laura, Michael and all at Parker's for the way you took care of our dad after his passing with such care and compassion, also the kindness that was shown to Tracy and I his daughters while going through this difficult time.\n\nA huge thank you as well to Nancy for the way she conducted our dad's service. It was exactly how we wanted it and was such a tribute to him. You truly are an amazing family and a credit to the funeral industry. We would highly recommend Parker's Independent funeral directors. Thank you once again." },
  { name: "L. O'Hara", date: '2024-08-01', text: 'We would like to say a huge THANK YOU to you all for your kindness and compassion following our recent bereavement. The care and attentiveness you gave to our loved one and to us will leave us with treasured memories forever.' },
  { name: 'F. Milton', date: '2024-06-01', text: "Sadly I found my self using Parker's twice in 8 months, after my Mother in Law passed, my darling husband suddenly died. Parkers dealt with my husband's Mother so well, I knew who my husband would want on his final journey. I did say I didn't want to place a rose on his coffin in the service, didn't think I would be able to cope. It was so lovely to see Nick walking down the aisle with a bunch of yellow roses, and a red one in the centre for me, I then so wanted to do it, as well did the rest of the family. I would say from the experience of Parker's they probably know what people want even if you don't yourself. Thank you." },
  { name: 'Pauline Boughton', date: '2022-01-01', text: "I can not recommend Parkers enough, they truly went the extra mile and made a difficult time so much easier. They treated my husband with dignity and respect and in such a caring and compassionate way. Not only did they look after my hubby but they took time each week to check that I was ok too, what a kind and touching thing to do. The Order of Service was one of the best I have ever seen, it was perfect, just as the day of the funeral, and the weeks leading up to it, were too. Parkers took the stress out of my husband's funeral, I knew we were in safe hands, they guided me every step of the way. The whole Parker Family are caring, compassionate, do not rip you off, and are extremely genuine, a rarity these days but it's what you get from this family run business. They look after you as if you are part of their family. I can't speak highly enough of them, they are the best and I will recommend them at every opportunity I have. Thank You Parkers from the bottom of my heart." },
  { name: 'Debbie Walker', date: '2021-11-01', text: "We were treated so nicely by all the Parker family and my mother in law's funeral was really simple but exactly what she would have wanted. You all treated us with respect and all I can say is what a lovely family you are and thanks again for your help regarding all we had to arrange. We will definitely recommend your services." },
  { name: 'Amy Barnett', date: '2019-04-16', text: "Thank you Nick and staff at Parker's for everything you did for my family over the past 2 weeks after losing my grandfather. The professionalism we all received from Parker's is incredible & not only that the kindness and compassion too. It was so reassuring to know my grandfather was in safe kind hands. Nick even stayed on for me the evening before the service as I was travelling from Somerset to Devon to see my grandfather one last time. So again, thank you so much." },
  { name: 'Joy Mott', date: '2019-03-01', text: "Nick and the Parker family, thank you all for the perfect service you provided for my sister and I as we dealt with the passing of our mum. When we first made contact on the phone you were so helpful, sensitive and reassuring, which continued when we had our meeting with Nick at the Bovey office; nothing was too much trouble! On the day of mum's final farewell everything went so smoothly and having a friendly face in Nick present was lovely. I am so grateful for all the team have done over the last few weeks. The Order of Service was perfect and totally reflected my mum's life and the photo of mum and dad together was beautiful. To receive a phone call from Nick the evening before the funeral to ask how I was and if there was anything else they could do for our family was so thoughtful. Thank you all again." },
  { name: 'Lisa Porter', date: '2019-02-22', text: "Thank you to Nick and his family for making a sad day seem perfect and stress free, you could not have done any more for us. On behalf of my family we truly are thankful for every detail. You've made us proud and I know my dear brother would feel the same too. You come highly recommended and we will always appreciate what you have done." },
  { name: 'Jeannie Prescott', date: '2019-02-18', text: 'I would like to thank you and your family for making the entire process stress free, for going above and beyond the norm and for making the day just perfect. I went from wondering where to start with it all, to handing it all over to you. You are a lovely family but highly professional.' },
  { name: 'Clive and Jackie', date: '2019-02-13', text: "I would like to thank Nick and family for the wonderful funeral of my beloved nephew. Nick and his family could not have done any more for the family and friends. We would highly recommend Parker's funeral services to anyone. Kind regards" },
  { name: 'Steve Green', date: '2018-12-22', text: "Not only a superbly family run business, but one of the nicest families I know. Care, consideration and thought are just some of the words I'd use to describe them. They did my Dad proud and I'm sure he was looking down at Nick, saying thank you, as we laid Dad to rest. I'll always be appreciative to them, for that day and their thoughts towards us as a family since. The best around." },
  { name: 'Charleigh Ineson', date: '2018-11-23', text: "Can not express how grateful I am to everyone at Parker's, especially Nick. After losing my first ever loved one, my loving dad, not knowing what to do or where to start, Nick was amazing. Dealt with everything and always kept me updated. I received not only phone calls about my dad's funeral but also just to see if I was ok, not just a business for these people. I know my dad was in the best hands and that's all I could ever ask for. So thank you! At such a sad time you guys really do make it manageable." },
  { name: 'Naomi Mason', date: '2018-06-20', text: 'Words cannot describe how grateful I am for all you have done to give my dad a great send off. From the beginning to end you were all so amazing. You treated my dad with such dignity and respect. Thank you so much.' },
  { name: "Lesley James and Matthew's family", text: "I had a recommendation for a funeral director (Parker's Funeral Directors). They handled my late brother's funeral with dignity, respect and honour. Nick and his family treated myself and my family as one of their own, which was very comforting. I would highly recommend Parker's Family Funeral Directors to anyone who would require love and support at such a difficult time." },
  { name: 'Heather J', date: '2017-08-01', text: "Thank you so very much for your kind caring work with us all during the past few difficult weeks. From the very first contact with you I felt we were in good kind hands. Everything was professionally and carefully covered to make sure we got it right for our dear lovely mum. It was like she was one of your own. On the day your team were so kind, caring and compassionate in their manner, conducting mum's arrangements and transporting her for our final goodbye. The whole process was gentle and stress free, with a comfortable knowledge that we could indeed ask for anything at any time and it would not be any trouble at all. Our whole family honestly can't thank you all enough. Just thank you all so very much." },
  { name: 'The Pring family', text: "We would like to say a big thank you to Nick and his family for helping us through a recent bereavement. Parkers gave guidance, help and support in an unobtrusive way, but were always there for us, to help us through what was a difficult time. Their compassion and respect was apparent from the first contact with them and they offered excellent advice and suggestions to make sure all arrangements were made in accordance with our wishes. Nick and his family took care of everything so that we didn't have to worry about making arrangements for flowers, orders of service etc. There were even extremely thoughtful touches on the day. Having had previous experiences with funeral directors it was so refreshing that Nick showed complete compassion and respect without patronising humility. With kind regards" },
  { name: 'Karen, Philip and Moira', text: "I just wanted to extend our thanks for all your help and support when taking care of Mum and her funeral arrangements. It was so important to us that we chose a funeral directors who echoed our own ethos of family and you didn't disappoint. Right from the start Nick and the family put us at ease and helped ensure that the difficult task of planning Mum's funeral was stress free. A lot of care and attention was put into not only looking after Mum but also the arrangements for her send off. Gran, Philip and I are so grateful to have been able to travel with Mum to her ceremony. Nick, you were a wonderful support to us during that journey. It's your sense of family that makes you stand out from the crowd. You treated Mum like one of your own and nothing was too much trouble for you. We appreciate your honesty, advice and guidance throughout planning Mum's day. Kind regards" },
  { name: 'Karen, Cain and family', text: 'We have recently lost our dad aged 92 years old. Having had experience of losing 2 close family members in recent years we have had to arrange funerals. We were recommended Parkers by a friend who could not have been more satisfied. From the first phone contact to the days after the funeral my sister and I could not have been looked after more. Our dad was talked about and looked after with the greatest respect. The funeral was all about what we wanted as a family. We really do feel that the whole family team at Parkers go that extra mile to make a sad time more bearable. And for that we thank them very much.' },
  { name: 'Mrs Isaac', text: 'Nick Parker and his family were wonderful when my late father died. They made what was a very difficult time less stressful and took care of every detail as if he was a member of their own family. I would thoroughly recommend them!' },
  { name: 'Tony, Paul and Nikki', text: 'Just a quick thank you to yourself, family and staff for looking after Margaret in such a professional, caring and dignified manner. Thank you all for taking the stress away from the family at this difficult time, ensuring she had a great send off. We really appreciate it. Kind regards and best wishes for the future.' },
  { name: 'Sarah', date: '2016-07-18', text: 'Just wanted to thank Nick & the whole team at Parkers on behalf of my family. We were so impressed by the caring & respectful send off you arranged for my dad. Even when discussing the initial arrangements with mum you were keen for her to spend the minimum necessary without compromising on quality & attention to detail. We are so glad you were recommended by a friend to us in our time of grief.' },
  { name: 'Peter Stevens', date: '2016-06-24', text: "I want to say thank you for the wonderful way you and Jamie (and the rest of your family team, whom I didn't meet) handled Jacqui's funeral yesterday. It was solemn and respectful, but also human, without any of the somewhat artificial mournfulness I've encountered at such events before. Also, all the family and I are most grateful for the way you stepped back and allowed us to do things our way, in particular with regard to the coffin that was made by my son and daughter, and flowers, and in fact provided much valuable assistance in doing so." },
  { name: 'Geoffrey', date: '2016-06-06', text: "I'd like to thank you and the whole Parkers team for the wonderful assembly in respect of the ceremony yesterday in Torquay. All this is an unforgettable memory, I speak on behalf of my whole family. In my life, I have personally been to a number of ceremonies but I never experienced such a smooth celebration. It's the personality that counts and you and your team have plenty." },
];
