import { FEATURES } from "./features";
// Ready-made invitation templates. Each one is a starting design (tradition, language,
// colours, crest, frame) plus sample content so it can be opened and looked at live.
import type { EventType, InviteConfig } from "./types";
import { PRESETS } from "./themes";
import { defaultConfig } from "./invite-config";
import { fromLocalInput } from "./format";
import { OCCASION_TEMPLATES } from "./occasion-templates";
import { ANDHRA_TEMPLATES } from "./andhra-templates";

export type Template = {
  key: string;
  name: string; // "Jasmine Courtyard"
  blurb: string;
  caption: string; // "Pellikuthuru · Illustrated envelope"
  group: "wedding" | "engagement" | "housewarming" | "birthday" | "corporate" | "celebration";
  type: EventType;
  surprise?: boolean;
  tradition: string;
  state?: string;
  language: string;
  timezone: string;
  preset: string; // key into PRESETS
  fonts?: InviteConfig["theme"]["fonts"];
  crest: string;
  headline?: string; // "invite you to the baptism of"
  eyebrow?: string;
  scheduleTitles?: string[]; // the ceremonies this template starts with
  storyLabel?: string;
  wishBook?: boolean;
  frame: boolean;
  photo?: "none" | "blue-gold" | "green-leaves" | "pink-roses" | "white-paper" | "botanical-paper";
  layout?: "invitation" | "website";
  opening?: InviteConfig["theme"]["opening"];
  openingArt?: InviteConfig["theme"]["openingArt"];
  artworkUrl?: string; // uploaded artwork for admin-made templates, used in place of openingArt
  titleStyle?: "default" | "stacked";
  watercolor?: "none" | "aqua" | "rose" | "lilac" | "sage" | "gold";
  bigAmpersand?: boolean;
  scene?: "none" | "moonlight" | "sunrise-journey" | "golden-hour" | "garden-day" | "ocean-dusk";
  background?: "flat" | "mist" | "blush" | "dusk" | "sage";
  dateStyle?: "stacked" | "split" | "numeric" | "formal";
  ornament: "none" | "floral" | "mandala" | "leaves" | "rings" | "paisley" | "garland" | "lanterns" | "arch" | "garden" | "wildflower";
  sample: {
    name1: string;
    name2: string;
    subline?: string;
    eyebrow?: string;
    city: string;
    venue: string;
    address: string;
    story: string;
    date: string; // yyyy-mm-dd
    tickets?: boolean;
    scheduleVenues?: string[];
    eventTimes?: [dayOffset: number, start: string, end: string][];
    singleEventTime?: [start: string, end: string];
    directions?: string;
    alternateLanguage?: InviteConfig["extras"]["alternateLanguage"];
    extras?: Partial<Pick<InviteConfig["extras"], "chapters" | "hotels" | "travel">>;
    credits?: InviteConfig["credits"];
    nameTranslit?: string; // a romanized/translated version of the names, shown small under the big display names
    dateTranslit?: string; // a translated date line, shown small under the localized date
    tagline?: string; // a short closing line after the photos, before RSVP
    signature?: string; // "With love, Anna & Joseph"
    scheduleTitles?: string[]; // overrides each ceremony's title with the native script, matched by index
    scheduleSubs?: string[]; // a translated title per ceremony, shown small underneath, matched by index
  };
};

