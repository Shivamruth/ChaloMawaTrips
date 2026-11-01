
export type TripPhoto = {
  place: string;
  image: string;
  alt: string;
};

export type TripDay = {
  day: string;
  title: string;
  description: string;
  activities: string[];
  photos?: TripPhoto[];
  note?: string;
};

export type Trip = {
  slug: string;
  name: string;
  destination: string;
  category: string;
  status: "Planning" | "Coming Soon";
  duration: string;
  description: string;
  longDescription: string;
  image: string;
  highlights: string[];

  departureCity?: string;
  proposedTravelPeriod?: string;
  groupSize?: string;
  accommodation?: string;
  itinerary?: TripDay[];
  foodPlan?: string[];
  proposedInclusions?: string[];
  potentialExclusions?: string[];
  importantInformation?: string[];

  faqs?: {
    question: string;
    answer: string;
  }[];
};

export const trips: Trip[] = [
  // =========================================
  // GOA
  // =========================================

  {
    slug: "goa",
    name: "Goa - Salt Air & New Faces",
    destination: "Goa",
    category: "Beach Escape",
    status: "Planning",
    duration: "4 nights / 5 days in Goa + overnight bus journeys",

    description:
      "Beach days, coastal discoveries and shared adventures with new people.",

    longDescription:
      "An early concept for a coastal group journey exploring North Goa's beaches, heritage and local experiences. Expect relaxed beach time, sightseeing, local food and opportunities to connect with fellow travellers. The itinerary and arrangements are still being planned, and all activities are subject to final confirmation.",

    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85",

    highlights: [
      "Explore North Goa's scenic beaches",
      "Discover forts, heritage and local culture",
      "Visit popular coastal spots and viewpoints",
      "Enjoy time with fellow solo travellers",
      "Optional nightlife and water activities",
      "Experience a proposed group get-together"
    ],

    departureCity: "Hyderabad",

    proposedTravelPeriod:
      "November 2026 (subject to confirmation)",

    groupSize:
      "Approximately 18 travellers and 2 organisers (proposed)",

    accommodation:
      "Planned shared group accommodation in North Goa, around Candolim or Calangute. The property, room type and sharing arrangements are yet to be confirmed.",

    // =========================================
    // GOA DAY-WISE ITINERARY
    // =========================================

    itinerary: [
      {
        day: "Day 0",
        title: "The journey begins",

        description:
          "Meet your fellow travellers and organisers at the designated boarding point in Hyderabad before beginning the overnight journey to Goa.",

        activities: [
          "Meet-up at the Hyderabad boarding point",
          "Introductions and group coordination",
          "Board the proposed overnight bus to Goa"
        ],

        note:
          "Bus operator, departure time and boarding point are subject to confirmation."
      },

      // DAY 1

      {
        day: "Day 1",
        title: "Hello, Goa!",

        description:
          "Arrive in Goa, transfer to the planned accommodation and ease into the coastal atmosphere. The day is intended to be relaxed, with time to settle in and enjoy the beach.",

        activities: [
          "Arrival and transfer to the accommodation",
          "Check-in, subject to accommodation arrangements",
          "Lunch and free time",
          "Visit Candolim Beach",
          "Enjoy the sunset",
          "Proposed group outing in the evening"
        ],

        note:
          "The evening outing and any nightlife arrangements are optional and subject to venue availability and final planning."
      },

      // DAY 2

      {
        day: "Day 2",
        title: "Forts, roads and beach vibes",

        description:
          "Explore some of North Goa's well-known sights, combining historic forts, scenic roads and beach time.",

        photos: [
          {
            place: "Fort Aguada",
            image:
              "https://commons.wikimedia.org/wiki/Special:FilePath/Fort%20Aguada%20at%20Goa.jpg",
            alt: "Fort Aguada in Goa"
          },
          {
            place: "Chapora Fort",
            image:
              "https://commons.wikimedia.org/wiki/Special:FilePath/Chapora%20Fort%20GOA.jpg",
            alt: "Chapora Fort in Goa"
          }
        ],

        activities: [
          "Visit Fort Aguada",
          "Explore Chapora Fort",
          "Stop at Parra Coconut Tree Road",
          "Spend time at Anjuna Beach",
          "Return to the accommodation",
          "Proposed evening outing"
        ],

        note:
          "The sightseeing sequence may change depending on traffic, weather and local access. Photos are included only for the landmarks with identified destination-specific image files."
      },

      // DAY 3

      {
        day: "Day 3",
        title: "A day by the water",

        description:
          "Spend time around Baga Beach, with the possibility of optional water activities. Later, enjoy some downtime before a proposed group get-together.",

        photos: [
          {
            place: "Baga Beach",
            image:
              "https://commons.wikimedia.org/wiki/Special:FilePath/Baga%20Beach%20Goa.JPG",
            alt: "Baga Beach in Goa"
          }
        ],

        activities: [
          "Visit Baga Beach",
          "Free time by the beach",
          "Optional water activities through authorised operators",
          "Return and relax",
          "Proposed Chalo Mawa Trips house party at a permitted venue"
        ],

        note:
          "Water activities depend on weather, operator availability and safety conditions. The party venue, permissions and arrangements are not confirmed."
      },

      // DAY 4

      {
        day: "Day 4",
        title: "Goa beyond the beaches",

        description:
          "Discover a different side of Goa through its Portuguese-influenced heritage, neighbourhoods and coastline.",

        photos: [
          {
            place: "Fontainhas, Panjim",
            image:
              "https://commons.wikimedia.org/wiki/Special:FilePath/Fontainhas%2C%20Panaji%20%284276231730%29.jpg",
            alt: "Fontainhas heritage neighbourhood in Panjim, Goa"
          },
          {
            place: "Our Lady of Immaculate Conception Church",
            image:
              "https://commons.wikimedia.org/wiki/Special:FilePath/Our%20Lady%20of%20the%20Immaculate%20Conception%20Church%20Goa.jpg",
            alt: "Our Lady of Immaculate Conception Church in Panjim, Goa"
          },
          {
            place: "Miramar Beach",
            image:
              "https://commons.wikimedia.org/wiki/Special:FilePath/Miramar%20beach%20goa.JPG",
            alt: "Miramar Beach in Panjim, Goa"
          }
        ],

        activities: [
          "Explore Fontainhas",
          "Visit Our Lady of Immaculate Conception Church",
          "Spend time at Miramar Beach",
          "Return to the accommodation",
          "Proposed evening outing"
        ],

        note:
          "Any evening outing is optional and subject to availability and final arrangements."
      },

      // DAY 5

      {
        day: "Day 5",
        title: "Until the next trail",

        description:
          "Wrap up the Goa experience, check out and begin the return journey to Hyderabad.",

        photos: [
          {
            place: "Basilica of Bom Jesus",
            image:
              "https://commons.wikimedia.org/wiki/Special:FilePath/Basilica%20Of%20Bom%20Jesus%2C%20Goa.jpg",
            alt: "Basilica of Bom Jesus in Old Goa"
          },
          {
            place: "Sé Cathedral",
            image:
              "https://commons.wikimedia.org/wiki/Special:FilePath/Se%20Cathedral%2Cgoa.jpg",
            alt: "Sé Cathedral in Old Goa"
          }
        ],

        activities: [
          "Breakfast and check-out",
          "Optional visit to Basilica of Bom Jesus and Sé Cathedral, if time permits",
          "Begin the return journey",
          "Proposed overnight bus to Hyderabad"
        ],

        note:
          "The optional heritage visit depends on the final return schedule and available time."
      }
    ],

    // =========================================
    // FOOD PLAN
    // =========================================

    foodPlan: [
      "South Indian breakfast and familiar favourites",
      "North Indian meal options",
      "Opportunities to explore Goan food and seafood",
      "Dietary options and the final meal plan to be confirmed"
    ],

    // =========================================
    // PROPOSED INCLUSIONS
    // =========================================

    proposedInclusions: [
      "Hyderabad to Goa and return bus travel",
      "Four nights of group accommodation",
      "Local transport for planned sightseeing",
      "Organiser support during the group journey",
      "A group get-together, if the venue and arrangements are confirmed",
      "Meals specifically listed in the final trip package"
    ],

    // =========================================
    // POTENTIAL EXCLUSIONS
    // =========================================

    potentialExclusions: [
      "Personal shopping and individual expenses",
      "Alcoholic beverages",
      "Optional water sports and activities",
      "Meals not listed in the final package",
      "Travel insurance",
      "Additional expenses arising from delays or unforeseen circumstances"
    ],

    // =========================================
    // IMPORTANT INFORMATION
    // =========================================

    importantInformation: [
      "The proposed travel period is November 2026; exact dates are not confirmed.",
      "The trip is planned to start from Hyderabad.",
      "The duration is four nights and five days in Goa, in addition to overnight bus journeys.",
      "Accommodation is planned in North Goa around Candolim or Calangute; the property and room-sharing details are not confirmed.",
      "Carry a valid photo ID for travel and check-in.",
      "All travellers must be 20 years or above on the 17 November 2026 departure date. There is no maximum age limit.",
      "Nightlife and water activities are optional and subject to availability, safety conditions and local rules.",
      "The itinerary may change due to weather, traffic, local access or other operational requirements.",
      "Final dates, price, inclusions, exclusions and cancellation/refund terms will be shared before any payment is requested.",
      "Submitting an interest enquiry does not confirm a booking or require payment."
    ],

    // =========================================
    // FREQUENTLY ASKED QUESTIONS
    // =========================================

    faqs: [
      {
        question: "Is there an age requirement for the Goa trip?",
        answer:
          "All travellers must be at least 20 years old on 17 November 2026. There is no maximum age limit."
      },
      {
        question: "Can I join this trip solo?",
        answer:
          "Yes. The idea behind Chalo Mawa Trips is to bring individual travellers together. You do not need to bring a friend to express interest."
      },
      {
        question: "Where will we stay in Goa?",
        answer:
          "The current plan is to arrange shared group accommodation in North Goa, around Candolim or Calangute. The exact property, room type and sharing arrangements are yet to be confirmed."
      },
      {
        question: "How long is the trip?",
        answer:
          "The proposed plan is four nights and five days in Goa, with overnight bus journeys between Hyderabad and Goa."
      },
      {
        question: "Are nightlife activities compulsory?",
        answer:
          "No. Proposed nightlife outings are optional. Final venues and arrangements will depend on availability and local rules."
      },
      {
        question: "Are water sports included?",
        answer:
          "Water activities are currently proposed as optional experiences. Their availability, operators and costs are yet to be confirmed."
      },
      {
        question: "What is the trip price?",
        answer:
          "Pricing has not been finalised. It will be shared once transport, accommodation, activities and other arrangements are confirmed."
      },
      {
        question: "Does submitting an enquiry confirm my seat?",
        answer:
          "No. An enquiry only expresses your interest. Booking details, payment steps and applicable terms will be shared once the trip is finalised."
      }
    ]
  },

  // =========================================
  // COORG
  // =========================================

  {
    slug: "coorg",
    name: "Coorg - Into the Green",
    destination: "Coorg",
    category: "Nature & Slow Travel",
    status: "Coming Soon",
    duration: "Duration to be confirmed",

    description:
      "Misty hills, coffee plantations and peaceful nature experiences.",

    longDescription:
      "A nature-focused group journey inspired by Coorg's green landscapes, coffee-growing regions and scenic viewpoints. The route, travel dates, accommodation and activities are yet to be planned.",

    image:
      "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=85",

    highlights: [
      "Explore coffee-growing landscapes",
      "Enjoy scenic viewpoints",
      "Discover local experiences",
      "Connect with fellow travellers"
    ]
  },

  // =========================================
  // MANALI
  // =========================================

  {
    slug: "manali",
    name: "Manali - The Long Way Up",
    destination: "Manali",
    category: "Mountain Adventure",
    status: "Coming Soon",
    duration: "Duration to be confirmed",

    description:
      "Mountain landscapes, pine forests and a shared Himalayan adventure.",

    longDescription:
      "A proposed mountain escape inspired by Manali and its surrounding Himalayan landscapes. Route, season, accommodation and activities are yet to be finalised.",

    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=85",

    highlights: [
      "Experience mountain scenery",
      "Explore pine forests",
      "Enjoy outdoor activities",
      "Travel with a curated group"
    ]
  }
];
