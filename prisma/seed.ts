import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@gharsewa.com" },
    update: {},
    create: {
      fullName: "GharSewa Admin",
      email: "admin@gharsewa.com",
      phone: "9800000000",
      passwordHash,
      role: "ADMIN",
      emailVerified: true,
    },
  });

  const ownerUser = await prisma.user.upsert({
    where: { email: "owner@gharsewa.com" },
    update: {},
    create: {
      fullName: "Ram Shrestha",
      email: "owner@gharsewa.com",
      phone: "9811111111",
      passwordHash,
      role: "OWNER",
      emailVerified: true,
    },
  });

  const owner = await prisma.owner.upsert({
    where: { userId: ownerUser.id },
    update: {},
    create: { userId: ownerUser.id, verificationStatus: "VERIFIED", verifiedAt: new Date() },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@gharsewa.com" },
    update: {},
    create: {
      fullName: "Sita Gurung",
      email: "customer@gharsewa.com",
      phone: "9822222222",
      passwordHash,
      role: "CUSTOMER",
      emailVerified: true,
    },
  });

  const existingRoom = await prisma.room.findFirst({ where: { ownerId: ownerUser.id } });
  if (!existingRoom) {
    await prisma.room.create({
      data: {
        ownerId: ownerUser.id,
        title: "Double Room at Baneshwor",
        description: "Bright double room near Baneshwor chowk, close to bus stops and colleges.",
        category: "ROOM",
        subCategory: "DOUBLE",
        district: "KATHMANDU",
        area: "New Baneshwor",
        wardNumber: 10,
        rent: 12000,
        deposit: 15000,
        roomSizeSqft: "12x14 ft",
        floor: "2nd Floor",
        genderPreference: "ANYONE",
        occupancy: "FAMILY",
        isApproved: true,
        isFeatured: true,
        images: {
          create: [{ url: "https://placehold.co/800x600?text=GharSewa+Room", order: 0 }],
        },
        amenities: {
          create: {
            waterIncluded: true,
            electricityIncluded: false,
            wifi: true,
            parking: "Bike",
            bathroom: "Attached",
            kitchen: "Shared",
            balcony: true,
            waterTank24Hr: true,
            cctv: true,
          },
        },
      },
    });
  }

  console.log("Seed complete:");
  console.log("Admin login: admin@gharsewa.com / Password123");
  console.log("Owner login: owner@gharsewa.com / Password123");
  console.log("Customer login: customer@gharsewa.com / Password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