export const TEMPLATES: Template[] = [
  {
    key: "telugu-mandapam",
    name: "Kalyana Patrika",
    blurb: "An illustrated mandapam envelope and a Telugu wedding schedule, from family blessings to the reception.",
    caption: "Telugu wedding · Mandapam opening",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-telugu",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "kasavu",
    fonts: "schola-geist",
    opening: "mandapam",
    crest: "",
    frame: true,
    ornament: "garden",
    dateStyle: "formal",
    sample: {
      alternateLanguage: {
        language: "te",
        name1: "నిఖిల్",
        name2: "స్రావ్య",
        eyebrow: "పెద్దల ఆశీర్వాదంతో",
        headline: "మా వివాహ వేడుకకు మిమ్మల్ని ఆహ్వానిస్తున్నాము",
        schedule: { "pelli-preparations": "పెళ్లికూతురు, పెళ్లికొడుకు", muhurtham: "ముహూర్తం", reception: "విందు" },
      },
      name1: "Nikhil",
      name2: "Sravya",
      city: "Hyderabad",
      venue: "Mandara Convention",
      address: "Gandipet, Hyderabad",
      story: "Our families are coming together in Hyderabad for a weekend of wedding traditions, food, and time with the people we love. We would be delighted to have you there.",
      date: "2027-02-28",
      credits: [
        { label: "Bride’s family", value: "Padma & Srinivas Rao" },
        { label: "Groom’s family", value: "Uma & Sudhakar Reddy" },
      ],
      tagline: "Come celebrate with both our families.",
      signature: "With love, Nikhil & Sravya",
    },
  },
  {
    key: "jasmine-courtyard",
    name: "Jasmine Courtyard",
    blurb: "A sunlit courtyard with jasmine and a hand-drawn muggu for a Pellikuthuru or Pellikoduku ceremony.",
    caption: "Pellikuthuru · Illustrated envelope",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-telugu",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "kasavu",
    crest: "",
    headline: "Join us for the Pellikuthuru ceremony",
    eyebrow: "Pellikuthuru",
    scheduleTitles: ["Pellikuthuru"],
    opening: "mandapam",
    openingArt: "jasmine",
    frame: false,
    ornament: "none",
    sample: {
      name1: "Ananya", name2: "", city: "Vijayawada", venue: "Rao Family Courtyard",
      address: "Patamata, Vijayawada", date: "2027-03-13",
      story: "Join our family for Ananya’s Pellikuthuru ceremony, followed by lunch in the courtyard.",
    },
  },
  {
    key: "indigo-brass",
    name: "Indigo & Brass",
    blurb: "Indigo paper and warm brass lamps for an evening wedding reception.",
    caption: "Reception · Illustrated envelope",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-telugu",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "nightsky",
    crest: "",
    headline: "invite you to their wedding reception",
    eyebrow: "Wedding reception",
    scheduleTitles: ["Reception"],
    opening: "mandapam",
    openingArt: "indigo",
    frame: false,
    ornament: "none",
    sample: {
      name1: "Karthik", name2: "Meghana", city: "Hyderabad", venue: "Mandara Convention",
      address: "Gandipet, Hyderabad", date: "2027-04-10", singleEventTime: ["19:00", "22:00"],
      story: "We’d love to celebrate our wedding with you over dinner in Hyderabad.",
    },
  },
  {
    key: "wedding-weekend",
    name: "Wedding Weekend",
    blurb: "Ivory and oxblood stationery for a three-event Telugu wedding.",
    caption: "Telugu wedding weekend · Illustrated envelope",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-telugu",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "terracotta",
    crest: "",
    eyebrow: "Our wedding weekend",
    scheduleTitles: ["Pellikuthuru", "Muhurtham", "Reception"],
    opening: "mandapam",
    openingArt: "weekend",
    frame: false,
    ornament: "none",
    sample: {
      name1: "Aditya", name2: "Sahithi", city: "Hyderabad", venue: "Mandara Convention",
      address: "Gandipet, Hyderabad", date: "2027-05-16",
      scheduleVenues: ["Family home, Jubilee Hills", "Mandara Convention, Gandipet", "Garden Pavilion, Kokapet"],
      story: "From a ceremony at home on Saturday to dinner on Sunday, we’d love to have you with us for our wedding weekend.",
    },
  },
  {
    key: "city-forum",
    name: "City Forum",
    blurb: "Slate blue and fine architectural linework for a conference, launch, or networking event.",
    caption: "Corporate event · Illustrated envelope",
    group: "corporate",
    type: "corporate",
    tradition: "corporate",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "slate",
    crest: "",
    headline: "Join us for a day of talks and conversations",
    eyebrow: "Conference invitation",
    scheduleTitles: ["Registration", "Keynote and talks", "Networking dinner"],
    opening: "mandapam",
    openingArt: "corporate",
    frame: false,
    ornament: "none",
    sample: {
      name1: "Hyderabad Design Forum", name2: "", city: "Hyderabad", venue: "Hyderabad International Convention Centre",
      address: "HITEC City, Hyderabad", date: "2027-06-18", tickets: true,
      story: "A day of talks and conversations with the teams shaping design and technology in Hyderabad.",
    },
  },
  {
    key: "garba-courtyard",
    name: "Garba Under Lights",
    blurb: "Mirror-work borders and a circle of dancers for a Gujarati wedding garba or sangeet.",
    caption: "Gujarati wedding garba · Illustrated envelope",
    group: "wedding",
    type: "wedding",
    tradition: "hindu",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "dusk",
    crest: "",
    headline: "invite you to an evening of garba",
    eyebrow: "Before the wedding",
    scheduleTitles: ["Garba night"],
    opening: "mandapam",
    openingArt: "garba",
    frame: false,
    ornament: "none",
    sample: {
      name1: "Dhruv", name2: "Aarohi", city: "Vadodara", venue: "The Courtyard",
      address: "Sevasi, Vadodara", date: "2027-10-22", singleEventTime: ["19:00", "22:00"],
      story: "Join both our families for garba, dandiya, and dinner under the courtyard lights. Wear something you’ll want to dance in.",
      signature: "With love, Dhruv & Aarohi",
    },
  },
  {
    key: "chettinad-courtyard",
    name: "Chettinad Courtyard",
    blurb: "A quiet Tamil wedding design with carved pillars, brass lamps, and a courtyard kolam.",
    caption: "Tamil wedding · Illustrated envelope",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-tamil",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "kasavu",
    crest: "",
    headline: "invite you to their wedding",
    eyebrow: "With the blessings of our families",
    scheduleTitles: ["Nichayathartham", "Muhurtham", "Wedding lunch"],
    opening: "mandapam",
    openingArt: "chettinad",
    frame: false,
    ornament: "none",
    sample: {
      name1: "Kavin", name2: "Meenakshi", city: "Karaikudi", venue: "The Chettinad Courtyard",
      address: "Kanadukathan, Sivaganga", date: "2027-08-29",
      eventTimes: [[-1, "17:00", "19:00"], [0, "09:30", "11:00"], [0, "12:30", "14:30"]],
      story: "Please join us in Chettinad for our wedding and stay for lunch with both our families.",
      signature: "With love, Kavin & Meenakshi",
    },
  },
  {
    key: "moonlit-jasmine",
    name: "Moonlit Jasmine",
    blurb: "An indigo garden and a fine jaali arch for a nikah invitation.",
    caption: "Nikah · Illustrated envelope",
    group: "wedding",
    type: "wedding",
    tradition: "muslim",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "monsoon",
    crest: "",
    headline: "invite you to join them for their nikah",
    eyebrow: "By the grace of Allah",
    scheduleTitles: ["Nikah and dinner"],
    opening: "mandapam",
    openingArt: "nikah",
    frame: false,
    ornament: "none",
    sample: {
      name1: "Amina", name2: "Yusuf", city: "Lucknow", venue: "The Garden Pavilion",
      address: "Gomti Nagar, Lucknow", date: "2027-11-14",
      singleEventTime: ["17:30", "21:30"],
      story: "Our families would be honoured to have you with us for the nikah. Please stay for dinner in the garden.",
      signature: "With warm wishes, Amina & Yusuf",
    },
  },
  {
    key: "engagement",
    name: "Ivory & Rose",
    blurb: "Bougainvillea and jasmine on warm ivory for an engagement evening.",
    caption: "Engagement · Illustrated envelope",
    group: "engagement",
    type: "engagement",
    tradition: "",
    language: "en",
    opening: "mandapam",
    openingArt: "engagement",
    timezone: "Asia/Kolkata",
    preset: "rose",
    crest: "❀",
    frame: true,
    ornament: "rings",
    sample: { name1: "Sara", name2: "Neil", city: "Bengaluru", venue: "The Leela Palace", address: "Old Airport Road, Bengaluru", story: "He asked, she said yes, and now we would like you there to celebrate.", date: "2027-01-30" },
  },
  {
    key: "birthday",
    name: "Birthday Bunting",
    blurb: "Illustrated bunting, balloons, and a birthday cake on sunny paper.",
    caption: "First birthday · Illustrated envelope",
    group: "birthday",
    type: "birthday",
    tradition: "birthday",
    language: "en",
    opening: "mandapam",
    openingArt: "birthday",
    timezone: "Asia/Kolkata",
    preset: "confetti",
    crest: "✦",
    frame: false,
    ornament: "lanterns",
    sample: {
      name1: "Kiaan",
      name2: "",
      subline: "turns one",
      city: "Kochi",
      venue: "The Garden Room",
      address: "Panampilly Nagar, Kochi",
      story: "Cake, balloons and a lot of clapping. Come and be part of it.",
      date: "2026-11-08",
      tagline: "One whole year of him.",
      signature: "Love, Meera & Thomas",
    },
  },
  {
    key: "telugu-wedding",
    name: "Marigold Muhurtham",
    blurb: "Turmeric and marigold garlands frame a warm illustrated wedding invitation.",
    caption: "Telugu wedding · Illustrated envelope",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-telugu",
    language: "en",
    opening: "mandapam",
    openingArt: "marigold",
    timezone: "Asia/Kolkata",
    preset: "saffron",
    crest: "ॐ",
    frame: false,
    ornament: "garland",
    sample: { name1: "Sai", name2: "Ananya", city: "Hyderabad", venue: "Kalyana Mandapam", address: "Jubilee Hills, Hyderabad", story: "With our families’ blessings, we begin our life together.", date: "2027-03-14" },
  },
  {
    key: "housewarming-english",
    name: "Sage House",
    blurb: "A carved doorway, mango-leaf torana, and a muggu for a house blessing.",
    caption: "Housewarming · Illustrated envelope",
    group: "housewarming",
    type: "housewarming",
    tradition: "housewarming",
    language: "en",
    opening: "mandapam",
    openingArt: "housewarming",
    timezone: "Asia/Kolkata",
    preset: "sage",
    crest: "",
    frame: false,
    background: "sage",
    ornament: "leaves",
    sample: { name1: "The Menons", name2: "", city: "Kochi", venue: "Our new home", address: "Panampilly Nagar, Kochi", story: "Come and bless the house, and stay for lunch.", date: "2027-01-16" },
  },
  {
    key: "baby-shower",
    name: "Cradle & Blossoms",
    blurb: "A printed wooden cradle and jasmine on soft celadon paper.",
    caption: "Baby shower · Illustrated envelope",
    group: "celebration",
    type: "birthday",
    tradition: "birthday",
    language: "en",
    opening: "mandapam",
    openingArt: "baby",
    timezone: "Asia/Kolkata",
    preset: "lavender",
    crest: "❀",
    headline: "are expecting, and you are invited to their baby shower",
    scheduleTitles: ["Baby shower"],
    frame: true,
    background: "blush",
    dateStyle: "split",
    ornament: "floral",
    sample: { name1: "Anu", name2: "", subline: "and Rahul", city: "Hyderabad", venue: "The Garden Room", address: "Banjara Hills, Hyderabad", story: "Games, blessings, and a lot of cake.", date: "2027-01-31" },
  },
  {
    key: "anniversary",
    name: "Hibiscus & Brass",
    blurb: "Hibiscus flowers and brass lamps frame a milestone anniversary.",
    caption: "Anniversary · Illustrated envelope",
    group: "celebration",
    type: "birthday",
    tradition: "birthday",
    language: "en",
    opening: "mandapam",
    openingArt: "anniversary",
    timezone: "Asia/Kolkata",
    preset: "royal",
    crest: "✦",
    headline: "invite you to celebrate their anniversary",
    scheduleTitles: ["Anniversary dinner"],
    frame: true,
    ornament: "mandala",
    sample: { name1: "Suresh", name2: "Lakshmi", subline: "twenty five years", city: "Kochi", venue: "Grand Ballroom", address: "Marine Drive, Kochi", story: "Twenty five years, and we would like you at the table.", date: "2027-02-13" },
  },
  {
    key: "telugu-garden",
    name: "Lotus Mandapam",
    blurb: "Lotus flowers and a quiet garden mandap frame an illustrated wedding invitation.",
    caption: "Telugu wedding · Illustrated envelope",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-telugu",
    language: "en",
    opening: "mandapam",
    openingArt: "lotus",
    timezone: "Asia/Kolkata",
    preset: "mist",
    crest: "ॐ",
    frame: false,
    dateStyle: "split",
    ornament: "garden",
    sample: { name1: "Srinivas", name2: "Lakshmi", city: "Vijayawada", venue: "Kalyana Vedika", address: "Benz Circle, Vijayawada", story: "With our families’ blessings, we are getting married.", date: "2027-03-05" },
  },
  {
    key: "telugu-leaf",
    name: "Banana Leaf & Jasmine",
    blurb: "A botanical print with banana leaves and jasmine for a Telugu wedding.",
    caption: "Telugu wedding · Illustrated envelope",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-telugu",
    language: "en",
    opening: "mandapam",
    openingArt: "banana",
    timezone: "Asia/Kolkata",
    preset: "sage",
    crest: "ॐ",
    frame: false,
    ornament: "none",
    sample: { name1: "Vamsi", name2: "Priya", city: "Visakhapatnam", venue: "Beach Lawn", address: "Rushikonda, Visakhapatnam", story: "We would love to have you share in our joy.", date: "2027-04-16" },
  },
  {
    key: "jaipur-haveli",
    name: "Jaipur Haveli",
    blurb: "A blush-sandstone jharokha arch draped in mogra and marigold for a royal destination wedding.",
    caption: "Rajasthani wedding · Palace arch",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-north",
    language: "en",
    opening: "mandapam",
    openingArt: "jaipur",
    timezone: "Asia/Kolkata",
    preset: "terracotta",
    crest: "ॐ",
    eyebrow: "With the blessings of our families",
    scheduleTitles: ["Mehendi Courtyard", "Sangeet & Dhol", "Pheras at Sunset", "Royal Reception"],
    frame: true,
    dateStyle: "formal",
    ornament: "arch",
    sample: {
      name1: "Aarav",
      name2: "Meera",
      city: "Jaipur",
      venue: "Rambagh Haveli Courtyard",
      address: "Bhawani Singh Road, Jaipur",
      story: "Three sunlit days of music, heirloom traditions, and warm family evenings in the Pink City.",
      date: "2027-11-20",
      tagline: "Under the Jaipur sky, two families become one.",
      signature: "With love, The Rathore & Kapoor Families",
    },
  },
  {
    key: "kerala-kasavu",
    name: "Kasavu Backwaters",
    blurb: "Carved teakwood nalukettu pillars, brass nilavilakku, and antique kasavu gold for a Kerala morning wedding.",
    caption: "Kerala wedding · Nalukettu courtyard",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-kerala",
    language: "en",
    opening: "mandapam",
    openingArt: "kerala",
    timezone: "Asia/Kolkata",
    preset: "kasavu",
    crest: "ॐ",
    eyebrow: "Shubha Vivaham",
    scheduleTitles: ["Nischayam & Lamps", "Thalikettu Muhurtham", "Grand Sadhya", "Evening Reception"],
    frame: true,
    dateStyle: "formal",
    ornament: "leaves",
    sample: {
      name1: "Siddharth",
      name2: "Ananya",
      city: "Kochi",
      venue: "Bolgatty Heritage Courtyard",
      address: "Mulavukad, Kochi, Kerala",
      story: "Join us for a quiet morning of nadaswaram, jasmine garlands, and a traditional banana-leaf sadhya by the backwaters.",
      date: "2027-08-29",
      tagline: "A morning of gold, jasmine, and blessings.",
      signature: "With warmth, The Nair & Menon Families",
    },
  },
  {
    key: "sangeet-starlight",
    name: "Starlight Sangeet",
    blurb: "A twilight-indigo botanical arch strung with golden fairy lights and brass lanterns for evening celebrations.",
    caption: "Sangeet & Cocktail · Midnight luxury",
    group: "wedding",
    type: "wedding",
    tradition: "hindu-north",
    language: "en",
    opening: "mandapam",
    openingArt: "starlight",
    timezone: "Asia/Kolkata",
    preset: "nightsky",
    crest: "✦",
    eyebrow: "An evening of music & dance",
    scheduleTitles: ["Cocktail Hour", "Sangeet Performances", "Midnight Dinner & DJ"],
    frame: true,
    dateStyle: "split",
    ornament: "lanterns",
    sample: {
      name1: "Kabir",
      name2: "Diya",
      city: "Hyderabad",
      venue: "Falaknuma Garden Pavilion",
      address: "Engine Bowli, Hyderabad",
      story: "Put on your dancing shoes and join us beneath the fairy lights for an unforgettable night of music, stories, and celebration.",
      date: "2027-12-04",
      tagline: "Come for the music, stay till midnight.",
      signature: "See you on the dance floor, Kabir & Diya",
    },
  },
  {
    key: "naming-cradle",
    name: "Swarna Cradle",
    blurb: "An heirloom carved wooden uyyala cradle framed by mango leaves, marigold, and brass bells for a naming ceremony.",
    caption: "Naming ceremony · Barasala",
    group: "celebration",
    type: "birthday",
    tradition: "hindu-telugu",
    language: "en",
    opening: "mandapam",
    openingArt: "cradle",
    timezone: "Asia/Kolkata",
    preset: "saffron",
    crest: "❀",
    eyebrow: "Barasala · Naming Ceremony",
    headline: "invite you to bless our little one at the naming ceremony",
    scheduleTitles: ["Cradle Pooja & Naming", "Family Blessings", "Traditional Lunch"],
    frame: true,
    dateStyle: "formal",
    ornament: "garland",
    sample: {
      name1: "Baby Reyansh",
      name2: "",
      subline: "Son of Karthik & Divya",
      city: "Hyderabad",
      venue: "Avasa Courtyard Hall",
      address: "Jubilee Hills, Hyderabad",
      story: "Our little joy has arrived, and we would be honoured to have your blessings as we whisper his name for the very first time.",
      date: "2027-05-09",
      tagline: "Tiny hands, endless blessings.",
      signature: "With love, Karthik, Divya & Grandparents",
    },
  },
  {
    key: "anand-karaj",
    name: "Anand Karaj",
    blurb: "A floral canopy and phulkari-inspired embroidery for a Punjabi Sikh wedding.",
    caption: "Sikh wedding · Phulkari canopy",
    group: "wedding",
    type: "wedding",
    tradition: "sikh",
    state: "Punjab",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "anand",
    opening: "mandapam",
    openingArt: "anandKaraj",
    crest: "",
    headline: "invite you to join us for our Anand Karaj",
    eyebrow: "Together with our families",
    scheduleTitles: ["Anand Karaj & Langar"],
    frame: false,
    ornament: "none",
    sample: {
      name1: "Jaspreet", name2: "Simran", city: "Amritsar",
      venue: "Gurdwara Sahib", address: "Ranjit Avenue, Amritsar",
      story: "Please join us at the gurdwara for our Anand Karaj and stay for langar with both families. Please cover your head inside the gurdwara.",
      date: "2027-11-14",
      singleEventTime: ["10:00", "13:30"],
    },
  },
  {
    key: "gaye-holud",
    name: "Gaye Holud",
    blurb: "Marigolds, turmeric gold, and white alpana for a Bengali pre-wedding haldi celebration.",
    caption: "Bengali pre-wedding · Alpana & marigolds",
    group: "wedding",
    type: "wedding",
    tradition: "hindu",
    state: "West Bengal",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "saffron",
    opening: "mandapam",
    openingArt: "gayeHolud",
    crest: "",
    headline: "invite you to join us for Gaye Holud",
    eyebrow: "Gaye Holud",
    scheduleTitles: ["Gaye Holud"],
    frame: false,
    ornament: "none",
    sample: {
      name1: "Ritwik", name2: "Riya", city: "Kolkata",
      venue: "Alpana Courtyard", address: "Ballygunge, Kolkata",
      story: "Join us for an afternoon of family blessings, music, and turmeric. Wear yellow if you’d like to join in.",
      date: "2027-11-19",
      singleEventTime: ["15:30", "18:30"],
    },
  },
  {
    key: "marathi-wedding",
    name: "Paithani Wedding",
    blurb: "An aubergine and antique-gold Paithani border with woven peacocks for a Marathi wedding.",
    caption: "Marathi wedding · Paithani border",
    group: "wedding",
    type: "wedding",
    tradition: "hindu",
    state: "Maharashtra",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "dusk",
    opening: "mandapam",
    openingArt: "marathiWedding",
    crest: "",
    headline: "invite you to our wedding and the celebrations that follow",
    eyebrow: "With our families’ blessings",
    scheduleTitles: ["Halad Chadavane", "Mangalashtak & Vivah", "Wedding Lunch"],
    frame: false,
    ornament: "none",
    sample: {
      name1: "Aditya", name2: "Mrunal", city: "Pune",
      venue: "Paithani Hall", address: "Erandwane, Pune",
      story: "Join us as both families gather for the Mangalashtak and wedding ceremony, followed by lunch together.",
      date: "2027-12-05",
      eventTimes: [[-1, "16:00", "18:00"], [0, "10:30", "12:00"], [0, "12:00", "14:30"]],
    },
  },
  {
    key: "gujarati-pithi",
    name: "Bandhani Pithi",
    blurb: "Turmeric gold and red bandhani for Pithi, a Gujarati pre-wedding haldi celebration.",
    caption: "Gujarati pre-wedding · Bandhani & turmeric",
    group: "wedding",
    type: "wedding",
    tradition: "hindu",
    state: "Gujarat",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "saffron",
    opening: "mandapam",
    openingArt: "gujaratiPithi",
    crest: "",
    headline: "invite you to celebrate our Pithi",
    eyebrow: "Pithi",
    scheduleTitles: ["Pithi"],
    frame: false,
    ornament: "none",
    sample: {
      name1: "Dhruv", name2: "Kinjal", city: "Ahmedabad",
      venue: "Bandhani Courtyard", address: "Paldi, Ahmedabad",
      story: "Come celebrate our Pithi with family blessings, a little turmeric, and lunch in the courtyard.",
      date: "2027-11-27",
      singleEventTime: ["10:30", "13:30"],
    },
  },
  {
    key: "walima",
    name: "Moonlit Walima",
    blurb: "A midnight-indigo garden framed in silver jaali for a Muslim wedding reception.",
    caption: "Muslim wedding reception · Indigo jaali",
    group: "wedding",
    type: "wedding",
    tradition: "muslim",
    state: "Uttar Pradesh",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "nightsky",
    opening: "mandapam",
    openingArt: "walima",
    crest: "",
    headline: "would be delighted to welcome you to our Walima dinner",
    eyebrow: "Walima Reception",
    scheduleTitles: ["Walima Dinner"],
    frame: false,
    ornament: "none",
    sample: {
      name1: "Ayaan", name2: "Zoya", city: "Lucknow",
      venue: "Jaali Garden Pavilion", address: "Gomti Nagar, Lucknow",
      story: "We look forward to sharing dinner in the garden with our family and friends.",
      date: "2027-12-11",
      singleEventTime: ["19:00", "22:00"],
    },
  },
  {
    key: "goan-roce",
    name: "Goan Roce",
    blurb: "A limewashed courtyard and coconut palms for a Goan Catholic pre-wedding blessing.",
    caption: "Goan Catholic pre-wedding · Coconut courtyard",
    group: "wedding",
    type: "wedding",
    tradition: "christian",
    state: "Goa",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "sage",
    opening: "mandapam",
    openingArt: "goanRoce",
    crest: "",
    headline: "invite you to join us for our Roce",
    eyebrow: "Roce",
    scheduleTitles: ["Roce & Family Blessings"],
    frame: false,
    ornament: "none",
    sample: {
      name1: "Joel", name2: "Alina", city: "Margao",
      venue: "The Family Home", address: "Borda, Margao",
      story: "Please join our families in the courtyard for the Roce and stay for songs and dinner before the wedding.",
      date: "2027-12-17",
      singleEventTime: ["17:00", "20:30"],
    },
  },
  {
    key: "assamese-biya",
    name: "Gamosa Biya",
    blurb: "A red woven gamosa border and a brass xorai for an Assamese wedding.",
    caption: "Assamese wedding · Gamosa & brass",
    group: "wedding",
    type: "wedding",
    tradition: "hindu",
    state: "Assam",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "terracotta",
    opening: "mandapam",
    openingArt: "assameseBiya",
    crest: "",
    headline: "invite you to our Biya and the wedding celebrations",
    eyebrow: "With the blessings of our families",
    scheduleTitles: ["Juron", "Biya", "Wedding Dinner"],
    frame: false,
    ornament: "none",
    sample: {
      name1: "Rituraj", name2: "Junali", city: "Guwahati",
      venue: "Xorai Courtyard", address: "Uzan Bazaar, Guwahati",
      story: "We’d love for you to join both families for our wedding and stay for dinner.",
      date: "2027-12-03",
      eventTimes: [[-1, "11:00", "13:00"], [0, "17:30", "19:00"], [0, "19:00", "22:00"]],
    },
  },
  {
    key: "odia-wedding",
    name: "Pattachitra Wedding",
    blurb: "A vermilion and indigo pattachitra-inspired border for an Odia wedding.",
    caption: "Odia wedding · Pattachitra-inspired border",
    group: "wedding",
    type: "wedding",
    tradition: "hindu",
    state: "Odisha",
    language: "en",
    timezone: "Asia/Kolkata",
    preset: "terracotta",
    opening: "mandapam",
    openingArt: "odiaWedding",
    crest: "",
    headline: "invite you to our wedding ceremony",
    eyebrow: "Together with our families",
    scheduleTitles: ["Mangala Krutya", "Hata Ganthi & Wedding", "Wedding Dinner"],
    frame: false,
    ornament: "none",
    sample: {
      name1: "Sambit", name2: "Ipsita", city: "Bhubaneswar",
      venue: "Pattachitra Courtyard", address: "Old Town, Bhubaneswar",
      story: "Join our families for the wedding ceremony and stay to celebrate with us over dinner.",
      date: "2027-12-12",
      eventTimes: [[-1, "16:00", "18:00"], [0, "17:30", "19:00"], [0, "19:00", "22:00"]],
    },
  },
  ...OCCASION_TEMPLATES,
  ...ANDHRA_TEMPLATES,
];

