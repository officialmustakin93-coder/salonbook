export type SalonSpecialist = {
  id: string;
  name: string;
  specialty: string;
  image: string;
  isOwner?: boolean;
};

export type Salon = {
  id: string;
  name: string;
  location: string;
  detail: string;
  image: string;
  specialists: SalonSpecialist[];
};

export const salons: Salon[] = [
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

export const specialists = salons.flatMap((salon) =>
  salon.specialists.map((specialist) => ({
    ...specialist,
    salonId: salon.id,
    salonName: salon.name,
  })),
);

const featuredSpecialistIds = [
  "nazia-ayesha-rahman",
  "nazia-hasan",
  "aisha-rahman",
  "nadia-hasan",
  "farhan-karim",
];

export const featuredSpecialists = specialists
  .filter((specialist) => featuredSpecialistIds.includes(specialist.id))
  .sort(
    (first, second) =>
      featuredSpecialistIds.indexOf(first.id) -
      featuredSpecialistIds.indexOf(second.id),
  );
