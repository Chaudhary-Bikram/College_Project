import ListingForm from "@/components/ListingForm";

export default function NewListingPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-1">Post a New Listing</h1>
      <p className="text-gray-500 mb-6">Fill in the details below. Your listing will be reviewed before it goes live.</p>
      <ListingForm />
    </div>
  );
}
