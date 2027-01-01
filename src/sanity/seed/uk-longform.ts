import { stagingBlogFaqIntro, stagingBlogFaqs } from "@/sanity/seed/staging-faqs";

type SeedDocument = {
  _id: string;
  _type: string;
  [key: string]: unknown;
};

type Block = {
  _type: "block";
  _key: string;
  style: "normal" | "h2" | "h3";
  markDefs: [];
  children: Array<{
    _type: "span";
    _key: string;
    text: string;
    marks: [];
  }>;
};

const UK_COUNTRY_ID = "country-gb";
const AUTHOR_ID = "author-james-carter";

export const ukLongformSeedId = "seed-blog-uk-longform";
export const stagingFeaturedBlogPatchId = "seed-blog-featured";
export const FEATURED_UK_BLOG_IDS = new Set([
  "blog-gb-budget-car-hire",
  "blog-gb-highlands-road-trip",
  "blog-gb-cotswolds-drive",
]);

export const ukExtraCategories = [
  {
    slug: "road-rules",
    title: "Road rules",
    description:
      "UK driving rules, city charges, and what a visiting driver needs before leaving the car park.",
  },
  {
    slug: "airport-rentals",
    title: "Airport rentals",
    description:
      "Pickup desks, shuttle times, and handover checks at UK airports.",
  },
  {
    slug: "insurance",
    title: "Insurance",
    description:
      "Excess, deposits, extra cover, and the paperwork that sits behind a UK hire.",
  },
  {
    slug: "family-trips",
    title: "Family trips",
    description:
      "Child seats, boot space, and slower itineraries for families hiring in the UK.",
  },
  {
    slug: "scenic-drives",
    title: "Scenic drives",
    description:
      "Weekend routes, overnight stops, and realistic driving days across Britain.",
  },
  {
    slug: "budget-travel",
    title: "Budget travel",
    description:
      "Ways to keep UK car hire, fuel, parking, and toll costs under control.",
  },
] as const;

function slug(current: string) {
  return { _type: "slug" as const, current };
}

function ref(id: string) {
  return { _type: "reference" as const, _ref: id };
}

function block(
  key: string,
  text: string,
  style: Block["style"] = "normal",
): Block {
  return {
    _type: "block",
    _key: key,
    style,
    markDefs: [],
    children: [
      {
        _type: "span",
        _key: `${key}-span`,
        text,
        marks: [],
      },
    ],
  };
}

function articleBody(
  prefix: string,
  sections: ReadonlyArray<{
    heading?: string;
    paragraphs: readonly string[];
  }>,
): Block[] {
  const blocks: Block[] = [];
  sections.forEach((section, sectionIndex) => {
    if (section.heading) {
      blocks.push(
        block(`${prefix}-h-${sectionIndex}`, section.heading, "h2"),
      );
    }
    section.paragraphs.forEach((paragraph, paragraphIndex) => {
      blocks.push(
        block(`${prefix}-p-${sectionIndex}-${paragraphIndex}`, paragraph),
      );
    });
  });
  return blocks;
}

