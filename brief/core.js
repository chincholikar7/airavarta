/* Airavarta home brief: everything the client page and the studio share.
   A brief is one link. The client's details, rooms and questions travel inside it (after the #), so nothing is stored on a server. */
window.Brief = (() => {
'use strict';
const STUDIO = { by: 'Chirag Chincholikar', ph: '+91 86983 05305', firm: 'Airavarta Architects and Interiors', tag: 'AIRAVARTA · PUNE' };
const O = s => s.split('|').map((x, i) => { const [t, d] = x.split('~'); return { i, t, s: d || '' }; });
const L = s => s.split('|');

/* ---------- property types, rooms, scope ---------- */
const TYPES = [
  ['1 BHK', 'h', 'ent liv kit mas bat bal'], ['2 BHK', 'h', 'ent liv kit mas kid bat bal'], ['3 BHK', 'h', 'ent liv kit mas kid par bat bal'], ['4 BHK', 'h', 'ent liv kit mas kid par gue bat bal'],
  ['Villa', 'h', 'ent liv din kit uti mas kid par gue lou poo bat bal ter'], ['Row house', 'h', 'ent liv kit uti mas kid par bat bal ter'], ['Penthouse', 'h', 'ent liv din kit uti mas kid par gue poo bat ter'],
  ['Office', 'b', 'rec wrk cab mee pan was'], ['Showroom', 'b', 'dis bil tri wai pan'], ['Clinic', 'b', 'rec wai con tre pan was'], ['Café', 'b', 'sea coo bil was'], ['Other', 'h', 'ent liv kit mas bat'], ['Other business', 'b', 'rec wrk pan was']
];
const NOUN = { 7: 'office', 8: 'showroom', 9: 'clinic', 10: 'café', 12: 'space' };
const SCOPES = ['Full interiors', 'Modular furniture only', 'Renovation', 'Design and drawings only'];
const WHO = ['One person', 'A couple', 'A family', 'A business'];
const bedItems = L('Hydraulic bed|Wardrobe|Sliding wardrobe|Lofts|Study table|Dresser|Side tables|Headboard|TV unit|Wallpaper|Wall panelling|Walk-in wardrobe|Fluted panels|Gypsum wall design');
const ROOM = {
  ent: { t: 'Entrance', p: 'When the door opens, you see:', o: O('Art or wallpaper|A lamp or deity niche|A mirror and soft light|Clean and plain'), i: L('Shoe rack|Seating|Wall panelling|Wallpaper|Safety door|Console|Mirror|Storage|Fluted panels|Gypsum wall design') },
  liv: { t: 'Living and dining', p: 'Mostly for:', o: O('TV and movies|Family and guests|Reading and quiet|Kids playing'), i: L('Sofa|Accent chairs|TV unit|Bookshelf|Wall panelling|Dining table|Crockery unit|Wallpaper|Bar unit|Curtains|Fluted panels|Gypsum wall design') },
  din: { t: 'Dining', p: 'Most meals are:', o: O('Everyone together|Quick and casual|With guests often|Long and slow'), i: L('Dining table|Crockery unit|Wall panelling|Wallpaper|Bench seating|Hanging lights|Bar unit') },
  kit: { t: 'Kitchen', p: 'At home there is:', o: O('Full cooking daily|Light cooking|A cook who comes in|Baking and trying things'), i: L('Base units|Wall units|Tall unit|Lofts|New counter|Wall tiles|Breakfast counter|Chimney and hob|Fluted glass shutters') },
  uti: { t: 'Utility', p: 'Mostly for:', o: O('Washing and drying|Doing the dishes|Storage|House help to work in'), i: L('Washing machine unit|Storage|Sink|Weather cover|Drying rack') },
  mas: { t: 'Master bedroom', p: 'The mood:', o: O('Hotel calm|Soft and cosy|Bright and airy|Dark and rich'), i: bedItems },
  bed: { t: 'Bedroom', p: 'The mood:', o: O('Hotel calm|Soft and cosy|Bright and airy|Dark and rich'), i: bedItems },
  kid: { t: 'Kids’ bedroom', p: 'The idea:', o: O('Grows with them|Playful colours|A theme they love|Study comes first'), i: L('Bed|Sofa cum bed|Bunk bed|Wardrobe|Lofts|Study table|Dresser|Toy storage|Wallpaper|Side tables') },
  par: { t: 'Parents’ bedroom', p: 'Most useful:', o: O('Easy to move around|Good reading light|Extra storage|A TV in the room'), i: bedItems },
  gue: { t: 'Guest bedroom', p: 'It is for:', o: O('Guests only|Guests and study|Extra storage too|A quiet room for us'), i: bedItems },
  stu: { t: 'Study', p: 'Who works here:', o: O('One person daily|Two people|Mostly the kids|Now and then'), i: L('Study table|Bookshelf|Storage|Sofa cum bed|Wall panelling|Wallpaper') },
  poo: { t: 'Pooja room', p: 'It should feel:', o: O('Traditional and carved|Simple and clean|Warm with brass|Small and tucked away'), i: L('Mandir unit|Jaali doors|Marble top|Storage drawers|Back panel') },
  lou: { t: 'Family lounge', p: 'Mostly for:', o: O('Movies|Games and music|Reading|Just being together'), i: L('Sofa|TV unit|Bookshelf|Bar unit|Wall panelling|Recliners') },
  bat: { t: 'Bathrooms', p: 'Most important:', o: O('Easy to clean|Calm, like a spa|Lots of storage|Safe for elders'), i: L('Vanity|Mirror cabinet|Glass partition|New tiles|New fittings|False ceiling') },
  was: { t: 'Washrooms', p: 'Most important:', o: O('Easy to clean|A premium finish|Easy for everyone to use|Storage for supplies'), i: L('Vanity|Mirrors|Partitions|New tiles|New fittings|False ceiling') },
  bal: { t: 'Balcony', p: 'Mostly for:', o: O('Evenings with friends|Morning chai|Plants|Drying clothes'), i: L('Bar unit|Seating|Planters|Swing|Decking|Invisible grill|Storage') },
  ter: { t: 'Terrace', p: 'Mostly for:', o: O('Get-togethers|Plants and garden|Exercise|Quiet evenings'), i: L('Pergola|Seating|Planters|Outdoor kitchen|Decking|Lighting') },
  rec: { t: 'Reception', p: 'The first impression:', o: O('Warm and welcoming|Sharp and professional|Premium and quiet|Bright and energetic'), i: L('Reception desk|Waiting seats|Logo wall|Wall panelling|Display shelf|Wallpaper') },
  wrk: { t: 'Workstations', p: 'Work here is:', o: O('Quiet and focused|Teams talking|Mostly on calls|A mix of all'), i: L('Workstations|Chairs|Storage|Partitions|Acoustic panels') },
  cab: { t: 'Cabins', p: 'Used for:', o: O('One person’s work|Small meetings|Client discussions|Private calls'), i: L('Desk|Storage|Visitor chairs|Wall panelling|Glass partition') },
  mee: { t: 'Meeting room', p: 'Mostly for:', o: O('Client presentations|Team discussions|Video calls|Interviews and training'), i: L('Meeting table|Chairs|Screen wall|Acoustic panels|Storage|Glass partition') },
  pan: { t: 'Pantry', p: 'It needs to be:', o: O('Quick tea and coffee|A proper lunch space|A place to relax|Hidden and simple'), i: L('Counter|Wall units|Dining seats|Sink|Fridge space') },
  dis: { t: 'Display area', p: 'Products should be:', o: O('Neatly spaced|Full and generous|Highlighted with light|Easy to pick up'), i: L('Display units|Wall shelves|Centre table|Track lights|Signage') },
  bil: { t: 'Billing counter', p: 'It should be:', o: O('The first thing seen|At the back, out of the way|Fast for queues|Good for gift wrapping'), i: L('Counter|Storage|Back wall|Logo sign') },
  tri: { t: 'Trial rooms', p: 'They should feel:', o: O('Roomy|Well lit|Private|Fun for photos'), i: L('Mirror|Seating|Hooks and shelf|Curtain or door') },
  wai: { t: 'Waiting area', p: 'People usually:', o: O('Wait a few minutes|Wait a while|Come with family|Work while waiting'), i: L('Seating|TV|Magazine shelf|Kids’ corner|Wall panelling') },
  con: { t: 'Consulting room', p: 'It should feel:', o: O('Calm and reassuring|Clean and clinical|Warm, like home|Private'), i: L('Desk|Visitor chairs|Examination bed|Storage|Wash basin') },
  tre: { t: 'Treatment room', p: 'Most important:', o: O('Easy to clean|Space to move around|Storage within reach|Calm for patients'), i: L('Storage|Counter|Wash basin|Equipment space|Task lights') },
  sea: { t: 'Seating area', p: 'People come for:', o: O('A quick bite|Long conversations|Work with a laptop|Photos and the vibe'), i: L('Tables|Chairs|Sofa seating|Wall panelling|Hanging lights|Planters') },
  coo: { t: 'Counter and kitchen', p: 'The counter is for:', o: O('Ordering and pickup|Showing the food|Open cooking|Coffee bar'), i: L('Service counter|Display fridge|Back shelves|Kitchen units|Menu board') },
  oth: { t: 'Another room', p: 'What matters most here:', o: O('How it looks|Storage|Comfort|Easy to clean'), i: L('Storage|Seating|Table|Wall panelling|Wallpaper|Lighting') }
};
const WHOLE = L('False ceiling|New flooring|Full painting|Electrical changes|Curtains and blinds|Invisible grills|Plumbing changes|Air conditioning');

/* ---------- looks ---------- */
/* name, wall, panel, sofa, chair, cushion 1, cushion 2, rug, curtain */
const PAL = [
  ['Sand and terracotta', '#EBDCC6', '#DDBFA0', '#DCC7A8', '#B4573A', '#B4573A', '#8C6A45', '#C9A57C', '#E6D3B8'], ['Ivory and olive', '#F1E8D6', '#C9C3A0', '#E6D9BF', '#7B7F52', '#7B7F52', '#C08A4A', '#D3C3A0', '#EADFC8'],
  ['Peach and cream', '#F5E2D3', '#E6B99E', '#F1E6D5', '#D08C6C', '#D08C6C', '#A86450', '#E3C3AC', '#F2DDCB'], ['Mustard and cocoa', '#EFE0C4', '#8A6248', '#D2B48E', '#D3A03A', '#D3A03A', '#5E4030', '#B98E62', '#E5D2AE'],
  ['Mist and ink blue', '#E1E6E8', '#2F4A60', '#C6CFD4', '#2F4A60', '#2F4A60', '#8FA6B5', '#B5C0C6', '#D5DDE1'], ['Sage and white', '#EAEFE9', '#9DB09E', '#DDE3DA', '#6E8870', '#6E8870', '#B9C8B8', '#C6D0C4', '#E0E7DE'],
  ['Grey and charcoal', '#E4E5E5', '#5A6063', '#B1B6B8', '#3E4346', '#3E4346', '#D5D8D9', '#8D9396', '#D3D6D7'], ['Powder blue and teal', '#E1EBED', '#3F7478', '#D2DFE2', '#3F7478', '#3F7478', '#A9C4C8', '#B7CDD1', '#D5E3E6'],
  ['Greige and white', '#E9E5DD', '#C6BDAF', '#D8D1C5', '#8E8374', '#8E8374', '#F4F1EA', '#BDB3A4', '#E1DBD0'], ['White and natural wood', '#F4F2ED', '#E2DDD2', '#DEDAD0', '#A9937A', '#A9937A', '#5E7564', '#CFC7B8', '#ECE8DF'],
  ['Taupe and blush', '#EBE2DB', '#B79E90', '#D7C8BD', '#C58F84', '#C58F84', '#8B7468', '#CDB9AD', '#E5D8CF'], ['Stone and forest', '#E7E4DA', '#3F5546', '#D2CDBE', '#3F5546', '#3F5546', '#A78B5D', '#B9B39F', '#DDD8CA']];
const TMP = [['', '#F3E5D0', '#E9D2B4', '#F0DEC4', '#DDB48F', '#DDB48F', '#E9CFAE', '#E0C5A0', '#F0DEC4'], ['', '#E6EBED', '#CBD6DB', '#DEE5E8', '#A7BAC4', '#A7BAC4', '#C9D5DB', '#C3CFD5', '#DEE5E8'], ['', '#EEEAE2', '#DAD3C6', '#E6E1D6', '#BDB3A2', '#BDB3A2', '#D8D0C2', '#CFC7B8', '#E6E1D6']];
const WOODS = [['Light oak', '#D6B78C', '#BC9868'], ['Honey teak', '#B98047', '#95602D'], ['Walnut', '#74503A', '#543722'], ['Mostly painted', '#ECE7DD', '#D5CDBE']];
/* materials: name, base colour, tile width, tile height, drawing, where it goes. The place in this list is its number in saved briefs, so only ever add at the end. § becomes a unique id. */
const TEX = [
  ['Cane and rattan', '#E0C592', 18, 18, '<path d="M0 0L18 18M18 0L0 18M9 0V18M0 9H18" stroke="#8C6A35" stroke-width="1.7"/><circle cx="9" cy="9" r="2.4" fill="#5E4520"/>', 'Shutters and chairs'],
  ['Fluted panels', '#B98047', 16, 10, '<path d="M2 0V10" stroke="#5E3A18" stroke-width="2.6"/><path d="M9 0V10" stroke="#E5B27A" stroke-opacity=".7" stroke-width="3.4"/>', 'TV wall, behind the bed'],
  ['Linen and cotton', '#E6DCC9', 8, 8, '<path d="M0 2H8M0 6H8" stroke="#B9AA8E" stroke-width="1.1"/><path d="M2 0V8M6 0V8" stroke="#CDBFA5" stroke-width="1.1"/>', 'Curtains and sofas'],
  ['Velvet', '#4C6A5C', 60, 10, '<path d="M8 0V10" stroke="#8FB09F" stroke-opacity=".35" stroke-width="12"/><path d="M36 0V10" stroke="#1E332A" stroke-opacity=".4" stroke-width="18"/>', 'Sofas and chairs'],
  ['Marble look', '#F2EFE9', 150, 66, '<path d="M-4 50C30 44 42 20 76 22S120 4 154 6M40 38C56 46 70 60 96 70M84 22C100 34 130 30 154 44" fill="none" stroke="#8D8A86" stroke-width="1.8"/><path d="M0 14C20 12 30 2 44 -4M104 30C112 44 118 52 120 70" fill="none" stroke="#C9A868" stroke-width="1.4"/>', 'Counters and TV wall'],
  ['Metal strips', '#5A4739', 44, 10, '<path d="M0 0H1V10H0Z" fill="#3F3128"/><path d="M20 0H24V10H20Z" fill="#D2A257"/><path d="M21 0H22V10H21Z" fill="#F6DDA6"/>', 'Thin lines in panelling'],
  ['Texture paint', '#DCC4A8', 150, 66, '<path d="M0 10C30 0 60 22 92 12S140 8 150 16V34C120 44 90 24 58 36S14 40 0 30Z" fill="#EAD8C1" fill-opacity=".8"/><path d="M20 50C50 42 84 60 120 48S150 56 150 56V66H10Z" fill="#CBAE8C" fill-opacity=".55"/>', 'One soft feature wall'],
  ['Stone cladding', '#857A69', 96, 44, '<path d="M0 0H38V20H0Z" fill="#CFC5B5"/><path d="M41 0H93V14H41Z" fill="#BDB19E"/><path d="M41 17H70V42H41Z" fill="#D8CFC1"/><path d="M73 17H94V42H73Z" fill="#C4B9A7"/><path d="M0 23H38V42H0Z" fill="#B3A793"/>', 'Entrance and balcony'],
  ['Fluted glass', '#BFD3D1', 13, 10, '<defs><linearGradient id="§g"><stop offset="0" stop-color="#86A5A3"/><stop offset=".3" stop-color="#F1F8F7"/><stop offset=".62" stop-color="#C3D8D6"/><stop offset="1" stop-color="#8FAEAC"/></linearGradient></defs><rect width="13" height="10" fill="url(#§g)"/>', 'Kitchen and wardrobe shutters'],
  ['Wallpaper', '#E9E3D2', 52, 52, '<path d="M13 50C12 34 16 20 26 8M39 52C38 44 41 36 47 29" fill="none" stroke="#7F8B6B" stroke-width="1.4"/><path d="M16 34C6 33 3 26 3 20C12 21 16 27 16 34ZM17 28C19 18 27 16 33 17C31 26 25 29 17 28ZM22 15C17 9 19 3 22 -1C27 4 27 10 22 15ZM40 43C33 43 30 38 30 33C37 34 40 38 40 43ZM42 37C43 29 49 27 54 28C52 35 48 38 42 37Z" fill="#8E9C7A"/><path d="M28 6C30 1 36 1 37 5C38 10 31 12 28 6ZM5 47C6 43 11 43 12 46C12 50 7 52 5 47Z" fill="#C58B63"/>', 'Behind the bed, entrance'],
  ['Gypsum wall design', '#EFEBE3', 44, 44, '<path d="M0 0L22 22L0 44Z" fill="#DDD6CA"/><path d="M44 0L22 22L44 44Z" fill="#FCFAF6"/><path d="M0 0L22 22L44 0Z" fill="#F4F1EA"/><path d="M0 44L22 22L44 44Z" fill="#C9C0B1"/>', 'Painted 3D patterns and frames'],
  ['Cushioned panels', '#A07A61', 40, 40, '<path d="M20 1L39 20L20 39L1 20Z" fill="#B8927A"/><path d="M20 1L39 20L20 14L1 20Z" fill="#CFAD97"/><path d="M0 1L19 20L0 39ZM40 1L21 20L40 39Z" fill="#B08A71"/><path d="M0 0L40 40M40 0L0 40" stroke="#6E4E3B" stroke-width="1.6"/><circle cx="0" cy="0" r="3" fill="#5B3F2E"/><circle cx="40" cy="0" r="3" fill="#5B3F2E"/><circle cx="0" cy="40" r="3" fill="#5B3F2E"/><circle cx="40" cy="40" r="3" fill="#5B3F2E"/><circle cx="20" cy="20" r="3" fill="#5B3F2E"/>', 'Headboards and seating'],
  ['Tinted mirror', '#8A7766', 110, 66, '<path d="M-10 66L46 0H66L10 66ZM26 66L82 0H88L32 66Z" fill="#fff" fill-opacity=".28"/><path d="M0 0H110V66H0Z" fill="none" stroke="#5C4C3F" stroke-width="3"/>', 'Makes small rooms feel bigger'],
  ['Jaali', '#F0E7D7', 34, 34, '<path d="M17 3L21 13L31 17L21 21L17 31L13 21L3 17L13 13Z" fill="#6A5038"/><path d="M0 0L7 2L2 7ZM34 0L27 2L32 7ZM0 34L7 32L2 27ZM34 34L27 32L32 27Z" fill="#6A5038"/>', 'Partitions and pooja']
];
/* the order clients see; the ones after 12 are off until the studio turns them on */
const TEXSHOW = [1, 8, 9, 10, 11, 6, 7, 4, 13, 0, 5, 12, 2, 3];

/* ---------- standard questions ----------
   only: h home, b business. on: shown unless the studio turns it off. {place} becomes home, office and so on. */
const yesOpts = [O('I decide|I’ll check with family|We decide as a family'), O('Either of us|Both of us together|The whole family'), O('One of us|The elders|All of us together'), O('The owner|The partners|A manager')];
const QS = [
  { id: 'feel', ch: 'Taste', live: 1, h: 'How should your {place} *feel*?', p: c => c.who == 1 ? 'Pick one each, or agree on one.' : 'Pick one, or two for a mix.', g: [{ k: 'feel', l: 'Feel', t: 'pick', max: 2, o: O('Calm and uncluttered~Clean lines, hidden storage|Warm and modern~Wood, curves, soft light|Indian at heart~Arches, jaali, brass|Classic and elegant~Mouldings and symmetry|Natural and earthy~Cane, linen, plants|Bold and rich~Dark stone and metal') }] },
  { id: 'temp', ch: 'Taste', live: 1, auto: 1, h: 'Warm or *cool*?', p: 'This sets the base for every room.', g: [{ k: 'temp', l: 'Warm or cool', t: 'one', c: 'temp', o: O('Warm~Cream, brown, terracotta|Cool~Grey, blue, green|In between~Soft neutrals') }] },
  { id: 'pal', ch: 'Taste', live: 1, auto: 1, h: 'Which *colours* are yours?', p: 'Tap through them and watch the room.', g: [{ k: 'pal', l: 'Colours', t: 'one', c: 'pal', o: PAL.map((p, i) => ({ i, t: p[0], s: '' })) }] },
  { id: 'wood', ch: 'Taste', live: 1, auto: 1, h: 'What kind of *wood*?', p: c => biz(c) ? 'For desks, storage and panelling.' : 'For wardrobes, the kitchen and panelling.', g: [{ k: 'wood', l: 'Wood', t: 'one', c: 'wood', o: WOODS.map((w, i) => ({ i, t: w[0], s: '' })) }, { k: 'shine', l: 'Surface', n: 'And the surface?', t: 'one', c: 'three', o: O('Matt|Glossy|A mix') }] },
  { id: 'tex', ch: 'Taste', live: 1, h: 'Which *materials* do you like?', p: 'Pick up to four and watch the room. You’ll finalise them on your mood board.', g: [{ k: 'tex', l: 'Materials', t: 'pick', max: 4, c: 'tex', o: TEXSHOW.map((i, n) => ({ i, t: TEX[i][0], s: TEX[i][5], out: n > 11 })) }] },
  { id: 'light', ch: 'Taste', live: 1, auto: 1, on: c => c.sc != 1, h: c => biz(c) ? 'What kind of *light*?' : 'How do you like your *evenings*?', p: 'We plan lights and switches around this.', g: [{ k: 'light', l: 'Lighting', t: 'one', c: 'one', o: c => biz(c) ? O('Warm and cosy~Soft yellow light|Bright and clear~White light, every corner lit|Changes through the day~Bright for work, softer later') : O('Warm and cosy~Soft yellow light|Bright and clear~White light, every corner lit|Changes with the mood~Bright for work, dim for dinner') }] },
  { id: 'avoid', ch: 'Taste', h: 'What should we *never* do?', p: 'Tap everything you dislike.', g: [{ k: 'avoid', l: 'Never', t: 'multi', c: 'never', x: 10, o: O('Glossy surfaces|Dark walls|Loud colours|Open shelves|Heavy false ceiling|Wallpaper|Too many spotlights|Carved details|Low furniture|Visible handles|Nothing, surprise us') }] },
  { id: 'family', ch: 'Family', only: 'h', h: 'Who are we *designing* for?', p: 'Everyone who will use the home.', g: [{ k: 'adults', l: 'Adults', t: 'num' }, { k: 'kids', l: 'Children', t: 'num' }, { k: 'elders', l: 'Parents or elders', t: 'num' }, { k: 'ages', l: 'Children’s ages', n: 'How old are the children?', t: 'multi', if: a => a.kids > 0, o: O('Under 5|5 to 10|11 to 15|16 and above') }, { k: 'stay', l: 'Parents or elders', n: 'Do the elders live with you?', t: 'one', if: a => a.elders > 0, o: O('Live with us|Visit often') }, { k: 'also', l: 'Also at home', n: 'Is any of this true?', t: 'multi', o: O('We have pets|Someone works from home|Guests stay over often|House help comes daily') }] },
  { id: 'team', ch: 'People', only: 'b', h: 'Who *uses* the space?', p: 'So we plan for real numbers.', g: [{ k: 'size', l: 'Team', n: 'How many people work here?', t: 'one', o: O('1 to 5|6 to 15|16 to 30|More than 30') }, { k: 'vis', l: 'Visitors', n: 'Who visits?', t: 'multi', o: O('Clients by appointment|Walk-in customers|Vendors|Families with children|Almost nobody') }, { k: 'hrs', l: 'Hours', n: 'When is it used?', t: 'one', c: 'three', o: O('Daytime|Day and evening|Round the clock') }] },
  { id: 'prior', ch: 'Family', only: 'h', h: 'What matters *most*?', p: 'Pick three, most important first.', g: [{ k: 'prior', l: 'Matters most', t: 'pick', max: 3, o: O('How it looks|Lots of storage|Easy to clean|Lasts for years|Comfort|Safe for kids and elders|Moving in on time') }] },
  { id: 'priorb', ch: 'People', only: 'b', h: 'What matters *most*?', p: 'Pick three, most important first.', g: [{ k: 'priorb', l: 'Matters most', t: 'pick', max: 3, o: O('A strong first impression|Lots of storage|Easy to clean|Lasts for years|Comfort for the team|Room to grow|Opening on time') }] },
  { id: 'store', ch: 'Family', only: 'h', h: 'What needs a *place*?', p: 'Tap what you have a lot of.', g: [{ k: 'store', l: 'Storage for', t: 'multi', o: O('Sarees and ethnic wear|Shoes|Books|Toys|Kitchen appliances|Suitcases|Festival decor|Extra bedding|Files and documents|Sports or gym gear') }] },
  { id: 'storeb', ch: 'People', only: 'b', h: 'What needs a *place*?', p: 'Tap what you have a lot of.', g: [{ k: 'storeb', l: 'Storage for', t: 'multi', o: O('Files and documents|Samples and products|Stationery|Electronics and servers|Pantry items|Cleaning supplies|Staff bags and helmets|Display pieces|Tools and equipment|Old records') }] },
  { id: 'rooms', ch: 'Rooms', h: 'One tap for every *room*.', p: 'Two if you can’t choose. What we have planned is under each name.', g: [] },
  { id: 'own', ch: 'Rooms', only: 'h', h: 'What is *coming* with you?', p: 'Things you own or will buy. We draw the exact space for each.', g: [{ k: 'own', l: 'Bringing along', t: 'multi', x: 11, o: O('Fridge|Washing machine|Dishwasher|Microwave or oven|Water purifier|TV|Sofa|Dining table|Bed or mattress|AC units|Treadmill or gym|Nothing, all new') }] },
  { id: 'ownb', ch: 'Rooms', only: 'b', h: 'What is *coming* with you?', p: 'Things you own or will buy. We draw the exact space for each.', g: [{ k: 'ownb', l: 'Bringing along', t: 'multi', x: 11, o: O('Desks|Chairs|Reception desk|Printers|Fridge|Water cooler|AC units|Display units|Machines or equipment|Signs and branding|Server or network rack|Nothing, all new') }] },
  { id: 'pooja', ch: 'Rooms', auto: 1, only: 'h', h: 'Pooja and *vastu*?', p: 'So we place things right the first time.', g: [{ k: 'pooja', l: 'Pooja space', n: 'Pooja space', t: 'one', c: 'three', o: O('A proper mandir|A small shelf|Not needed') }, { k: 'vastu', l: 'Vastu', n: 'Vastu', t: 'one', c: 'three', o: O('Follow it fully|Where possible|Not needed') }] },
  { id: 'keep', ch: 'Rooms', on: c => c.sc == 2, h: 'What should we *keep*?', p: 'Everything else can change.', g: [{ k: 'keep', l: 'Keep as it is', t: 'multi', x: 9, o: O('Flooring|Kitchen counter|Bathroom tiles|Doors|Windows|Electrical wiring|False ceiling|Wardrobes|Loose furniture|Nothing, change it all') }, { k: 'stayin', l: 'During the work', n: 'Will you stay there during the work?', t: 'one', c: 'three', o: O('Yes|No|For part of it') }] },
  { id: 'spend', ch: 'Budget and dates', on: () => false, h: 'Where should we spend *more*?', p: 'Pick up to three. We save on the rest.', g: [{ k: 'spend', l: 'Spend more on', t: 'pick', max: 3, o: c => biz(c) ? O('Reception|Workspaces|Meeting rooms|Lighting|Furniture that lasts|Branding and signs') : O('Kitchen|Wardrobes|Living room|Bedrooms|Bathrooms|Lighting|Sofa and soft furnishing|Doors and hardware') }] },
  { id: 'move', ch: 'Budget and dates', auto: 1, on: () => false, h: c => biz(c) ? 'When do you want to *open*?' : 'When do you want to *move* in?', p: 'A rough idea is enough.', g: [{ k: 'move', l: 'Ready by', t: 'one', c: 'one', o: O('As soon as possible|In 2 to 3 months|In 4 to 6 months|No hurry, do it well') }] },
  { id: 'refs', ch: 'References', h: c => c.who == 1 || c.who == 2 ? 'Show us what you’ve *saved*.' : 'Show us what you’ve *saved*.', p: c => biz(c) ? 'Screenshots, Pinterest, Instagram, a place you visited. Which rooms do you have pictures for?' : 'Screenshots, Pinterest, Instagram, a friend’s home. Which rooms do you have pictures for?', g: [] },
  { id: 'work', ch: 'Working together', h: 'How shall we *work* together?', p: 'Last one.', g: [{ k: 'yes', l: 'Final decision', n: 'Who gives the final yes?', t: 'one', c: 'three', o: c => yesOpts[c.who] }, { k: 'time', l: 'Best time to talk', n: 'Best time to talk?', t: 'one', o: O('Mornings|Afternoons|Evenings|Weekends') }, { k: 'date', l: 'Date to plan around', n: 'Is there a date to plan around?', t: 'one', o: c => O('No fixed date|Yes, ' + (c.who == 0 ? 'I’ll' : 'we’ll') + ' share it in the group') }] }
];
/* stages: id, name, what to hold it against. The first three are mood boards that get finalised. */
const STAGE = [['Colour palettes', ['temp', 'pal']], ['Materials and textures', ['wood', 'shine', 'tex']], ['Lighting mood', ['light']], ['Working drawings', ['store', 'storeb', 'vastu']], ['Site work', ['avoid']], ['Handover', ['prior', 'priorb']], ['Removal and civil work', ['keep']], ['Factory work', ['store', 'storeb']], ['Installation', ['avoid']], ['Final drawing set', ['prior', 'priorb']]];
const STAGESET = [[0, 1, 2, 3, 4, 5], [0, 1, 3, 7, 8, 5], [0, 1, 2, 3, 6, 4, 5], [0, 1, 2, 3, 9]];

/* ---------- small tools ---------- */
const biz = c => TYPES[c.ty][1] == 'b';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const em = s => esc(s).replace(/\*(.+?)\*/, '<em>$1</em>').replace(/\*/g, '');
const str = (x, n) => x == null || typeof x == 'object' ? '' : String(x).replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '').slice(0, n);
const int = (x, lo, hi, d) => Number.isInteger(x) && x >= lo && x <= hi ? x : d;
const low = t => /^.[A-Z]/.test(t) ? t : t[0].toLowerCase() + t.slice(1);
const today = () => { const d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5); };
const day = n => new Date(Date.UTC(2026, 0, 1 + n)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const pack = t => btoa(Array.from(new TextEncoder().encode(t), c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
const owns = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const b36 = (n, w) => Math.max(0, n | 0).toString(36).padStart(w, '0').slice(-w);
const minutes = () => Math.floor((Date.now() - Date.UTC(2026, 0, 1)) / 6e4);
const newId = () => { const a = new Uint8Array(6); crypto.getRandomValues(a); return Array.from(a, x => (x % 36).toString(36)).join(''); };
const shortName = (n, who) => { if (who == 3) return n.slice(0, 40).trim(); const w = n.replace(/[.,]/g, ' ').trim().split(/\s+/); return w[w.length - 1] || ''; };

/* ---------- a client's set-up ---------- */
const usualRooms = (ty, sc) => TYPES[ty][2].split(' ').filter(k => sc != 1 || !['bat', 'bal', 'ter'].includes(k)).map((k, u) => ({ u, k, m: 0, n: '', p: '', off: [], add: [], ex: [] }));
const blank = () => ({ id: newId(), v: minutes(), n: '', s: '', who: 1, job: '', ty: 2, tl: '', ar: 0, un: 0, loc: '', sc: 0, w: 0, rooms: usualRooms(2, 0), q: {}, cq: [], pals: [], stOff: [], stAdd: [], msg: '', by: '', ph: '' });
/* short form for the link: leaves out everything that is at its usual value */
const trim = a => { while (a.length && (!a[a.length - 1] || (Array.isArray(a[a.length - 1]) && !a[a.length - 1].length))) a.pop(); return a.map(x => Array.isArray(x) && !x.length ? 0 : x || (x === 0 ? 0 : '') || 0); };
const compact = c => {
  const o = { i: c.id, v: c.v, n: c.n }, put = (k, v, d) => { if (v !== d && v !== '' && !(Array.isArray(v) && !v.length)) o[k] = v; };
  if (c.s != shortName(c.n, c.who)) put('s', c.s, ''); put('w', c.who, 1); put('j', c.job, ''); put('t', c.ty, 2); put('l', c.tl, ''); put('a', c.ar, 0); put('u', c.un, 0); put('o', c.loc, ''); put('c', c.sc, 0); put('h', c.w, 0);
  const rows = c.rooms.map(r => trim([r.u, r.k, r.m, r.n, r.p, r.off, r.add, r.ex])); if (JSON.stringify(rows) != JSON.stringify(usualRooms(c.ty, c.sc).map(r => trim([r.u, r.k])))) o.r = rows;
  const q = {}; for (const [id, x] of Object.entries(c.q)) { const y = {}; if (x.on != null) y.y = x.on ? 1 : 0; if (x.h) y.h = x.h; if (x.p) y.p = x.p; const g = {}; for (const [k, z] of Object.entries(x.o || {})) if ((z.off && z.off.length) || (z.add && z.add.length)) g[k] = [z.off || [], z.add || []]; if (Object.keys(g).length) y.o = g; if (Object.keys(y).length) q[id] = y; } if (Object.keys(q).length) o.q = q;
  put('x', c.cq.map(x => [x.u, x.t == 'multi' ? 1 : 0, x.h, x.p, x.o]), []); put('p', c.pals, []); if (c.stOff.length || c.stAdd.length) o.g = [c.stOff, c.stAdd]; put('m', c.msg, ''); put('b', c.by, ''); put('f', c.ph, '');
  return o;
};
/* long form. Links can be edited by anyone, so every value is checked. */
const ints = (a, hi) => Array.isArray(a) ? a.filter(x => Number.isInteger(x) && x >= 0 && x <= hi).slice(0, 40) : [];
const pairs = (a, n) => Array.isArray(a) ? a.filter(x => Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= 20 && x[0] < 60).map(x => [x[0], str(x[1], n)]).slice(0, 20) : [];
const expand = o => {
  if (!o || typeof o != 'object' || !/^[a-z0-9]{2,12}$/.test(o.i)) return null;
  const c = blank(); c.id = o.i; c.v = int(o.v, 0, 1e9, 0); c.n = str(o.n, 80); c.who = int(o.w, 0, 3, 1); c.s = str(o.s, 40) || shortName(c.n, c.who); c.job = str(o.j, 40); c.ty = int(o.t, 0, TYPES.length - 1, 2); c.tl = str(o.l, 40); c.ar = typeof o.a == 'number' && o.a > 0 && o.a < 1e7 ? o.a : 0; c.un = int(o.u, 0, 1, 0); c.loc = str(o.o, 80); c.sc = int(o.c, 0, 3, 0); c.w = int(o.h, 0, 1023, 0);
  c.rooms = Array.isArray(o.r) ? o.r.filter(r => Array.isArray(r) && Number.isInteger(r[0]) && r[0] >= 0 && r[0] < 60 && owns(ROOM, r[1])).slice(0, 24).map(r => ({ u: r[0], k: r[1], m: int(r[2], 0, 65535, 0), n: str(r[3] || '', 40), p: str(r[4] || '', 80), off: ints(r[5], 59), add: pairs(r[6], 40), ex: Array.isArray(r[7]) ? r[7].map(x => str(x, 40)).filter(Boolean).slice(0, 12) : [] })) : usualRooms(c.ty, c.sc);
  c.rooms = c.rooms.filter((r, i) => c.rooms.findIndex(x => x.u == r.u) == i);
  if (o.q && typeof o.q == 'object') for (const d of QS) { const x = owns(o.q, d.id) && o.q[d.id]; if (!x) continue; const y = { o: {} }; if (x.y === 0 || x.y === 1) y.on = !!x.y; y.h = str(x.h, 90); y.p = str(x.p, 160); if (x.o && typeof x.o == 'object') for (const g of d.g) if (owns(x.o, g.k) && Array.isArray(x.o[g.k])) y.o[g.k] = { off: ints(x.o[g.k][0], 59), add: pairs(x.o[g.k][1], 40) }; c.q[d.id] = y; }
  c.cq = Array.isArray(o.x) ? o.x.filter(x => Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= 0 && x[0] < 60).slice(0, 12).map(x => ({ u: x[0], t: x[1] ? 'multi' : 'one', h: str(x[2], 90), p: str(x[3] || '', 160), o: pairs(x[4], 60) })) : [];
  c.pals = Array.isArray(o.p) ? o.p.filter(x => Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= 20 && x[0] < 60 && Array.isArray(x[3]) && x[3].length == 5 && x[3].every(h => /^#[0-9a-f]{6}$/i.test(h))).slice(0, 12).map(x => [x[0], str(x[1], 40), int(x[2], 0, 2, 2), x[3]]) : [];
  if (Array.isArray(o.g)) { c.stOff = ints(o.g[0], 59); c.stAdd = pairs(o.g[1], 40); } c.msg = str(o.m, 900); c.by = str(o.b, 60); c.ph = str(o.f, 30);
  return c;
};

/* ---------- the questionnaire for one set-up ---------- */
const make = (c, first) => {
  const b = biz(c), place = b ? NOUN[c.ty] : 'home', label = c.tl || (c.ty == 11 ? 'home' : c.ty == 12 ? 'space' : TYPES[c.ty][0]), inline = /^\d/.test(label) ? label : low(label), by = c.by || STUDIO.by, ph = c.ph || STUDIO.ph, name = c.n || (b ? 'your business' : 'your family');
  const tied = c.n.length < 24 ? c.n.replace(/ /g, '\u00A0') : c.n;
  const w = x => (typeof x == 'function' ? x(c) : x), tok = s => w(s).replace(/\{place\}/g, place);
  const opts = (std, z) => [...w(std).map(o => ({ ...o, off: !!o.out != !!(z && z.off.includes(o.i)) })), ...(z ? z.add.filter(x => x[1]).map(([i, t]) => ({ i, t, s: '', off: z.off.includes(i) })) : [])];
  const rooms = c.rooms.map(r => { const K = ROOM[r.k]; return { u: r.u, k: r.k, name: r.n || K.t, items: [...K.i.filter((_, i) => r.m >> i & 1), ...r.ex], prompt: r.p || K.p, o: opts(K.o, r) }; });
  const pals = {}; PAL.forEach((p, i) => pals[i] = { p, g: i >> 2 }); c.pals.forEach(([i, n, g, h]) => pals[i] = { p: [n || 'Studio palette', h[0], h[1], h[2], h[3], h[3], h[4], h[2], h[0]], g });
  const whole = WHOLE.filter((_, i) => c.w >> i & 1);
  const shown = [];
  for (const d of QS) {
    const z = c.q[d.id] || { o: {} }, on = z.on != null ? z.on : d.on ? d.on(c) : true;
    if (d.only && d.only != (b ? 'b' : 'h')) continue;
    const q = { id: d.id, ch: d.ch, live: d.live, auto: d.auto, h: z.h || tok(d.h), p: z.p || tok(d.p), on, g: d.g.map(g => ({ ...g, o: g.o && opts(g.o, (z.o || {})[g.k]) })) };
    if (first && d.id == 'tex') { q.g[0].max = 3; q.g[0].o = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ i, t: TEX[i][0], s: '', off: false })); }
    if (d.id == 'pal') { const extra = c.pals.map(([i, n]) => ({ i, t: n || 'Studio palette', s: '', off: false })); q.g[0].o.push(...extra); }
    if (d.id == 'rooms') { q.g = rooms.map(r => ({ k: 'r' + r.u, l: r.name, n: r.name, s: (r.items.length ? r.items[0] + r.items.slice(1).map(x => ', ' + low(x)).join('') + '. ' : '') + r.prompt, t: 'pick', max: 2, o: r.o })); if (!rooms.length) q.on = false; if (!z.p && whole.length) q.p += ' Across the ' + place + ': ' + whole.map(low).join(', ') + '.'; }
    if (d.id == 'refs') q.g = [{ k: 'refs', l: 'Pictures for', t: 'multi', x: 61, o: [...rooms.map(r => ({ i: r.u, t: r.name, s: '' })), { i: 60, t: 'The whole ' + place, s: '' }, { i: 61, t: 'None yet', s: '' }] }, { k: 'love', l: 'What you love in them', n: 'What do you love in them?', t: 'multi', if: a => (a.refs || []).some(i => i != 61), o: opts(O('Colours|Furniture|Lighting|Storage ideas|Ceiling|Wall design|The overall mood'), (z.o || {}).love) }];
    if (d.id == 'refs') for (const x of c.cq) if (x.h && x.o.filter(y => y[1]).length) shown.push({ id: 'c' + x.u, ch: 'A little more', h: x.h, p: x.p || (x.t == 'multi' ? 'Tap all that apply.' : 'Pick one.'), on: true, auto: x.t == 'one', g: [{ k: 'c' + x.u, l: x.h.replace(/\*/g, ''), t: x.t, o: x.o.filter(y => y[1]).map(([i, t]) => ({ i, t, s: '' })) }] });
    shown.push(q);
  }
  const Q = shown.filter(q => q.on), G = Q.flatMap(q => q.g), N = Q.length, find = k => G.find(g => g.k == k);
  const stages = [...STAGESET[c.sc].map(u => ({ u, t: STAGE[u][0], ks: STAGE[u][1].filter(k => find(k)), final: u < 3 })).filter(s => s.ks.length || s.u > 2), ...c.stAdd.filter(x => x[1]).map(([u, t]) => ({ u, t, ks: [], final: false }))].filter(s => !c.stOff.includes(s.u)).slice(0, 14);
  /* words */
  const vis = (g, a) => !g.if || g.if(a);
  const val = (g, a) => { if (!g) return ''; const v = a[g.k]; if (!vis(g, a)) return ''; if (g.t == 'num') return v ? String(v) : ''; if (v == null || (Array.isArray(v) && !v.length)) return ''; return (Array.isArray(v) ? v : [v]).map(i => { const o = g.o.find(x => x.i === i); return o && o.t; }).filter(Boolean).join(', '); };
  const people = a => [['adults', 'adult', 'adults'], ['kids', 'child', 'children'], ['elders', 'elder', 'elders']].filter(([k]) => a[k] && find(k)).map(([k, o, m]) => a[k] + ' ' + (a[k] == 1 ? o : m)).join(', ');
  const rows = (q, a) => { const r = []; if (q.id == 'family') { const p = people(a); if (p) r.push(['Living here', p]); } for (const g of q.g) { if (g.t == 'num') continue; const v = val(g, a); if (v) r.push([g.l, v]); } return r; };
  const diff = (x, y) => { const out = []; if (people(x) != people(y)) out.push('People: ' + (people(x) || 'not set') + ' to ' + (people(y) || 'not set')); for (const g of G) { if (g.t == 'num') continue; const p = val(g, x), n = val(g, y); if (p != n) out.push(g.l + ': ' + (p || 'not set') + ' to ' + (n || 'not set')); } return out; };
  const vdiff = (p, h) => [...diff(p.a, h.a), ...stages.flatMap(s => { const was = p.x.includes(s.u), is = h.x.includes(s.u); return was == is ? [] : [s.t + (is ? (s.final ? ' marked final' : ' approved') : ' opened again')]; }), ...(p.w != h.w ? ['Note updated'] : [])];
  const inRooms = (...n) => rooms.filter(r => r.items.some(i => n.includes(i))).map(r => r.name), at = l => l.length ? ' (' + l.join(', ') + ')' : '';
  const talk = a => {
    const t = [], av = a.avoid || [], f = a.feel || [], own = a.own || [], ownb = a.ownb || [], wp = inRooms('Wallpaper'), bs = inRooms('Bookshelf', 'Wall shelves', 'Display shelf'), so = inRooms('Sofa', 'Sofa seating'), dt = inRooms('Dining table'), dark = rooms.some(r => ['mas', 'bed', 'par', 'gue'].includes(r.k) && ['mas', 'bed'].includes(r.k) && (a['r' + r.u] || []).includes(3));
    if (av.includes(0) && a.shine > 0) t.push('You like some gloss, and glossy surfaces are on your never list. Which surfaces can shine?');
    if (av.includes(1) && (f.includes(5) || dark)) t.push('You like a dark, rich look but no dark walls. We could keep the dark for furniture.');
    if (av.includes(7) && (f.includes(2) || f.includes(3))) t.push('Your style often uses carving, and you don’t want it. How plain should it be?');
    if (av.includes(5) && (a.tex || []).includes(9)) t.push('You picked wallpaper as a material, and it is on your never list. Shall we leave it out?');
    if (av.includes(7) && (a.tex || []).includes(13)) t.push('You like jaali, and carved details are on your never list. A simple, straight-line jaali could work.');
    if (av.includes(3) && bs.length) t.push('Shelves are planned' + at(bs) + '. Open, or behind shutters?');
    if (av.includes(4) && c.w & 1) t.push('A false ceiling is planned. Let’s agree how simple it should be.');
    if (av.includes(5) && wp.length && !(a.tex || []).includes(9)) t.push('Wallpaper is planned' + at(wp) + '. What would you like there instead?');
    if (own.includes(6) && so.length) t.push('You are bringing a sofa, and a new one is planned' + at(so) + '. Which one stays?');
    if (own.includes(7) && dt.length) t.push('You are bringing a dining table, and a new one is planned. Which one stays?');
    if (own.includes(8)) t.push('Please share your mattress size, so the beds match it.');
    const sz = [...own.filter(i => ![6, 7, 8, 11].includes(i)).map(i => [find('own'), i]), ...ownb.filter(i => i != 11).map(i => [find('ownb'), i])].map(([g, i]) => { const o = g && g.o.find(x => x.i == i); return o && o.t; }).filter(Boolean); if (sz.length) t.push('Please share the size or model of: ' + sz.join(', ') + '.');
    if (a.pooja === 0 || a.pooja === 1) t.push('Which wall or corner should the pooja space take?');
    if (a.vastu === 0) t.push('Please share your vastu notes before we fix the beds, stove and mandir.');
    if (a.stayin === 0 || a.stayin === 2) t.push('You’ll be staying during the work. Which rooms should we finish first?');
    if (a.date === 1) t.push('Please share the date you have in mind.');
    return t;
  };
  /* for the studio only: answers that don't fit the plan yet */
  const gaps = a => {
    const t = [], has = k => rooms.some(r => k.includes(r.k)), also = a.also || [];
    if (b) { if ((a.vis || []).includes(1) && !has(['wai', 'rec', 'dis', 'sea'])) t.push('They get walk-in customers, and there is no waiting or reception area in the room list.'); if ((a.storeb || []).includes(3)) t.push('They need space for servers or electronics. Plan ventilation and power for it.'); }
    else {
      if ((a.pooja === 0 || a.pooja === 1) && !inRooms('Mandir unit').length) t.push('They want a pooja space, and no mandir is in the planned items.');
      if (a.kids > 0 && !has(['kid'])) t.push('They have children, and there is no kids’ bedroom in the room list.');
      if (a.elders > 0 && a.stay === 0 && !has(['par', 'gue'])) t.push('Elders live with them, and there is no parents’ or guest bedroom in the room list.');
      if (also.includes(1) && !inRooms('Study table').length) t.push('Someone works from home, and no study table is planned.');
      if (also.includes(0)) t.push('They have pets. Suggest scratch-proof laminates and washable fabrics.');
      if ((a.store || []).includes(1) && !inRooms('Shoe rack').length) t.push('They need space for shoes, and no shoe rack is planned.');
      if ((a.store || []).includes(2) && !inRooms('Bookshelf').length) t.push('They have a lot of books, and no bookshelf is planned.');
      if ((a.prior || [])[0] === 6) t.push('Moving in on time matters most to them. Share a dated plan early.');
    }
    const plan = { 1: ['Fluted panels'], 8: ['Fluted glass shutters'], 9: ['Wallpaper'], 10: ['Gypsum wall design'], 11: ['Headboard'], 4: ['New counter', 'Marble top'] }, miss = (a.tex || []).filter(i => TEX[i] && i != 2 && i != 3 && !(plan[i] && inRooms(...plan[i]).length)).map(i => low(TEX[i][0]));
    if (miss.length) t.push('They like ' + miss.join(', ') + '. Not in the planned items yet, so check the quotation.');
    if (!(a.refs || []).length || (a.refs || []).includes(61)) t.push('No reference pictures yet. Ask for two or three, or show them some.');
    return t;
  };
  /* answers code: mixed-radix number for each version */
  const radix = g => g.t == 'num' ? [10] : g.t == 'one' ? [g.o.length + 1] : g.t == 'pick' ? Array(g.max).fill(g.o.length + 1) : [2 ** g.o.length], LEN = Math.max(1, (G.flatMap(radix).reduce((n, x) => n * BigInt(x), 1n) - 1n).toString(36).length);
  const enc = a => G.flatMap(g => { const v = a[g.k], pos = i => g.o.findIndex(o => o.i === i); const u = Array.isArray(v) ? v.map(pos).filter(p => p >= 0) : []; return radix(g).map((x, i) => [x, g.t == 'num' ? Math.min(9, v || 0) : g.t == 'one' ? (v == null ? 0 : pos(v) + 1) : g.t == 'pick' ? (u[i] != null ? u[i] + 1 : 0) : u.reduce((m, j) => m + 2 ** j, 0)]); }).reduce((n, [x, v]) => n * BigInt(x) + BigInt(v), 0n).toString(36).padStart(LEN, '0');
  const dec = s => { let n = 0n; for (const x of s) n = n * 36n + BigInt(parseInt(x, 36)); const a = {}; for (const g of [...G].reverse()) { const v = radix(g).reverse().map(x => { const d = Number(n % BigInt(x)); n /= BigInt(x); return d; }).reverse(); if (g.t == 'num') { if (v[0]) a[g.k] = v[0]; } else if (g.t == 'one') { if (v[0]) a[g.k] = g.o[v[0] - 1].i; } else { const l = g.t == 'pick' ? [...new Set(v.filter(Boolean).map(x => g.o[x - 1].i))] : g.o.filter((_, i) => Math.floor(v[0] / 2 ** i) % 2).map(o => o.i); if (l.length) a[g.k] = l; } } return a; };
  const mask = h => h.x.reduce((m, u) => { const p = stages.findIndex(s => s.u == u); return p < 0 ? m : m | 1 << p; }, 0) | (h.w ? 16384 : 0);
  const same = (h, k) => h && k && h.d == k.d && enc(h.a) == enc(k.a) && mask(h) == mask(k);
  const code = S => { const cut = Math.max(0, S.hist.length - 12), note = (S.note || '').trim(); return b36(cut, 1) + stages.map(s => b36(S.st[s.u] || 0, 3)).join('') + S.hist.slice(cut).map(h => '-' + b36(h.d, 3) + b36(mask(h), 3) + enc(h.a)).join('') + (note ? '~' + pack(note) : ''); };
  const decode = t => {
    const m = String(t).match(new RegExp('^([0-9a-z])([0-9a-z]{' + stages.length * 3 + '})((?:-[0-9a-z]{' + (LEN + 6) + '})+)(?:~([\\w-]+))?$')); if (!m) return null;
    const st = {}; stages.forEach((s, i) => { const n = parseInt(m[2].substr(i * 3, 3), 36); if (n) st[s.u] = n; });
    const list = m[3].slice(1).split('-').map(x => { const k = parseInt(x.slice(3, 6), 36); return { d: parseInt(x.slice(0, 3), 36), x: stages.filter((_, i) => k >> i & 1).map(s => s.u), w: k >> 14 & 1, a: dec(x.slice(6)) }; });
    const hist = [...Array.from({ length: parseInt(m[1], 36) }, () => ({ ...list[0], gap: 1 })), ...list]; let note = ''; try { note = m[4] ? str(unpack(m[4]), 400) : ''; } catch (e) { }
    return { a: JSON.parse(JSON.stringify(hist[hist.length - 1].a)), note, noteSent: note, hist, st };
  };
  const both = c.who == 1 ? 'both ' : c.who == 2 ? 'all ' : '', happy = c.who == 1 ? 'When you are both happy' : c.who == 2 ? 'When everyone is happy' : 'When you are happy';
  const mins = Math.max(2, Math.round(N / 3.6));
  const welcome = c.msg ? c.msg.split(/\n\s*\n|\n/).map(s => s.trim()).filter(Boolean) : [
    ['Thank you for choosing Airavarta to design your ' + inline + '.', 'Thank you for choosing Airavarta for the furniture in your ' + inline + '.', 'Thank you for choosing Airavarta to renovate your ' + inline + '.', 'Thank you for choosing Airavarta to design your ' + inline + '.'][c.sc] + (b ? ' Before we draw a single line, we want to know how it should work for you.' : ' Before we draw a single line, we want to know how you’d ' + both + 'like to live in it.'),
    (c.who == 1 || c.who == 2 ? 'Sit with this together and tap whatever feels right.' : 'Take a quiet few minutes and tap whatever feels right.') + ' The room changes as you go, and your answers become the start of your mood boards. Nothing is final yet.'];
  const props = [label, c.ar ? c.ar + (c.un ? ' sq m' : ' sq ft') + ' carpet' : '', c.loc].filter(Boolean).join(', ');
  return { c, b, place, label, inline, name, by, ph, rooms, pals, whole, all: shown, Q, G, N, find, stages, vis, val, people, rows, diff, vdiff, talk, gaps, enc, code, decode, same, welcome, happy, mins, props, short: c.s || shortName(c.n, c.who) || 'Client', title: b ? 'Let’s plan your *' + place + '*' + (c.n ? ', ' + tied : '') + '.' : 'Welcome *home*' + (c.n ? ', ' + tied : '') + '.' };
};

/* ---------- links ----------
   Squeezed with a fixed word list to keep them short enough for a WhatsApp message. Never change WORDS: old links need it. A new list needs a new prefix. */
const WORDS = 'Kothrud Wakad Hinjewadi Kharadi Baner Balewadi Aundh Viman Nagar Koregaon Park Hadapsar Pimpri Chinchwad Mumbai Pune Society Apartments Residency Heights Phase Road Dr. Shri. Smt. and family Patil Kulkarni Deshpande Joshi Shah Sharma Design Studio Private Limited Clinic Office Mr. Mrs. "q":{"spend":{"y":1},"move":{"y":1},"tex":{"y":0},"light":{"y":0},"pooja":{"y":0},"own":{"y":0},"store":{"y":0},"avoid":{"y":0},"feel":{"h":"What *","p":"Pick ","o":{"feel":[[],[[20,"]]]}}},"x":[[0,1,"Which *","",[[20,"],[21,"],[22,"],[23,"]]]],"p":[[20,"",0,["#","#","#","#","#"]]],"g":[[],[[20,"]]]],"m":"Thank you for choosing Airavarta ","b":"","f":"+91 ,"un":1,"w":3,"t":7,"s":"","o":"",0,0,0,[],[["]],"r":[[0,"ent",1],[1,"liv",1],[2,"kit",1],[3,"mas",1],[4,"kid",1],[5,"par",1],[6,"gue",1],[6,"bat",1],[7,"bal",1],[8,"stu"],[9,"poo"],[2,"din"],[4,"uti"],[9,"lou"],[12,"ter"]],"h":1,"c":2,"a":1161,"t":1,"o":", Pune","c":1{"i":"","v":505013,"n":"Mr. and Mrs. ","j":"AIR 2612-';
const dict = new TextEncoder().encode(WORDS), squeeze = o => { const b = fflate.deflateSync(new TextEncoder().encode(JSON.stringify(o)), { level: 9, dictionary: dict }); return btoa(Array.from(b, c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const open = t => JSON.parse(new TextDecoder().decode(fflate.inflateSync(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), { dictionary: dict })));
const base = new URL('.', document.currentScript.src).href;
const link = (c, S) => base + '#b2.' + squeeze(compact(c)) + (S && S.hist.length ? '.' + make(c).code(S) : '');
const parse = t => { const m = String(t).match(/b([12])\.([\w-]+)(?:\.([0-9a-z-]+(?:~[\w-]+)?))?/); if (!m) return null; try { const c = expand(open(m[2])); if (!c) return null; return { c, state: m[3] ? make(c, m[1] == '1').decode(m[3]) : null }; } catch (e) { return null; } };
/* the link inside a shared PDF */
const pdfLink = buf => { const t = new TextDecoder('latin1').decode(buf), all = [...t.matchAll(/\/URI\s*\(((?:[^()\\]|\\.)*)\)/g)].map(m => m[1].replace(/\\(.)/g, '$1')); return all.find(u => /#(b[12]\.|avn1-)/.test(u)) || ''; };
/* briefs from the first page made for one client (avn1 links): same questions, older code */
const OLD = [['feel', 'pick', 6, 2], ['temp', 'one', 3], ['pal', 'one', 12], ['wood', 'one', 4], ['shine', 'one', 3], ['tex', 'pick', 8, 3], ['light', 'one', 3], ['avoid', 'multi', 11], ['adults', 'num'], ['kids', 'num'], ['elders', 'num'], ['ages', 'multi', 4], ['stay', 'one', 2], ['also', 'multi', 4], ['prior', 'pick', 7, 3], ['store', 'multi', 10], ...[0, 1, 2, 3, 4, 5, 6].map(i => ['r' + i, 'pick', 4, 2]), ['own', 'multi', 12], ['pooja', 'one', 3], ['vastu', 'one', 3], ['refs', 'multi', 9], ['love', 'multi', 7], ['yes', 'one', 3], ['time', 'one', 4], ['date', 'one', 2]];
const oldRad = ([, t, n, m]) => t == 'num' ? [10] : t == 'one' ? [n + 1] : t == 'pick' ? Array(m).fill(n + 1) : [2 ** n], OLDLEN = (OLD.flatMap(oldRad).reduce((n, x) => n * BigInt(x), 1n) - 1n).toString(36).length;
const oldRefs = a => { if (a.refs) a.refs = a.refs.map(i => i == 7 ? 60 : i == 8 ? 61 : i); return a; };
const oldDec = s => { let n = 0n; for (const x of s) n = n * 36n + BigInt(parseInt(x, 36)); const a = {}; for (const g of [...OLD].reverse()) { const v = oldRad(g).reverse().map(x => { const d = Number(n % BigInt(x)); n /= BigInt(x); return d; }).reverse(); if (g[1] == 'num') { if (v[0]) a[g[0]] = v[0]; } else if (g[1] == 'one') { if (v[0]) a[g[0]] = v[0] - 1; } else { const l = g[1] == 'pick' ? [...new Set(v.filter(Boolean).map(x => x - 1))] : Array.from({ length: g[2] }, (_, i) => i).filter(i => v[0] >> i & 1); if (l.length) a[g[0]] = l; } } return oldRefs(a); };
const legacy = t => {
  const at = w => String(t).match(new RegExp('avn1-([0-9a-z])([0-9a-z]{18})((?:-[0-9a-z]{' + w + '})+)(?:~([\\w-]+))?(?![0-9a-z-])')), five = at(OLDLEN + 5), m = five || at(OLDLEN + 3); if (!m) return null;
  const st = {}; for (let i = 0; i < 6; i++) { const n = parseInt(m[2].substr(i * 3, 3), 36); if (n) st[i] = n; }
  const list = m[3].slice(1).split('-').map(x => { const k = five ? parseInt(x.slice(3, 5), 36) : Object.keys(st).reduce((q, i) => q | 1 << i, 0); return { d: parseInt(x.slice(0, 3), 36), x: [0, 1, 2, 3, 4, 5].filter(i => k >> i & 1), w: k >> 6 & 1, a: oldDec(x.slice(five ? 5 : 3)) }; });
  const hist = [...Array.from({ length: parseInt(m[1], 36) }, () => ({ ...list[0], gap: 1 })), ...list]; let note = ''; try { note = m[4] ? str(unpack(m[4]), 400) : ''; } catch (e) { }
  return { a: JSON.parse(JSON.stringify(hist[hist.length - 1].a)), note, noteSent: note, hist, st };
};
const fromOld = s => { if (!s || !s.a) return null; const st = {}; (Array.isArray(s.st) ? s.st : []).forEach((n, i) => { if (n) st[i] = n; }); const all = Object.keys(st).map(Number), hist = (Array.isArray(s.hist) ? s.hist : []).filter(h => h && typeof h.c == 'string' && h.c.length == OLDLEN).map(h => ({ d: h.d, x: h.x == null ? all : [0, 1, 2, 3, 4, 5].filter(i => h.x >> i & 1), w: h.x >> 6 & 1, a: oldDec(h.c), ...(h.gap ? { gap: 1 } : {}) })); return { a: oldRefs(JSON.parse(JSON.stringify(s.a))), note: str(s.note || '', 400), noteSent: str(s.noteSent || '', 400), hist, st, at: int(s.at, -1, 99, -1) }; };
return { fromOld, TEXSHOW, STUDIO, TYPES, SCOPES, WHO, ROOM, WHOLE, PAL, TMP, WOODS, TEX, QS, STAGE, STAGESET, biz, squeeze, open, esc, em, str, low, today, day, pack, unpack, minutes, newId, shortName, usualRooms, blank, compact, expand, make, link, parse, pdfLink, legacy, base };
})();
