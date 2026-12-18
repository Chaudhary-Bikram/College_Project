import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import type { Prisma } from "@prisma/client";

// GET /api/rooms — public search & filter
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const district = searchParams.get("district");
  const category = searchParams.get("category");
  const genderPreference = searchParams.get("genderPreference");
  const minRent = searchParams.get("minRent");
  const maxRent = searchParams.get("maxRent");
  const area = searchParams.get("area");
  const verifiedOnly = searchParams.get("verifiedOwner") === "true";
  const availableOnly = searchParams.get("availableNow") !== "false"; // default true
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(50, Number(searchParams.get("pageSize") ?? 12));

  const where: Prisma.RoomWhereInput = {
    isApproved: true,
    ...(availableOnly ? { isAvailable: true } : {}),
    ...(district ? { district: district as any } : {}),
    ...(category ? { category: category as any } : {}),
    ...(genderPreference ? { genderPreference: genderPreference as any } : {}),
    ...(area ? { area: { contains: area, mode: "insensitive" } } : {}),
    ...(minRent || maxRent
      ? {
          rent: {
            ...(minRent ? { gte: Number(minRent) } : {}),
            ...(maxRent ? { lte: Number(maxRent) } : {}),
          },
        }
      : {}),
    ...(verifiedOnly
      ? { owner: { ownerProfile: { verificationStatus: "VERIFIED" } } }
      : {}),
  };

  const [rooms, total] = await Promise.all([
    prisma.room.findMany({
      where,
      include: { images: { orderBy: { order: "asc" }, take: 1 }, amenities: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.room.count({ where }),
  ]);

  return NextResponse.json({ rooms, total, page, pageSize });
}

const createRoomSchema = z.object({
  title: z.string().min(5),
  description: z.string().optional(),
  category: z.enum(["ROOM", "BK", "BKH", "APARTMENT", "FULL_FURNISHED", "HOSTEL", "OFFICE_SPACE"]),
  subCategory: z.string().optional(),
  district: z.enum([
    "KATHMANDU", "LALITPUR", "BHAKTAPUR", "KIRTIPUR", "BUDHANILKANTHA",
    "TOKHA", "MADHYAPUR_THIMI", "GODAWARI", "CHANDRAGIRI", "NAGARJUN", "OTHERS",
  ]),
  area: z.string().min(2),
  wardNumber: z.number().int().optional(),
  rent: z.number().int().positive(),
  deposit: z.number().int().nonnegative().optional(),
  roomSizeSqft: z.string().optional(),
  floor: z.string().optional(),
  genderPreference: z.enum(["FAMILY", "BOYS", "GIRLS", "ANYONE"]).optional(),
  occupancy: z.enum(["SINGLE", "COUPLE", "FAMILY"]).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  images: z.array(z.string().url()).min(1, "At least one photo is required"),
  amenities: z.record(z.any()).optional(),
});

// POST /api/rooms — Owner creates a listing (goes to admin for approval)
export async function POST(req: Request) {
  const auth = await requireRole(["OWNER"]);
  if ("error" in auth) return auth.error;

  const parsed = createRoomSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const ownerProfile = await prisma.owner.findUnique({ where: { userId: auth.userId } });
  if (!ownerProfile) {
    return NextResponse.json({ error: "Owner profile not found" }, { status: 400 });
  }

  const isHostelCategory = parsed.data.category === "HOSTEL";
  if (ownerProfile.ownerType === "HOSTELOWNER" && !isHostelCategory) {
    return NextResponse.json(
      { error: "Hostel owners can only list Hostel category rooms" },
      { status: 400 }
    );
  }
  if (ownerProfile.ownerType === "HOMEOWNER" && isHostelCategory) {
    return NextResponse.json(
      { error: "Homeowners cannot list Hostel category rooms. Register as a hostel owner to do so." },
      { status: 400 }
    );
  }

  const { images, amenities, ...roomData } = parsed.data;

  const room = await prisma.room.create({
    data: {
      ...roomData,
      subCategory: roomData.subCategory as any,
      ownerId: auth.userId,
      isApproved: false, // requires admin approval
      images: { create: images.map((url, order) => ({ url, order })) },
      ...(amenities ? { amenities: { create: amenities as any } } : {}),
    },
    include: { images: true, amenities: true },
  });

  return NextResponse.json({ room, message: "Listing submitted for admin approval" }, { status: 201 });
}