const ukLongformPosts = [
  {
    id: "blog-gb-driving-on-the-left",
    title: "Driving on the left: a first-timer guide for UK rentals",
    slug: "uk-driving-on-the-left-first-timer-guide",
    category: "road-rules",
    publishedAt: "2026-05-02T09:00:00.000Z",
    excerpt:
      "How to settle into left-hand traffic, roundabouts, and narrow British roads on the first day of a UK hire.",
    sections: [
      {
        paragraphs: [
          "Most visitors who hire a car in the United Kingdom already know that traffic keeps to the left. The harder part is doing it when you are tired, the sat-nav is talking, and the first junction after the rental desk is a roundabout. Give yourself a quiet first hour. Leave the airport or city depot with a short route, keep the radio off, and treat the first twenty minutes as practice rather than progress.",
          "The driver sits on the right of the car, so the kerb is closer than you expect on the left and oncoming traffic is closer than you expect on the right. Take corners slowly until that picture feels normal. If a passenger can help, ask them to watch the left wing mirror in tight streets and to read road signs out loud. That small division of labour prevents a lot of scraped alloys.",
        ],
      },
      {
        heading: "Roundabouts without the panic",
        paragraphs: [
          "British roundabouts look simple on a map and busy in real life. Give way to traffic already on the roundabout, which approaches from your right. Indicate left when you are about to leave, and do not change lanes at the last second. If you miss the exit, stay on and go around again. That is slower and safer than cutting across two lanes.",
          "On multi-lane roundabouts, follow the lane arrows on the approach rather than guessing from the sat-nav arrow alone. A left-hand lane is usually for the first exits, and the right-hand lane is for later exits or a full turn. When the paint is worn, watch the cars in front and match their lane unless a sign says otherwise.",
        ],
      },
      {
        heading: "Speed, cameras, and village roads",
        paragraphs: [
          "Speed limits are posted in miles per hour. A national speed limit sign, a white circle with a black diagonal stripe, usually means 60 mph on a single carriageway and 70 mph on a dual carriageway or motorway, unless a lower limit is signed. In towns the limit is often 30 mph, and some residential streets now use 20 mph. Cameras are common, including average-speed cameras on roadworks.",
          "Country lanes can be one car wide, with passing places cut into the hedge. If you meet another vehicle, the driver nearer a passing place should reverse into it. Do not assume the other driver will reverse just because you are the visitor. Use the horn sparingly, keep dipped headlights on in poor weather, and leave more following distance than you would at home on wet tarmac.",
        ],
      },
      {
        heading: "What to do on day one",
        paragraphs: [
          "Photograph the car before you leave the desk, including wheels, bumpers, and the fuel gauge. Set the mirrors, pair your phone only when parked, and check that the lights and wipers work. Then drive a short loop near the pickup point before joining a motorway. If anything feels wrong, go back. A calm first hour is worth more than arriving ten minutes earlier at the hotel.",
          "Keep your licence, passport or ID, and the rental agreement in the car. If you wear glasses for driving, the same rule applies in the UK. Seat belts are compulsory for every occupant. Using a handheld phone while driving is illegal, including while you are queued in traffic. Plan the route, then put the phone in a cradle before you move.",
        ],
      },
    ],
  },
  {
    id: "blog-gb-london-ulez-congestion",
    title: "London congestion, ULEZ, and rental cars",
    slug: "london-congestion-ulez-rental-cars",
    category: "road-rules",
    publishedAt: "2026-05-04T09:00:00.000Z",
    excerpt:
      "What the Congestion Charge and ULEZ mean when you drive a hire car into London, and how to avoid an unexpected bill.",
    sections: [
      {
        paragraphs: [
          "London is the UK city where a rental car can quietly become expensive even before you park. Two separate schemes matter: the Congestion Charge in the central zone, and the Ultra Low Emission Zone, usually called ULEZ, which now covers a much wider area. A hire car can be liable for both on the same day. The rental company may pay the charge and add an admin fee, or it may expect you to pay Transport for London yourself.",
          "Ask at pickup, in writing if you can, whether the car is already registered for automatic payment and what fee the company adds. Do not assume a modern-looking car is automatically exempt. Check the number plate on the official TfL vehicle checker before you drive in. Rules and daily charges change, so treat any blog figure as a prompt to verify, not as the live tariff.",
        ],
      },
      {
        heading: "Congestion Charge and ULEZ are not the same",
        paragraphs: [
          "The Congestion Charge applies to a smaller central area on the days and hours TfL publishes. Driving inside that zone without paying can lead to a penalty, which the rental company will usually pass on to you with its own administration charge. ULEZ is about emissions. Most newer petrol and diesel cars meet the standard, but some older vehicles do not, and the zone covers Greater London rather than just the centre.",
          "If you are staying outside the centre and only visiting museums or theatres, compare the cost of driving with the cost of parking plus charges. In many central trips, leaving the hire car at the hotel or at a station car park and using public transport is cheaper and faster. A rental still makes sense for arrival day, a family with luggage, or a trip that continues out of London the next morning.",
        ],
      },
      {
        heading: "Parking is the other London cost",
        paragraphs: [
          "On-street parking in central boroughs is limited, time-restricted, and often resident-only outside the paid bays. Read the sign on the pole, not just the bay markings. Red routes have their own stopping rules. Hotel parking, when it exists, can cost more per night than the daily hire. Ask the hotel for the current rate before you book a car for a city stay.",
          "If you must drive in, pick a car park with a height barrier that fits your vehicle and a payment method you can use. Keep the receipt. Some car parks use number-plate cameras, which is convenient until the rental plate is entered incorrectly. Check the plate on the ticket against the car before you walk away.",
        ],
      },
      {
        heading: "A simple London plan",
        paragraphs: [
          "Collect the car only if the rest of the trip needs it. If London is a two-night city break followed by the countryside, consider picking the car up on the morning you leave. That one decision can remove Congestion Charge, ULEZ admin, and two nights of parking from the bill.",
          "If you do drive in, check both schemes, confirm who pays, avoid peak hours where you can, and keep screenshots of any payment confirmation. When the rental invoice arrives later with a charge you do not recognise, those screenshots are what let you query it quickly.",
        ],
      },
    ],
  },
  {
    id: "blog-gb-heathrow-pickup",
    title: "Collecting a hire car at Heathrow without losing the afternoon",
    slug: "heathrow-hire-car-pickup-guide",
    category: "airport-rentals",
    publishedAt: "2026-05-06T09:00:00.000Z",
    excerpt:
      "A practical Heathrow pickup plan covering terminals, shuttle desks, documents, and the first miles onto the motorway.",
    sections: [
      {
        paragraphs: [
          "Heathrow is large enough that the rental desk is rarely beside the arrivals door. After a long flight, the difference between a smooth pickup and a lost afternoon is usually preparation: knowing which terminal you land at, whether the desk is in the terminal or on a shuttle, and which documents the company will ask to see. Read the voucher the night before, not while you are standing at the carousel.",
          "Most major rental firms use the Heathrow car rental centre or an equivalent off-terminal site. Follow the signs for car hire after customs, then take the shuttle or walk the signed route. Allow extra time if you land in the evening, if you are travelling with children, or if several flights arrive together. A queue at the desk is normal. A missing document is what turns that queue into a problem.",
        ],
      },
      {
        heading: "Documents and payment",
        paragraphs: [
          "Bring the driving licence, passport or national ID, the booking voucher, and the credit card used for the booking. Some companies refuse debit cards for the deposit, or they accept them only with extra checks. The name on the card should match the main driver. If a second driver will share the trip, that person usually needs to be present with their own licence.",
          "If your licence is not in English, or if you hold a licence from outside the UK, check the rental company's rules before travel. An International Driving Permit is required or recommended for some licences. Do not leave this until the desk. A refused handover after a long-haul flight is an expensive lesson.",
        ],
      },
      {
        heading: "Inspect the car before you drive off",
        paragraphs: [
          "Walk around the car in the pickup bay and photograph every panel, the wheels, the windscreen, and the interior. Check that existing marks are on the rental sheet. Confirm the fuel policy: full-to-full is the easiest to close out later. Look in the boot for a spare or a sealant kit, a locking wheel nut if the car has alloys, and the charging cable if you hired an electric car.",
          "Set the sat-nav to avoid an immediate motorway merge if you are still adjusting to driving on the left. Heathrow's surrounding roads are busy, well signed, and unforgiving of last-second lane changes. If you need central London, decide before you leave whether you are driving in that day or staying near the airport for the first night.",
        ],
      },
      {
        heading: "Returning to Heathrow",
        paragraphs: [
          "On the way back, follow the rental return signs rather than the terminal drop-off signs. They are not the same road. Fill the tank if your contract requires it, keep the fuel receipt, and allow time for the shuttle back to departures. Photograph the car again in the return bay, including the fuel gauge and mileage.",
          "If the desk is closed, follow the after-hours return instructions exactly and keep the keys in the marked drop box. A rushed return is when damage disputes start. Ten extra minutes at the end of the trip is cheaper than a letter two weeks later.",
        ],
      },
    ],
  },
  {
    id: "blog-gb-manchester-airport-pickup",
    title: "Manchester Airport car hire: pickup, roads, and first stops",
    slug: "manchester-airport-car-hire-pickup",
    category: "airport-rentals",
    publishedAt: "2026-05-08T09:00:00.000Z",
    excerpt:
      "How to collect a rental at Manchester Airport and start a northern England trip without a stressful first hour.",
    sections: [
      {
        paragraphs: [
          "Manchester Airport is a practical starting point for the Peak District, the Lake District, Yorkshire, and the cities of the North West. The rental process is familiar if you have hired at another UK airport, but the first roads out of the airport are busy and the weather can change the drive north very quickly. Plan the pickup as carefully as the route.",
          "Check whether your desk is in the terminal or on a shuttle. Keep the booking reference offline in case airport Wi-Fi is slow. If you land late, confirm the desk hours. Some counters close earlier than the last arrival, and an after-hours collection needs a separate instruction on the voucher.",
        ],
      },
      {
        heading: "Handover checks that matter in the North",
        paragraphs: [
          "Ask for a car that matches the trip. A compact hatchback is fine for Manchester and Liverpool. A family heading into the Lakes with luggage and wet coats will be happier with a larger boot. If you booked an estate or SUV, confirm that is what you are given before you sign. Upgrades happen, but so do substitutions.",
          "In cooler months, check that the demister, lights, and wipers work before you leave the bay. Spray on the M56 and the roads towards the hills can be heavy. If the car has a space-saver spare, note that in your phone. Rural recoveries take longer than city ones, and knowing what is in the boot saves a call later.",
        ],
      },
      {
        heading: "The first drive from the airport",
        paragraphs: [
          "Do not make the first stop a difficult city-centre hotel unless you have to. Manchester city parking is easier with a booked car park than with a hopeful loop of one-way streets. If your first night is in the Peak District or the Lakes, consider a supermarket stop on the edge of the city, then drive on while it is still light if you can.",
          "Motorway driving here is straightforward if you keep left except when overtaking. Junctions come quickly around Manchester, so set the route before you join. If you miss an exit, continue to the next one. The local roads will bring you back more safely than a sudden lane change.",
        ],
      },
      {
        heading: "Returning to Manchester Airport",
        paragraphs: [
          "Build in time for traffic on the M60 and the airport approach, especially on Sunday evenings and bank holidays. Follow car rental return signs, refuel if required, and leave a buffer for the shuttle. If you are flying from a specific terminal, confirm the walking time from the rental return so the last hour of the trip stays calm.",
          "Photograph the car, the fuel gauge, and the mileage at return, just as you did at pickup. Northern trips often mean muddy wheels and wet interiors. A clear set of photos is the simplest way to show the condition you handed back.",
        ],
      },
    ],
  },
  {
    id: "blog-gb-insurance-excess",
    title: "UK car hire insurance, excess, and deposits explained",
    slug: "uk-car-hire-insurance-excess-deposits",
    category: "insurance",
    publishedAt: "2026-05-10T09:00:00.000Z",
    excerpt:
      "A plain-language guide to collision damage waiver, excess, deposits, and the extra cover desks offer at pickup.",
    sections: [
      {
        paragraphs: [
          "UK rental prices on a comparison site rarely tell the whole insurance story. The daily rate often includes basic cover with a high excess, which is the amount you pay towards damage or theft before the policy covers the rest. At the desk you may be offered a waiver that reduces that excess, sometimes to zero. The right choice depends on the car, the trip, and any cover you already hold.",
          "Read the booking voucher before you travel. Look for the excess amount, the deposit, the fuel policy, and whether glass, tyres, and the roof are included. Those four items cause more disputes than the headline daily price. If a term is unclear, email the supplier and keep the reply.",
        ],
      },
      {
        heading: "Excess, deposit, and the card hold",
        paragraphs: [
          "The deposit is usually a hold on the main driver's credit card, not a charge, unless something goes wrong. The hold can be large, especially on a premium car. Make sure the card has enough available credit for the hold plus hotels and fuel. A debit card may be refused, or it may be accepted with a higher hold and extra ID checks.",
          "If you buy excess waiver at the desk, the hold may drop. If you rely on a separate excess policy bought online, the desk may still hold the full excess and you claim later. That is normal. Budget for the hold even when you believe you are covered. A declined card can stop the rental entirely.",
        ],
      },
      {
        heading: "What basic cover often leaves out",
        paragraphs: [
          "Windscreens, tyres, wheels, the underbody, and the roof are common exclusions or limited items. A stone chip on a motorway can become a bill if glass is not covered. Alloy wheels are easy to mark on British kerbs. Photograph the wheels at pickup and return, and park with more care than you would on a wide road at home.",
          "Personal belongings are usually not covered by the rental policy. Do not leave bags on show, especially at viewpoints and city hotels. Breakdown assistance is often included, but read how to call it. Using an unauthorised garage can complicate a claim.",
        ],
      },
      {
        heading: "How to decide at the desk",
        paragraphs: [
          "If the trip is short, the car is modest, and you can comfortably carry the excess, basic cover plus careful driving may be enough. If you are driving rural roads, parking in tight cities, or sharing the car with several drivers, reducing the excess can be worth the extra daily cost. Ask for the price in writing and the excess that remains after the waiver.",
          "Never sign a damage sheet you have not checked. If the desk is busy, take the extra two minutes. Insurance on a UK hire is mostly about clarity: know the excess, know the hold, know what is excluded, and keep photos. That is more useful than buying every optional product on the counter.",
        ],
      },
    ],
  },
  {
    id: "blog-gb-family-road-trip",
    title: "Planning a UK family road trip with a rental car",
    slug: "uk-family-road-trip-rental-car",
    category: "family-trips",
    publishedAt: "2026-05-12T09:00:00.000Z",
    excerpt:
      "How to plan driving days, rest stops, and overnight bases when you hire a car for a family trip around the UK.",
    sections: [
      {
        paragraphs: [
          "A family road trip in the UK works best when the driving days are shorter than the map suggests. Distances look modest, but school-holiday traffic, caravan routes, and lunch stops stretch a two-hour drive into most of a morning. Build the itinerary around one main outing a day, not three. Children remember the beach, the castle, or the lake more than the motorway miles between them.",
          "Choose overnight bases that reduce packing. Two or three nights in one town is kinder than a new hotel every evening. From a base in York, the Lakes, or the Cotswolds you can still see a lot without living out of the boot. A rental car gives you that flexibility. It does not require you to use every hour of it.",
        ],
      },
      {
        heading: "Pick the car around the family, not the photo",
        paragraphs: [
          "Count people, cases, a pushchair, and any child seats before you book. A car that seats five can still fail a family if the boot only takes two cabin bags. If you need ISOFIX points, confirm they are fitted. If you need a seven-seater, check that the rear seats leave usable luggage space when they are up.",
          "Automatic cars are easier for many visiting drivers, especially in city traffic and on hills. They can cost more and sell out in peak weeks, so book early. If you are happy with a manual, say so and save the difference. Either way, sit in the car at pickup and check that every child seat fits before you leave the bay.",
        ],
      },
      {
        heading: "Child seats and comfort",
        paragraphs: [
          "UK law requires the correct child restraint for the child's age and size. Rental companies can supply seats, usually for a daily fee, but availability is not guaranteed unless the seat is confirmed on the voucher. Bring your own only if you are sure it is approved for UK use and that you can fit it correctly. A poorly fitted seat is not a saving.",
          "Pack a small cabin bag that stays in the passenger cabin: water, snacks, wipes, a change of clothes, and any medication. Motorway services are frequent, but a tired child does not care that the next services are twelve miles away. Plan a stop every ninety minutes on longer days, even if the adults could keep going.",
        ],
      },
      {
        heading: "A calmer family itinerary",
        paragraphs: [
          "Arrive at attractions earlier in the day, keep one afternoon unplanned, and avoid driving into a new city at dusk if the driver does not know the streets. Book parking with the hotel or attraction where you can. A family carrying bags in the rain will remember a long walk from a distant car park.",
          "At the end of each day, refuel before the tank is low if you are heading into a rural area the next morning. Then put the route for tomorrow into the sat-nav while you are parked. Family trips feel easier when the adults are not solving logistics at the kerb.",
        ],
      },
    ],
  },
  {
    id: "blog-gb-family-cars",
    title: "Choosing a family rental car for UK roads",
    slug: "choosing-family-rental-car-uk-roads",
    category: "family-trips",
    publishedAt: "2026-05-14T09:00:00.000Z",
    excerpt:
      "Boot space, rear doors, child seats, and fuel type: how to choose a hire car that actually works for a UK family trip.",
    sections: [
      {
        paragraphs: [
          "The best family rental in the UK is the one that swallows the luggage and still feels easy on a narrow high street. Brochure photos favour SUVs, but a well-chosen estate or large hatchback is often simpler to park in a cathedral city and cheaper to fuel for a week. Start with the boot and the rear doors, then think about style.",
          "Write down what must fit: number of passengers, case sizes, pushchair, and whether a rear-facing seat will steal front passenger legroom. Then book a car class that matches that list, with a note that you can accept a similar or larger model. Vague bookings are how families end up with a car that technically seats everyone and practically does not.",
        ],
      },
      {
        heading: "Hatchback, estate, SUV, or people carrier",
        paragraphs: [
          "A large hatchback suits two adults and one or two children on a city-and-coast trip with light luggage. An estate is the quiet winner for longer UK holidays because the boot is long, the roof is not awkwardly high for car parks, and the car still drives like an ordinary family car. An SUV helps if you want a higher seating position, but many UK lanes and multi-storey car parks are tight, so size still matters.",
          "A people carrier or seven-seater is the right tool for three children, grandparents, or a trip with sports kit. Check the boot with all seats in use. Some seven-seaters have almost no luggage space until the third row is folded, which defeats the point if every seat is occupied.",
        ],
      },
      {
        heading: "Doors, seats, and daily use",
        paragraphs: [
          "Rear doors that open wide make child-seat fitting much easier in a hotel car park. Sliding doors on some people carriers are even better in tight bays. Look for rear air vents on summer trips and a simple infotainment system that does not need a manual. You will use the car every day, so small comforts add up.",
          "If anyone in the family gets travel sick, a car with a clear view out and a smooth ride matters more than a sporty engine. Sit the most sensitive passenger where they can see the road ahead. Keep the cabin cool, and plan stops before anyone feels unwell.",
        ],
      },
      {
        heading: "Fuel and charging on a family route",
        paragraphs: [
          "Petrol and diesel remain the simplest choice if your route is rural and the days are long. An electric car can work well on a planned itinerary with hotel charging, but it needs more thought around school-holiday queues at rapid chargers. If you hire electric, confirm the cable type, the expected range in cold weather, and at least one backup charging stop on each long day.",
          "Whatever you book, walk around the car at pickup with the family and load the boot once before you leave. If the cases do not fit, deal with it in the rental bay. Discovering the problem at the hotel, in the rain, is how a good trip starts badly.",
        ],
      },
    ],
  },
  {
    id: "blog-gb-cotswolds-drive",
    title: "A Cotswolds weekend drive from London or Birmingham",
    slug: "cotswolds-weekend-drive-rental-car",
    category: "scenic-drives",
    publishedAt: "2026-05-16T09:00:00.000Z",
    excerpt:
      "A realistic Cotswolds driving weekend with village stops, parking notes, and a route that does not try to see everything.",
    sections: [
      {
        paragraphs: [
          "The Cotswolds are made for a rental car. Villages sit close together, railway stations do not serve most of them well, and the pleasure is in the lanes between honey-coloured towns. The mistake is trying to collect every famous name in one weekend. Pick a base, drive a small loop each day, and leave time to walk. The stone villages look better on foot than through a windscreen.",
          "From London, the drive is often around two hours before Cotswolds traffic and a lunch stop. From Birmingham it can be shorter. Start early on Saturday if you can. Popular villages fill their small car parks by late morning in good weather, and circling for a space is a poor use of a short break.",
        ],
      },
      {
        heading: "A simple two-day shape",
        paragraphs: [
          "Day one can be an arrival loop: a market town for lunch, one village walk, and an early check-in. Stow-on-the-Wold, Bourton-on-the-Water, and Burford are popular for a reason, but they are also the busiest. Pair one well-known stop with a quieter village nearby so the day still feels like the countryside rather than a queue.",
          "Day two is for a longer scenic drive with a picnic or a pub lunch. Lanes are narrow, so keep speeds down and use passing places properly. If you meet a tractor, wait. The driver knows the road, and there is no prize for rushing a blind bend between stone walls.",
        ],
      },
      {
        heading: "Parking, fuel, and Sunday hours",
        paragraphs: [
          "Village parking is often a small pay-and-display car park or a few spaces near the green. Carry a card and some coins. Do not block farm gates or park on verges where the road is already tight. In busy periods, arrive before 10am or after 3pm and you will enjoy the same streets with less pressure.",
          "Fuel stations are easy enough near the larger towns and thinner in the deeper countryside. Fill up before a Sunday evening drive back to the city. Many village cafes close earlier than city restaurants, especially outside summer, so plan lunch rather than assuming a kitchen will still be open.",
        ],
      },
      {
        heading: "Why a rental car fits this trip",
        paragraphs: [
          "Public transport can get you to a few Cotswolds towns, then stops being convenient. A hire car lets you stay in a village inn, reach a garden or viewpoint, and change plans if the weather turns. Choose a compact or mid-size car rather than a large SUV. The lanes and car parks are the constraint, not the motorway miles.",
          "On the drive home, leave a buffer. Sunday traffic towards London or Birmingham builds quickly. A Cotswolds weekend should end with a calm motorway stretch, not a missed train or a rushed airport return.",
        ],
      },
    ],
  },
  {
    id: "blog-gb-highlands-road-trip",
    title: "A Scottish Highlands road trip with a rental car",
    slug: "scottish-highlands-road-trip-rental-car",
    category: "scenic-drives",
    publishedAt: "2026-05-18T09:00:00.000Z",
    excerpt:
      "How to plan Highland driving days, single-track roads, weather, and overnight stops when you hire a car in Scotland.",
    sections: [
      {
        paragraphs: [
          "The Highlands reward a rental car more than almost any other UK trip. The scenery sits between places, not only in towns, and many of the best stops have no useful public transport. The same landscape also asks more of the driver: longer distances, changeable weather, single-track roads, and fuel stops that are farther apart than visitors expect.",
          "Start with fewer miles than the map encourages. A day that looks like four hours of driving can become six once you stop for viewpoints, wait on a single-track section, and slow down in rain. Book accommodation before peak summer weekends. Highland towns are small, and a late arrival with no room is a real risk.",
        ],
      },
      {
        heading: "Single-track roads and passing places",
        paragraphs: [
          "Many Highland roads are single-track with passing places. Drive slowly enough to stop. If you see an oncoming car, pull into a passing place on your left, or wait opposite one on your right so the other driver can use it. Never park in a passing place. They are for traffic, emergency vehicles, and livestock movements, not for photographs.",
          "Sheep and deer are common, especially at dawn and dusk. If you see one animal, expect more. Use the horn only if you must. On descents, use a lower gear rather than riding the brakes. Mist can arrive quickly even on a bright morning, so keep lights on and drop your speed before the view disappears.",
        ],
      },
      {
        heading: "Fuel, food, and daylight",
        paragraphs: [
          "Fill the tank when it drops towards half, not when the warning light appears. Some stretches have long gaps between stations, and Sunday hours can be short. Carry water and snacks. A closed cafe in a glen is charming until someone in the car is hungry and the next village is forty minutes away.",
          "In summer the long evenings help, but you still should not plan a first visit to a remote road after dark. In winter, daylight is short, some smaller roads are untreated, and a compact car with ordinary tyres is not a mountain vehicle. Check the forecast, and be willing to shorten the day.",
        ],
      },
      {
        heading: "Choosing the car and the loop",
        paragraphs: [
          "A comfortable mid-size car is enough for most Highland itineraries on main routes. You do not need a large SUV unless you have a full family and luggage. What you do need is good visibility, reliable wipers, and a boot that keeps wet coats off the seats. Confirm the spare wheel or sealant kit before you leave Inverness, Glasgow, or Edinburgh.",
          "A classic first loop might run from Inverness towards Loch Ness, the west coast, and back through Speyside, with two or three overnight stops. Treat that as a sketch, not a race. The Highlands are better when the rental car is a way to linger, not a machine for collecting miles.",
        ],
      },
    ],
  },
  {
    id: "blog-gb-budget-car-hire",
    title: "How to keep UK car hire costs down",
    slug: "keep-uk-car-hire-costs-down",
    category: "budget-travel",
    publishedAt: "2026-05-20T09:00:00.000Z",
    excerpt:
      "Practical ways to cut the real cost of a UK rental, from pickup location and fuel policy to parking, charges, and extras.",
    sections: [
      {
        paragraphs: [
          "The cheapest daily rate is not always the cheapest UK trip. Airport surcharges, city charges, parking, fuel, child seats, and desk extras can double a bargain booking. The useful budget is the total cost of having the car, not the number on the first search result. Build that total before you pay.",
          "Start with whether you need the car for the whole stay. A week in London plus two days in the countryside is often cheaper as trains plus a short rental than as seven days of city parking. Collect the car when the driving starts. Return it before the expensive nights begin.",
        ],
      },
      {
        heading: "Where you collect the car",
        paragraphs: [
          "Airport desks are convenient and often dearer. A city or neighbourhood branch can be cheaper if you can reach it easily with luggage. Compare both, including the cost of getting there. A lower rate that requires a taxi across town can erase the saving.",
          "Booking early usually helps in school holidays and around bank holidays. Last-minute cars do appear, but the cheap classes go first, and a forced upgrade is not a saving. If your dates are flexible, midweek pickup and return can cost less than a Friday-to-Sunday hire.",
        ],
      },
      {
        heading: "Fuel, extras, and deposits",
        paragraphs: [
          "Choose a full-to-full fuel policy where you can, then refill near the return point and keep the receipt. Prepaid fuel is only good value if you return the tank nearly empty, which is hard to judge. Avoid buying extras at the desk that you can arrange in advance for less, such as a child seat or an additional driver, but only skip them if the booking already confirms what you need.",
          "Read the excess and the deposit. A very cheap rental with a huge excess can become expensive if you buy waiver at the counter without comparing. If you already have cover, understand whether the desk will still hold the full amount. A budget plan that ignores the card hold is not a complete plan.",
        ],
      },
      {
        heading: "Daily costs once you are driving",
        paragraphs: [
          "Fuel in the UK is sold by the litre, and motorway services are usually dearer than supermarket stations a short detour away. Parking is the cost that surprises city visitors most. Check hotel parking, park-and-ride, and whether a central stay really needs the car overnight.",
          "Watch for tolls, the Dartford Crossing or similar local charges, and London schemes if your route goes there. Pay on time. Penalty notices plus rental admin fees are one of the most avoidable costs on a UK trip. A little planning keeps the hire car as the useful part of the holiday, not the surprise on the statement.",
        ],
      },
    ],
  },
] as const;

export function ukLongformSeedDocuments(): SeedDocument[] {
  const documents: SeedDocument[] = [
    {
      _id: ukLongformSeedId,
      _type: "seed",
      title: "UK long-form blog mock data",
    },
  ];

  for (const category of ukExtraCategories) {
    documents.push({
      _id: `category-gb-${category.slug}`,
      _type: "category",
      title: category.title,
      slug: slug(category.slug),
      description: category.description,
      country: ref(UK_COUNTRY_ID),
    });
  }

  for (const post of ukLongformPosts) {
    documents.push({
      _id: post.id,
      _type: "blog",
      title: post.title,
      slug: slug(post.slug),
      excerpt: post.excerpt,
      publishedAt: post.publishedAt,
      featured: FEATURED_UK_BLOG_IDS.has(post.id),
      country: ref(UK_COUNTRY_ID),
      category: ref(`category-gb-${post.category}`),
      author: ref(AUTHOR_ID),
      faqIntro: stagingBlogFaqIntro,
      faqs: stagingBlogFaqs(),
      body: articleBody(post.id, post.sections),
    });
  }

  return documents;
}
