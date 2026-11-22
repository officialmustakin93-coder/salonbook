import mongoose, { Types } from "mongoose";
import { connectDatabase } from "../config/database.js";
import { Salon, type SalonFields } from "../models/salon.model.js";
import {
  Service,
  type ServiceCategory,
  type ServiceFields,
} from "../models/service.model.js";
import {
  Specialist,
  type SpecialistFields,
} from "../models/specialist.model.js";

type SpecialistSeed = {
  id: string;
  name: string;
  specialty: string;
  image: string;
  isOwner?: boolean;
};

type SalonSeed = {
  id: string;
  name: string;
  location: string;
  detail: string;
  image: string;
  specialists: SpecialistSeed[];
};

type ServiceSeed = {
  id: string;
  category: "hair" | "nail" | "skin";
  name: string;
  description: string;
  price: string;
  image: string;
};

const salonSeeds: SalonSeed[] = [
  {
    id: "the-garden-room",
    name: "The Garden Room",
    location: "Gulshan · Dhaka",
    detail: "A calm, light-filled space for considered hair and skin rituals.",
    image:
      "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=1000&q=85",
    specialists: [
      {
        id: "nazia-ayesha-rahman",
        name: "Nazia Ayesha Rahman",
        specialty: "Hair color & styling",
        image:
          "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=700&q=85",
        isOwner: true,
      },
      {
        id: "aisha-rahman",
        name: "Aisha Rahman",
        specialty: "Hair color & styling",
        image:
          "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=700&q=85",
      },
      {
        id: "nadia-hasan",
        name: "Nadia Hasan",
        specialty: "Skin & facial rituals",
        image:
          "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=700&q=85",
      },
      {
        id: "tasmia-noor",
        name: "Tasmia Noor",
        specialty: "Nail artistry",
        image:
          "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=85",
      },
      {
        id: "sohana-rahman",
        name: "Sohana Rahman",
        specialty: "Hair treatments",
        image:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=85",
      },
    ],
  },
  {
    id: "maison-belle",
    name: "Maison Belle",
    location: "Banani · Dhaka",
    detail: "Modern artistry and personal service in the heart of the city.",
    image:
      "https://images.unsplash.com/photo-1633681926022-84c23e8cb3fd?auto=format&fit=crop&w=1000&q=85",
    specialists: [
      {
        id: "nazia-hasan",
        name: "Nazia Hasan",
        specialty: "Skin & facial rituals",
        image:
          "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=700&q=85",
        isOwner: true,
      },
      {
        id: "samira-hossain",
        name: "Samira Hossain",
        specialty: "Hair styling",
        image:
          "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=700&q=85",
      },
      {
        id: "maliha-sultana",
        name: "Maliha Sultana",
        specialty: "Facial treatments",
        image:
          "https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=700&q=85",
      },
      {
        id: "sabrina-akter",
        name: "Sabrina Akter",
        specialty: "Hair color",
        image:
          "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=700&q=85",
      },
      {
        id: "arif-hasan",
        name: "Arif Hasan",
        specialty: "Modern grooming",
        image:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=85",
      },
    ],
  },
  {
    id: "style-house",
    name: "Style House",
    location: "Dhanmondi · Dhaka",
    detail: "A welcoming studio for your everyday care and special moments.",
    image:
      "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1000&q=85",
    specialists: [
      {
        id: "farhan-karim",
        name: "Farhan Karim",
        specialty: "Modern grooming",
        image:
          "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=700&q=85",
        isOwner: true,
      },
      {
        id: "omar-rahman",
        name: "Omar Rahman",
        specialty: "Haircut & beard trim",
        image:
          "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=85",
      },
      {
        id: "shakib-ahmed",
        name: "Shakib Ahmed",
        specialty: "Classic barbering",
        image:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=85",
      },
      {
        id: "rida-islam",
        name: "Rida Islam",
        specialty: "Hair styling",
        image:
          "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=85",
      },
      {
        id: "sadia-khan",
        name: "Sadia Khan",
        specialty: "Facial & skin care",
        image:
          "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=700&q=85",
      },
    ],
  },
];

const serviceSeeds: ServiceSeed[] = [
  {
    id: "haircut",
    category: "hair",
    name: "Haircut",
    description: "A tailored cut with a polished, easy-to-wear finish.",
    price: "৳ 1,200",
    image:
      "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "hair-styling",
    category: "hair",
    name: "Hair Styling",
    description: "A beautiful blowout and finishing touches for any occasion.",
    price: "৳ 900",
    image:
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "beard-trim",
    category: "hair",
    name: "Beard Trim",
    description: "Clean lines and a considered shape, finished with care.",
    price: "৳ 650",
    image:
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "hair-color",
    category: "hair",
    name: "Hair Color",
    description: "A consultation-led color service for a luminous finish.",
    price: "৳ 3,500",
    image:
      "https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "hair-treatment",
    category: "hair",
    name: "Hair Treatment",
    description: "A nourishing ritual that restores softness and shine.",
    price: "৳ 1,800",
    image:
      "https://images.unsplash.com/photo-1633681926022-84c23e8cb3fd?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "manicure",
    category: "nail",
    name: "Manicure",
    description: "Thoughtful nail and hand care with a beautifully neat finish.",
    price: "৳ 800",
    image:
      "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "pedicure",
    category: "nail",
    name: "Pedicure",
    description: "A restorative foot-care ritual with a smooth, polished finish.",
    price: "৳ 1,200",
    image:
      "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "nail-art",
    category: "nail",
    name: "Nail Art",
    description: "Personalized details and delicate designs for your nails.",
    price: "৳ 500",
    image:
      "https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "gel-polish",
    category: "nail",
    name: "Gel Polish",
    description: "A glossy, long-wearing color with an immaculate finish.",
    price: "৳ 1,500",
    image:
      "https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "nail-extension",
    category: "nail",
    name: "Nail Extension",
    description: "Beautifully shaped extensions tailored to your preferred look.",
    price: "৳ 2,500",
    image:
      "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "facial",
    category: "skin",
    name: "Facial",
    description: "A restorative facial to leave your skin feeling renewed.",
    price: "৳ 1,800",
    image:
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "deep-cleansing",
    category: "skin",
    name: "Deep Cleansing",
    description: "A thorough cleanse to refresh and rebalance your skin.",
    price: "৳ 2,000",
    image:
      "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "skin-treatment",
    category: "skin",
    name: "Skin Treatment",
    description: "A considered treatment tailored to your skin's needs.",
    price: "৳ 2,500",
    image:
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "face-cleanup",
    category: "skin",
    name: "Face Cleanup",
    description: "A gentle refresh for a clean, comfortable complexion.",
    price: "৳ 1,200",
    image:
      "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "skin-hydration",
    category: "skin",
    name: "Skin Hydration",
    description: "A moisture-focused ritual for a soft, supple glow.",
    price: "৳ 2,200",
    image:
      "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1000&q=85",
  },
];