export const templateByKey = (key: string) => TEMPLATES.find((t) => t.key === key);

// A sample's date moved on by whole years until it is still ahead, so previews never show a past event.
export function upcomingSampleDate(date: string, now = new Date()): string {
  const d = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  while (d.getTime() < now.getTime()) d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

// Local times for each ceremony of a sample: an evening before, the main event, an evening after.
// A corporate day runs registration, the main session and dinner on the same day.
function slots(count: number, date: string, tz: string, sameDay = false, singleEventTime: [string, string] = ["11:00", "14:00"], eventTimes?: [number, string, string][]): { start: string; end: string }[] {
  const day = (offset: number) => {
    const d = new Date(`${date}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + offset);
    return d.toISOString().slice(0, 10);
  };
  const plan: [number, string, string][] =
    count === 1
      ? [[0, ...singleEventTime]]
      : count === 2
        ? [[0, "11:00", "13:00"], [0, "19:00", "22:00"]]
        : sameDay
          ? [[0, "09:00", "10:00"], [0, "10:30", "13:00"], [0, "19:00", "22:00"]]
          : [[-1, "16:00", "20:00"], [0, "10:30", "13:00"], [0, "19:00", "23:00"]];
  return Array.from({ length: count }, (_, i) => {
    const [off, a, b] = eventTimes?.[i] ?? plan[Math.min(i, plan.length - 1)];
    return { start: fromLocalInput(`${day(off)}T${a}`, tz), end: fromLocalInput(`${day(off)}T${b}`, tz) };
  });
}

// The design of a template applied on top of a fresh config. Used both for the live sample
// and for a real invitation the host starts from this template.
function applyDesign(t: Template, cfg: InviteConfig): InviteConfig {
  const p = PRESETS[t.preset];
  cfg.theme = { preset: t.preset, colors: { ...p.colors }, fonts: t.fonts ?? p.fonts, fireflies: p.fireflies, frame: t.frame, ornament: t.ornament, background: t.background ?? "flat", dateStyle: t.dateStyle ?? "stacked", titleStyle: t.titleStyle ?? "default", scene: t.scene ?? "none", photo: t.photo ?? "none", photoUrl: "", photoOpacity: 55, photoScrim: "dark", watercolor: t.watercolor ?? "none", bigAmpersand: t.bigAmpersand ?? false, opening: t.opening ?? "envelope", openingArt: t.openingArt ?? "temple", openingArtUrl: t.artworkUrl, layout: t.layout ?? "invitation" };
  cfg.texts.crest = t.crest;
  return cfg;
}

// A real starting point: the template's design and wording, the host's own names, no sample details.
export function starterFromTemplate(t: Template, name1: string, name2: string): InviteConfig {
  const cfg = applyDesign(t, defaultConfig(t.type, name1, name2, { tradition: t.tradition || undefined, language: t.language, timezone: t.timezone }));
  if (t.headline) cfg.event.headline = t.headline;
  if (t.eyebrow) cfg.texts.eyebrow = t.eyebrow;
  if (t.storyLabel) cfg.storyLabel = t.storyLabel;
  if (t.wishBook) cfg.extras.wishBook = true;
  if (t.surprise) cfg.extras.birthdaySurprise = true;
  if (t.scheduleTitles?.length) cfg.schedule = t.scheduleTitles.map((title, i) => ({ key: `c${i}`, title, start: "", end: "", place: "", dress: "", note: "" }));
  return cfg;
}

// A filled-in example, so the template can be opened and looked at.
export function sampleFromTemplate(t: Template): InviteConfig {
  const s = t.sample;
  const cfg = starterFromTemplate(t, s.name1, s.name2);
  cfg.hosts.subline = s.subline ?? "";
  cfg.hosts.nameTranslit = s.nameTranslit ?? "";
  cfg.texts.dateTranslit = s.dateTranslit ?? "";
  cfg.texts.tagline = s.tagline ?? "";
  cfg.texts.signature = s.signature ?? "";
  if (s.eyebrow) cfg.texts.eyebrow = s.eyebrow;
  cfg.event.city = s.city;
  const date = upcomingSampleDate(s.date);
  const times = slots(cfg.schedule.length, date, t.timezone, t.type === "corporate", s.singleEventTime, s.eventTimes);
  cfg.schedule = cfg.schedule.map((e, i) => ({ ...e, ...times[i], title: s.scheduleTitles?.[i] ?? e.title, place: s.scheduleVenues?.[i] ?? (e.place || s.venue), titleSub: s.scheduleSubs?.[i] }));
  const main = cfg.schedule[Math.min(1, cfg.schedule.length - 1)];
  cfg.event.dateTime = main?.start ?? "";
  cfg.venue = { ...cfg.venue, name: s.venue, line1: s.address, line2: s.city, mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(`${s.venue} ${s.city}`)}` };
  cfg.story = s.story;
  if (s.credits) cfg.credits = s.credits.map(credit => ({ ...credit }));
  if (t.layout === "website") {
    // A full wedding website collects replies when guest replies are offered (FEATURES.replies);
    // its sample questions talk about them only then.
    cfg.rsvp = { ...cfg.rsvp, enabled: FEATURES.replies };
    cfg.extras.faq = [
      ...(FEATURES.replies ? [
        { q: "When is the RSVP deadline?", a: "Please reply a month before the wedding so we can plan the seating and the food." },
        { q: "Can I bring a guest?", a: "Please check your personal invitation link. It lists everyone invited on your reply." },
      ] : [
        { q: "Can I bring a guest?", a: "Please check your personal invitation link. It lists everyone who is invited." },
      ]),
      { q: "Are children welcome?", a: "Yes, they are very welcome at every event, and there will be a play corner at the reception." },
      { q: "What will the weather be like?", a: "Warm in the day and cooler in the evening. Bring a light shawl or jacket for later." },
    ];
    cfg.extras.party = [
      { name: "Meera", role: "Sister of the bride", note: "The reason any of this got planned on time.", photo: "" },
      { name: "Karthik", role: "Brother of the groom", note: "Best man, worst dancer.", photo: "" },
      { name: "Anita", role: "Friend of the bride", note: "Has known her since she was five.", photo: "" },
      { name: "Rohan", role: "Friend of the groom", note: "Will give a speech. Sorry in advance.", photo: "" },
    ];
    cfg.extras.hotels = [
      { name: "The Grand Residency", note: "Ten minutes from the venue. Mention the wedding for the guest rate.", url: "https://example.com" },
      { name: "Lakeside Inn", note: "Quiet rooms with a garden, fifteen minutes away.", url: "https://example.com" },
      { name: "City Stay", note: "A simple, affordable option close to the station.", url: "https://example.com" },
    ];
    cfg.extras.travel = "The nearest airport is thirty minutes from the venue. We will arrange a shuttle from the airport and the main hotels on the morning of the wedding.\n\nBy train, the closest station has taxis and autos waiting outside.";
  }
  if (t.type === "wedding" || t.type === "engagement") {
    cfg.extras.chapters = [
      { title: "How we met", date: "A few years ago", text: "A small moment that neither of us expected to matter, and then it did.", photo: "" },
      { title: "The proposal", date: "One quiet evening", text: "No crowd, no fuss, just the question and a very quick yes.", photo: "" },
      { title: "Today", date: "And now", text: "Two families, one celebration, and everyone we love in the same place.", photo: "" },
    ];
    if (t.language === "en") cfg.extras.hashtag = `#${s.name1.replace(/[^\p{L}\p{N}]/gu, "")}${s.name2 ? "And" + s.name2.replace(/[^\p{L}\p{N}]/gu, "") : ""}`;
  }
  const corporate = t.type === "corporate";
  const ceremonial = t.type === "wedding" || t.type === "engagement";
  cfg.schedule = cfg.schedule.map((e, i) => ({
    ...e,
    dress: e.dress || (corporate ? "Business casual" : ceremonial && i === 1 ? "Traditional" : "Festive"),
    dressColors: ceremonial && i === 1 ? ["#c8952a", "#7b2333", "#f3ead2"] : [],
    kids: corporate ? undefined : "welcome",
    contactName: "Venue desk",
    contactPhone: "+91 98765 43210",
  }));
  cfg.rsvp = { ...cfg.rsvp, whatsapp: "919876543210", tickets: !!s.tickets };
  // Weddings and engagements carry a sealed note that guests open on the day.
  if (ceremonial && t.language === "en" && !cfg.texts.dayNote) {
    cfg.texts.dayNote = "On the morning of the wedding we will be thinking of everyone who brought us here. Thank you for travelling, for the blessings, and for being part of our story. We cannot wait to see you.";
  }
  cfg.music = { ...cfg.music, source: corporate ? "none" : "synth" };
  if (s.directions) cfg.venue.directions = s.directions;
  if (s.alternateLanguage) cfg.extras.alternateLanguage = s.alternateLanguage;
  if (s.extras) cfg.extras = { ...cfg.extras, ...structuredClone(s.extras) };
  return cfg;
}

// Which faith or tradition family a template belongs to, for the gallery filter.
const FAITH_OF: Record<string, string> = {
  "hindu-kerala": "Hindu", "hindu-telugu": "Hindu", hindu: "Hindu", "hindu-tamil": "Hindu", "housewarming-hindu": "Hindu",
  muslim: "Muslim", christian: "Christian", "syrian-christian": "Christian", sikh: "Sikh",
  jain: "Jain", buddhist: "Buddhist", jewish: "Jewish", parsi: "Parsi", civil: "Non-religious",
};
export const faithOf = (t: Template) => FAITH_OF[t.tradition] ?? "Any";
export const FAITHS = ["Hindu", "Muslim", "Christian", "Sikh", "Jain", "Buddhist", "Jewish", "Parsi", "Non-religious"];

// Which visual style a template has, for the gallery's style filter.
export const STYLES = ["Illustrated", "Watercolour", "Animated sky", "Photo", "Curtain reveal", "Website", "Floral and garden", "Classic"] as const;
export function styleOf(t: Template): (typeof STYLES)[number] {
  if (t.layout === "website") return "Website";
  if (t.opening === "curtain") return "Curtain reveal";
  if (t.opening === "mandapam") return "Illustrated";
  if (t.watercolor && t.watercolor !== "none") return "Watercolour";
  if (t.scene && t.scene !== "none") return "Animated sky";
  if (t.photo && t.photo !== "none") return "Photo";
  if (["garden", "wildflower", "floral", "leaves", "garland"].includes(t.ornament)) return "Floral and garden";
  return "Classic";
}
