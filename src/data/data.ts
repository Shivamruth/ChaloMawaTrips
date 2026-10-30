export type Trip = {
  slug: string;
  name: string;
  category: string;
  status: "Planning" | "Coming soon";
  description: string;
  image: string;
  days?: string;
};

export const trips: Trip[] = [
  {
    slug: "goa",
    name: "Goa: Salt Air & New Faces",
    category: "Beach escape",
    status: "Planning",
    description: "Beach days, coastal discoveries, shared adventures, and evenings spent getting to know your fellow travellers.",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85"
  },
  {
    slug: "coorg",
    name: "Coorg: Into the Green",
    category: "Nature & slow travel",
    status: "Coming soon",
    description: "Misty hills, coffee country, forest scenery, and room to slow down together.",
    image: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=85"
  },
  {
    slug: "manali",
    name: "Manali: The Long Way Up",
    category: "Mountain adventure",
    status: "Coming soon",
    description: "Pine forests, mountain roads, and Himalayan landscapes chosen for the season.",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=85"
  }
];

export const destinations = [
  ["Goa", "Coastal sunsets, historic forts, and unhurried moments by the sea.", "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85"],
  ["Gokarna", "Scenic shorelines, coastal walks, and a slower pace.", "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1000&q=85"],
  ["Coorg", "Mist-covered hills, coffee country, and forest scenery.", "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1000&q=85"],
  ["Jaipur", "Historic architecture, vibrant markets, and local food.", "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1000&q=85"],
  ["Manali", "Pine forests, Himalayan scenery, and outdoor adventures.", "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=85"],
  ["Meghalaya", "Waterfalls, green valleys, and living-root-bridge experiences.", "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85"]
] as const;