const specialistProfiles: Record<
  string,
  { title: string; experienceYears: number; bio: string }
> = {
  "aisha-rahman": {
    title: "Senior Hair Stylist",
    experienceYears: 8,
    bio: "Aisha loves creating dimensional color and effortless styles that feel personal and easy to wear.",
  },
  "nadia-hasan": {
    title: "Skin & Facial Specialist",
    experienceYears: 6,
    bio: "Nadia takes a thoughtful, gentle approach to skincare and restorative facial rituals.",
  },
  "farhan-karim": {
    title: "Master Barber",
    experienceYears: 10,
    bio: "Farhan brings a detail-focused eye to modern cuts, classic shapes, and considered grooming.",
  },
};

const serviceCategoryMap: Record<ServiceSeed["category"], ServiceCategory> = {
  hair: "Hair",
  nail: "Nail",
  skin: "Skin",
};

function validateSeedData(): void {
  if (salonSeeds.length !== 3) {
    throw new Error("Expected exactly three salon seed records.");
  }

  for (const salon of salonSeeds) {
    const ownerCount = salon.specialists.filter(
      (specialist) => specialist.isOwner,
    ).length;
    if (salon.specialists.length !== 5 || ownerCount !== 1) {
      throw new Error(
        `Salon ${salon.id} must have five specialists and exactly one owner.`,
      );
    }
  }

  if (
    serviceSeeds.length !== 15 ||
    (["hair", "nail", "skin"] as const).some(
      (category) =>
        serviceSeeds.filter((service) => service.category === category).length !==
        5,
    )
  ) {
    throw new Error("Expected five service seed records in each category.");
  }
}

function parsePrice(price: string): number {
  const parsedPrice = Number(price.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
    throw new Error(`Invalid service price: ${price}`);
  }
  return parsedPrice;
}

async function seedDatabase(): Promise<void> {
  validateSeedData();
  await connectDatabase();

  try {
    const salonIds = new Map<string, Types.ObjectId>();

    for (const salon of salonSeeds) {
      const owner = salon.specialists.find(
        (specialist) => specialist.isOwner,
      );
      if (!owner) {
        throw new Error(`Salon ${salon.id} has no owner.`);
      }

      const update: Omit<SalonFields, "phone"> = {
        name: salon.name,
        slug: salon.id,
        description: salon.detail,
        address: salon.location,
        ownerName: owner.name,
        imageUrl: salon.image,
        isActive: true,
      };

      const savedSalon = await Salon.findOneAndUpdate(
        { slug: salon.id },
        { $set: update },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      )
        .select("_id")
        .exec();

      if (!savedSalon) {
        throw new Error(`Could not save salon ${salon.id}.`);
      }
      salonIds.set(salon.id, savedSalon._id);
    }

    for (const salon of salonSeeds) {
      const salonId = salonIds.get(salon.id);
      if (!salonId) {
        throw new Error(`No MongoDB ID was created for salon ${salon.id}.`);
      }

      for (const specialist of salon.specialists) {
        const profile = specialistProfiles[specialist.id];
        const update: Partial<SpecialistFields> = {
          salon: salonId,
          name: specialist.name,
          title: profile?.title ?? specialist.specialty,
          imageUrl: specialist.image,
          specialties: [specialist.specialty],
          isOwner: specialist.isOwner ?? false,
          isActive: true,
        };
        if (profile) {
          update.experienceYears = profile.experienceYears;
          update.bio = profile.bio;
        }

        await Specialist.findOneAndUpdate(
          { salon: salonId, name: specialist.name },
          { $set: update },
          {
            upsert: true,
            returnDocument: "after",
            runValidators: true,
            setDefaultsOnInsert: true,
          },
        ).exec();
      }
    }

    for (const service of serviceSeeds) {
      const update: Omit<ServiceFields, "durationMinutes"> = {
        category: serviceCategoryMap[service.category],
        name: service.name,
        slug: service.id,
        description: service.description,
        price: parsePrice(service.price),
        imageUrl: service.image,
        isActive: true,
      };

      await Service.findOneAndUpdate(
        { slug: service.id },
        { $set: update },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      ).exec();
    }

    process.stdout.write(
      `Seed complete: ${salonSeeds.length} salons, 15 specialists, and ${serviceSeeds.length} services upserted.\n`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase().catch((error: unknown) => {
  const errorType = error instanceof Error ? error.name : "UnknownError";
  process.stderr.write(
    `Database seed failed (${errorType}). No records were deleted; review the seed data and database configuration.\n`,
  );
  process.exitCode = 1;
});
