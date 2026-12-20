// Extra guide content for /destinations pages, kept beside the base data in ./index.ts (same slugs).
// Distances and drive times are rough road figures from Bhubaneswar; they change with traffic and season.

export type Season = { months: string; label: "Best" | "Good" | "Hot" | "Wet" | "Closed"; text: string };

export type DestinationGuide = {
  kind: string;
  tagline: string;
  fromBhubaneswar: { km: number; drive: string } | null;
  stay: string;
  bestFor: string[];
  plan: { title: string; items: string[] }[];
  reach: { air: string; rail: string; road: string };
  seasons: Season[];
  festivals: { name: string; when: string; text: string }[];
  nearby: { name: string; slug?: string; note: string }[];
  faqs: { q: string; a: string }[];
};

export const destinationGuides: Record<string, DestinationGuide> = {
  bhubaneswar: {
    kind: "Temple city & capital",
    tagline: "Old stone temples, Jain caves and the hill where Ashoka gave up war.",
    fromBhubaneswar: null,
    stay: "1–2 days",
    bestFor: ["Temple architecture", "History", "Handicrafts", "Start of an Odisha trip"],
    plan: [
      {
        title: "Old town temples and the caves",
        items: [
          "Early morning at Lingaraj, then walk to Mukteswar, Parasurameswar and Rajarani",
          "Breakfast of dahi bara aloo dum at a roadside stall",
          "Afternoon climb at Udayagiri & Khandagiri caves",
          "Evening shopping for handloom and Pattachitra at Ekamra Haat",
        ],
      },
      {
        title: "Zoo, peace pagoda and the countryside",
        items: [
          "Morning at Nandankanan (closed on Mondays)",
          "The 64 Yogini temple at Hirapur, a short drive out of town",
          "Sunset at Dhauli Shanti Stupa, with the light and sound show when it runs",
        ],
      },
    ],
    reach: {
      air: "Biju Patnaik International Airport is about 4 km from the old town, with direct flights from most big Indian cities.",
      rail: "Bhubaneswar station (BBS) is on the Howrah–Chennai line, with direct trains from Kolkata, Delhi, Mumbai, Chennai and Bengaluru.",
      road: "The city is the hub of Odisha's roads: Puri, Konark and Cuttack are all within 1.5 hours by car.",
    },
    seasons: [
      { months: "Oct–Feb", label: "Best", text: "Dry and pleasant, 15–30°C. Ideal for walking between temples." },
      { months: "Mar–Jun", label: "Hot", text: "Hot and humid, often above 38°C in May. See temples early in the morning." },
      { months: "Jul–Sep", label: "Wet", text: "Monsoon rain most afternoons, green and quiet, lower hotel rates." },
    ],
    festivals: [
      { name: "Maha Shivaratri at Lingaraj", when: "February or March", text: "An all-night vigil; the temple lamp is raised on the spire at midnight." },
      { name: "Rukuna Rath Yatra", when: "March or April (Ashokashtami)", text: "Lingaraj's own chariot festival, pulled to the Rameswar temple." },
      { name: "Toshali National Crafts Mela", when: "Usually December", text: "Craftspeople from across India sell textiles, metalwork and paintings." },
    ],
    nearby: [
      { name: "Cuttack", slug: "cuttack", note: "30 km · silver filigree and the old fort" },
      { name: "Puri", slug: "puri", note: "60 km · Jagannath Temple and the beach" },
      { name: "Konark", slug: "konark", note: "65 km · the Sun Temple" },
      { name: "Chilika Lake", slug: "chilika", note: "about 100 km · birds and dolphins" },
      { name: "Pipili", note: "27 km · bright appliqué work on the Puri road" },
    ],
    faqs: [
      { q: "Can non-Hindus enter the Lingaraj Temple?", a: "No. Only Hindus may enter. Visitors of other faiths can see the spire and the courtyard from a viewing platform built beside the outer wall." },
      { q: "How many days do I need in Bhubaneswar?", a: "One full day covers the main temples and the caves. Add a second day for Nandankanan, Dhauli and Hirapur, or use the city as a base for day trips to Puri, Konark and Cuttack." },
      { q: "Is Bhubaneswar a good base for an Odisha trip?", a: "Yes. It has the main airport and railway station, and Puri, Konark, Chilika and Cuttack are all easy drives. Most of our trips start and end here." },
    ],
  },

  puri: {
    kind: "Pilgrim town & beach",
    tagline: "Lord Jagannath's home, a long golden beach and a living craft village.",
    fromBhubaneswar: { km: 60, drive: "about 1.5 hours" },
    stay: "2–3 days",
    bestFor: ["Jagannath darshan", "Beach holidays", "Families", "Rath Yatra"],
    plan: [
      {
        title: "Darshan and the sea",
        items: [
          "Early darshan at the Jagannath Temple, before the crowds",
          "Mahaprasad at Ananda Bazar, the temple's own food market",
          "Rest at the hotel through the hot midday",
          "Evening walk on Swargadwar and Golden Beach, with sand art and tea stalls",
        ],
      },
      {
        title: "Konark along the Marine Drive",
        items: [
          "Drive the coast road to Konark, stopping at Ramachandi beach",
          "Sun Temple with an approved guide, then the ASI museum",
          "Back to Puri for sunset at Chandrabhaga beach on the way",
        ],
      },
      {
        title: "Lagoon or crafts",
        items: [
          "Boat from Satapada to see Irrawaddy dolphins and the sea mouth of Chilika",
          "Or visit Raghurajpur, where every house is a Pattachitra painter's studio",
        ],
      },
    ],
    reach: {
      air: "The nearest airport is Bhubaneswar, about 60 km away. We pick you up there.",
      rail: "Puri station is a terminus with direct trains from Kolkata, Delhi, Ahmedabad and many other cities.",
      road: "A four-lane highway from Bhubaneswar, about 1.5 hours; the coast road links Puri to Konark.",
    },
    seasons: [
      { months: "Oct–Feb", label: "Best", text: "Cool sea breeze and calm, sunny days. Busiest with holiday crowds in late December." },
      { months: "Mar–Jun", label: "Hot", text: "Hot and humid. Rath Yatra falls in June or July; book months ahead for it." },
      { months: "Jul–Sep", label: "Wet", text: "Monsoon swells make the sea rough; good hotel rates and quieter darshan." },
    ],
    festivals: [
      { name: "Rath Yatra", when: "June or July", text: "Jagannath, Balabhadra and Subhadra ride huge wooden chariots to the Gundicha temple." },
      { name: "Snana Purnima", when: "About two weeks before Rath Yatra", text: "The deities are bathed with 108 pots of water on a platform outside the temple." },
      { name: "Chandan Yatra", when: "April–May, 21 days", text: "The deities' representatives are taken out on boats on the Narendra tank every evening." },
      { name: "Puri Beach Festival", when: "Usually November", text: "Sand art, music, dance and food stalls on the beach." },
    ],
    nearby: [
      { name: "Konark", slug: "konark", note: "35 km along the coast" },
      { name: "Chilika Lake (Satapada)", slug: "chilika", note: "about 50 km · dolphins" },
      { name: "Raghurajpur", note: "14 km · Pattachitra painters' village" },
      { name: "Sakhigopal", note: "20 km · Krishna temple on the Bhubaneswar road" },
      { name: "Bhubaneswar", slug: "bhubaneswar", note: "60 km · temples and caves" },
    ],
    faqs: [
      { q: "Can I take my phone into the Jagannath Temple?", a: "No. Phones, cameras, bags and leather items are not allowed inside. Leave them in the hotel or the lockers near the gate. Our drivers can keep them in the car." },
      { q: "Who can enter the Jagannath Temple?", a: "Only Hindus may enter. Others can see the temple from the roof of the Raghunandan Library opposite the main gate." },
      { q: "Is it safe to swim at Puri beach?", a: "The sea has strong currents. Swim only where lifeguards are on duty, near the flags at Golden Beach, and stay out of the water in the monsoon." },
      { q: "How early should I book for Rath Yatra?", a: "Two to three months ahead. Hotels near the Grand Road fill quickly and rates go up for the festival week." },
    ],
  },

  konark: {
    kind: "World Heritage temple",
    tagline: "A 13th-century chariot of the Sun God, carved in stone by the sea.",
    fromBhubaneswar: { km: 65, drive: "about 1.5 hours" },
    stay: "Half a day to 1 day",
    bestFor: ["Architecture", "Photography", "History", "Day trip from Puri"],
    plan: [
      {
        title: "A morning at Konark",
        items: [
          "Sunrise at Chandrabhaga beach, 3 km from the temple",
          "The Sun Temple with an approved guide: the wheels, the horses and the dancing hall",
          "The ASI museum next door, with carvings that fell from the temple",
          "Lunch, then the drive on to Puri or back to Bhubaneswar",
        ],
      },
    ],
    reach: {
      air: "Bhubaneswar airport, about 65 km away.",
      rail: "The nearest station is Puri, about 35 km away; Bhubaneswar is the bigger hub.",
      road: "From Puri along the Marine Drive, or from Bhubaneswar through Pipili.",
    },
    seasons: [
      { months: "Nov–Feb", label: "Best", text: "Soft winter light for photos and cool sea air. The Konark Dance Festival is in early December." },
      { months: "Mar–Jun", label: "Hot", text: "Very hot by midday. Visit at opening time or in the late afternoon." },
      { months: "Jul–Sep", label: "Wet", text: "Rain showers, few visitors, and the stone looks dark and dramatic." },
    ],
    festivals: [
      { name: "Konark Dance Festival", when: "1–5 December", text: "Classical dance on an open-air stage with the temple lit behind it." },
      { name: "International Sand Art Festival", when: "Early December", text: "Sand sculptors from India and abroad work on Chandrabhaga beach." },
      { name: "Chandrabhaga Mela", when: "January or February (Magha Saptami)", text: "Pilgrims bathe at sunrise and pray to the Sun God." },
    ],
    nearby: [
      { name: "Puri", slug: "puri", note: "35 km along the coast" },
      { name: "Ramachandi Temple", note: "about 8 km · where a river meets the sea" },
      { name: "Kuruma", note: "about 8 km · remains of a Buddhist monastery" },
      { name: "Bhubaneswar", slug: "bhubaneswar", note: "65 km" },
    ],
    faqs: [
      { q: "Can everyone enter the Konark Sun Temple?", a: "Yes. It is a protected monument, not a working temple, so it is open to people of every faith. There is an entry ticket." },
      { q: "How long do I need at Konark?", a: "Two to three hours for the temple and the museum. With Chandrabhaga beach and lunch, plan half a day." },
      { q: "Should I hire a guide?", a: "Yes. The carvings tell stories that are easy to miss. Use one of the approved guides at the gate, who carry an ID card." },
    ],
  },

  chilika: {
    kind: "Lagoon & birds",
    tagline: "Asia's largest brackish-water lagoon: dolphins, island temples and winter birds.",
    fromBhubaneswar: { km: 100, drive: "about 2.5 hours to Barkul" },
    stay: "1–2 days",
    bestFor: ["Birdwatching", "Dolphin boat rides", "Nature", "Photography"],
    plan: [
      {
        title: "Satapada: dolphins and the sea mouth",
        items: [
          "Early boat from Satapada, when the water is calm and dolphins are easier to see",
          "On to the sea mouth, where the lagoon opens into the Bay of Bengal",
          "Stop at Rajhansa beach on the sandbar",
        ],
      },
      {
        title: "Barkul or Mangalajodi: birds and islands",
        items: [
          "Dawn boat through the reeds at Mangalajodi with a local bird guide (November–February)",
          "Boat from Barkul to Kalijai island temple",
          "Nalabana bird sanctuary in winter",
        ],
      },
    ],
    reach: {
      air: "Bhubaneswar airport, about 100 km from Barkul and 110 km from Satapada.",
      rail: "Balugaon station is near Barkul; Rambha station serves the south end. Puri is the station for Satapada.",
      road: "Satapada is about 50 km from Puri; Barkul is on the highway south of Bhubaneswar.",
    },
    seasons: [
      { months: "Nov–Feb", label: "Best", text: "Lakhs of migratory birds arrive from Central Asia and Siberia. Cool, clear mornings." },
      { months: "Mar–Jun", label: "Good", text: "Birds leave by March, but dolphin trips run and the lagoon is calm." },
      { months: "Jul–Sep", label: "Wet", text: "Monsoon winds can stop boats. Check the weather before you go." },
    ],
    festivals: [
      { name: "Kalijai Yatra", when: "January (Makar Sankranti)", text: "Pilgrims sail out to the island temple of goddess Kalijai." },
      { name: "Chilika Bird Festival", when: "Usually January", text: "Guided bird walks and boat trips at Mangalajodi and Nalabana." },
    ],
    nearby: [
      { name: "Puri", slug: "puri", note: "about 50 km from Satapada" },
      { name: "Mangalajodi", note: "on the north shore · birding village" },
      { name: "Rambha", note: "south end · quiet bay and Breakfast Island" },
      { name: "Bhubaneswar", slug: "bhubaneswar", note: "about 100 km" },
    ],
    faqs: [
      { q: "Will I surely see dolphins?", a: "Sightings are likely but not certain: dolphins are wild. Go early in the morning and travel with a boat operator registered with the forest department, who keeps a safe distance." },
      { q: "Which part of Chilika should I visit?", a: "Satapada for dolphins and the sea mouth (easy from Puri). Barkul for Kalijai and Nalabana. Mangalajodi for close-up birds in winter. Rambha for a quiet stay at the south end." },
      { q: "How long is a boat trip?", a: "Two to four hours, depending on where you go. The sea-mouth trip from Satapada takes about three hours." },
    ],
  },

  daringbadi: {
    kind: "Hill station",
    tagline: "Pine forests, coffee gardens and frosty winter mornings in the Kandhamal hills.",
    fromBhubaneswar: { km: 250, drive: "about 6–7 hours" },
    stay: "2 days",
    bestFor: ["Cool weather", "Nature walks", "Tribal culture", "Winter trips"],
    plan: [
      {
        title: "Drive up into the hills",
        items: [
          "Leave Bhubaneswar early; the last part winds through forest ghats",
          "Check in, then sunset from the Hill View Point",
          "Evening campfire: nights are cold from November to February",
        ],
      },
      {
        title: "Plantations, waterfalls and viewpoints",
        items: [
          "Morning walk through the coffee and pepper gardens",
          "Mandasaru gorge and a waterfall stop",
          "Nature park and Lover's Point, then the drive back",
        ],
      },
    ],
    reach: {
      air: "Bhubaneswar airport, about 250 km away.",
      rail: "Berhampur (Brahmapur) is the nearest big station; the rest is by road.",
      road: "Through Nayagarh and Phulbani, or from Berhampur. A car with an experienced hill driver is best.",
    },
    seasons: [
      { months: "Oct–Feb", label: "Best", text: "Cool days and cold nights. In December and January it can be close to freezing at dawn." },
      { months: "Mar–Jun", label: "Good", text: "Mild compared with the coast; a pleasant summer escape." },
      { months: "Jul–Sep", label: "Wet", text: "Heavy rain and mist, waterfalls at their fullest; roads can be slow." },
    ],
    festivals: [
      { name: "Winter season", when: "December–January", text: "The busiest time, when families come for the cold. Book stays well ahead." },
    ],
    nearby: [
      { name: "Belghar", note: "forest sanctuary in the same hills" },
      { name: "Phulbani", note: "the district town, on the way from Bhubaneswar" },
      { name: "Bhubaneswar", slug: "bhubaneswar", note: "about 250 km" },
    ],
    faqs: [
      { q: "Does it snow in Daringbadi?", a: "Snow is very rare. Frost on the grass on cold December and January mornings is common, which is why it is called the Kashmir of Odisha." },
      { q: "Is there mobile network and ATMs?", a: "Network is patchy away from the town and ATMs are few. Carry enough cash and download maps before you go." },
      { q: "Is the road safe for a family trip?", a: "Yes, with a driver who knows the ghat roads. We drive in daylight and plan stops on the way." },
    ],
  },

  bhitarkanika: {
    kind: "Mangrove national park",
    tagline: "Creeks full of saltwater crocodiles, deep mangrove forest and a turtle coast.",
    fromBhubaneswar: { km: 170, drive: "about 4–5 hours to the jetty" },
    stay: "1–2 days",
    bestFor: ["Wildlife", "Boat safaris", "Birdwatching", "Nature lovers"],
    plan: [
      {
        title: "Into the mangroves",
        items: [
          "Drive to the jetty at Khola or Gupti near Rajnagar",
          "Boat through the creeks to Dangmal, watching for crocodiles on the mud banks",
          "Crocodile breeding centre and nature trail at Dangmal",
        ],
      },
      {
        title: "Creeks at dawn",
        items: [
          "Early boat ride, when crocodiles bask and kingfishers hunt",
          "Habalikhati or Ekakula beach, if open",
          "Drive back to Bhubaneswar",
        ],
      },
    ],
    reach: {
      air: "Bhubaneswar airport, about 170 km to the jetty.",
      rail: "Bhadrak and Cuttack are the nearest big stations; the rest is by road.",
      road: "Through Cuttack and Kendrapara to Rajnagar, then on to the boat jetty.",
    },
    seasons: [
      { months: "Oct–Mar", label: "Best", text: "Cool weather, crocodiles bask in the sun, and winter birds arrive." },
      { months: "Apr", label: "Good", text: "Getting hot; go early in the morning." },
      { months: "May–Jul", label: "Closed", text: "The park closes to visitors every year from 1 May to 31 July for the crocodile breeding season." },
      { months: "Aug–Sep", label: "Wet", text: "Monsoon; the heronry at Bagagahana is full of nesting birds." },
    ],
    festivals: [
      { name: "Olive ridley nesting", when: "Usually January–March", text: "Thousands of turtles nest on the Gahirmatha coast. The beach is protected and visits need permission." },
    ],
    nearby: [
      { name: "Cuttack", slug: "cuttack", note: "on the way from Bhubaneswar" },
      { name: "Gahirmatha", note: "turtle nesting coast, protected" },
      { name: "Bhubaneswar", slug: "bhubaneswar", note: "about 170 km" },
    ],
    faqs: [
      { q: "When is Bhitarkanika closed?", a: "Every year from 1 May to 31 July, for the crocodile breeding season. Plan your trip between October and March for the best weather." },
      { q: "Do I need a permit?", a: "Yes. Entry and boat permits are issued by the forest department at the jetty. We arrange them along with the boat." },
      { q: "Where can I stay?", a: "There are forest department cottages inside the park at Dangmal and private eco-resorts outside it. Stays inside sell out early in winter." },
    ],
  },

  cuttack: {
    kind: "Old capital & silver city",
    tagline: "A thousand-year-old city between two rivers, famous for silver filigree and Durga Puja.",
    fromBhubaneswar: { km: 30, drive: "about 1 hour" },
    stay: "Half a day to 1 day",
    bestFor: ["Shopping", "Street food", "Festivals", "Day trip from Bhubaneswar"],
    plan: [
      {
        title: "A day in Cuttack",
        items: [
          "Morning prayers at the Cuttack Chandi temple",
          "Barabati Fort ruins and the Netaji Birthplace Museum",
          "Lunch of dahi bara aloo dum, the dish Cuttack is known for",
          "Afternoon shopping for silver filigree (tarakasi) jewellery",
          "Evening on the Kathajodi riverbank",
        ],
      },
    ],
    reach: {
      air: "Bhubaneswar airport, about 30 km away.",
      rail: "Cuttack station is on the main Howrah–Chennai line.",
      road: "About an hour from Bhubaneswar on the national highway.",
    },
    seasons: [
      { months: "Oct–Feb", label: "Best", text: "Pleasant weather, Durga Puja in October and Bali Yatra in November." },
      { months: "Mar–Jun", label: "Hot", text: "Very hot; plan indoor stops at midday." },
      { months: "Jul–Sep", label: "Wet", text: "Monsoon rain; the rivers run full." },
    ],
    festivals: [
      { name: "Durga Puja", when: "September or October", text: "Pandals decorated in silver and gold filigree; the city's biggest festival." },
      { name: "Bali Yatra", when: "November (Kartik Purnima)", text: "A huge open-air fair on the Mahanadi bank, remembering Odisha's sea traders who sailed to Bali." },
    ],
    nearby: [
      { name: "Bhubaneswar", slug: "bhubaneswar", note: "30 km" },
      { name: "Dhabaleswar", note: "Shiva temple on a Mahanadi island" },
      { name: "Lalitgiri, Ratnagiri & Udayagiri", note: "Buddhist monastery sites to the north-east" },
      { name: "Bhitarkanika", slug: "bhitarkanika", note: "mangroves and crocodiles" },
    ],
    faqs: [
      { q: "What is Cuttack famous for?", a: "Silver filigree jewellery (tarakasi), its Durga Puja, the Bali Yatra fair, and street food such as dahi bara aloo dum. It was the capital of Odisha until 1948." },
      { q: "Can I see Cuttack on a day trip from Bhubaneswar?", a: "Yes. It is about an hour away, and the main sights fit in half a day." },
      { q: "Where do I buy silver filigree?", a: "In the old market lanes of the city. Ask for a certificate of silver purity and keep the bill." },
    ],
  },

  sambalpur: {
    kind: "Western Odisha & dam",
    tagline: "Hirakud's huge reservoir, Sambalpuri weaving and the folk culture of western Odisha.",
    fromBhubaneswar: { km: 320, drive: "about 6–7 hours" },
    stay: "2 days",
    bestFor: ["Textiles", "Wildlife", "Folk culture", "Off the usual route"],
    plan: [
      {
        title: "Dam and temples",
        items: [
          "Morning at the Samaleswari temple, the city's goddess",
          "Hirakud Dam and the view from Gandhi Minar",
          "Sunset over the reservoir",
        ],
      },
      {
        title: "Weavers and the forest",
        items: [
          "Visit a weaving village to see Sambalpuri ikat made by hand",
          "The leaning temple of Huma on the Mahanadi",
          "Or a jeep safari in Debrigarh sanctuary and a boat to Cattle Island",
        ],
      },
    ],
    reach: {
      air: "Jharsuguda airport is about 50 km away; Bhubaneswar is about 320 km.",
      rail: "Sambalpur has direct trains from Bhubaneswar, Puri and many other cities.",
      road: "About 6–7 hours from Bhubaneswar on the national highway through Angul.",
    },
    seasons: [
      { months: "Oct–Feb", label: "Best", text: "Cool and dry; good for safaris and boat trips on the reservoir." },
      { months: "Mar–Jun", label: "Hot", text: "Western Odisha gets very hot, often above 42°C in May." },
      { months: "Jul–Sep", label: "Wet", text: "Monsoon; the dam gates may be opened, a sight in itself." },
    ],
    festivals: [
      { name: "Sitalsasthi", when: "May or June", text: "A carnival celebrating the wedding of Shiva and Parvati, with processions and folk dance." },
      { name: "Nuakhai", when: "August or September", text: "The harvest festival of western Odisha, when families eat the first rice of the year together." },
      { name: "Dhanu Yatra, Bargarh", when: "December or January", text: "A whole town becomes an open-air stage for the story of Krishna and Kansa." },
    ],
    nearby: [
      { name: "Hirakud", note: "the dam and reservoir, just outside the city" },
      { name: "Huma", note: "about 25 km · the leaning temple" },
      { name: "Bargarh", note: "Dhanu Yatra and weaving villages" },
      { name: "Debrigarh", note: "wildlife sanctuary on the reservoir" },
    ],
    faqs: [
      { q: "How do I get to Sambalpur?", a: "Fly to Jharsuguda (about 50 km), take a direct train, or drive from Bhubaneswar in about 6–7 hours." },
      { q: "Can I buy Sambalpuri sarees from the weavers?", a: "Yes. In weaving villages around Sambalpur and Bargarh you can watch the work and buy directly. Ask us to add a village visit." },
      { q: "Is Sambalpur worth adding to a Puri trip?", a: "It is far from the coast, so it suits a longer trip of 7 days or more, or a separate trip to western Odisha." },
    ],
  },
};

/** The guide for a place, if one has been written. */
export const guideFor = (slug: string): DestinationGuide | undefined => destinationGuides[slug];
