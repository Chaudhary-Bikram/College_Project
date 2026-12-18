import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import ListingForm from "@/components/ListingForm";

export const dynamic = "force-dynamic";

export default async function EditListingPage({ params }: { params: { id: string } }) {
  const listing = await db.listing.findUnique({
    where: { id: params.id },
    include: { images: true }
  });

  if (!listing) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-1">Edit Listing</h1>
      <p className="text-gray-500 mb-6">Changes will be re-reviewed by GharSewa admins before going live again.</p>
      <ListingForm
        listingId={listing.id}
        initialValues={{
          title: listing.title,
          description: listing.description,
          category: listing.category,
          hostelType: listing.hostelType ?? undefined,
          sharingType: listing.sharingType ?? undefined,
          rentAmount: listing.rentAmount,
          waterElectricity: listing.waterElectricity,
          parkingAvailable: listing.parkingAvailable,
          bathroomType: listing.bathroomType,
          otherAmenities: listing.otherAmenities,
          municipality: listing.municipality,
          wardNumber: listing.wardNumber ?? undefined,
          tole: listing.tole,
          landmark: listing.landmark ?? undefined,
          latitude: listing.latitude ?? undefined,
          longitude: listing.longitude ?? undefined,
          images: listing.images.map((i) => i.url)
        }}
      />
    </div>
  );
}
