import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";

// GET /api/agreement/:bookingId — generates (if needed) and streams the
// rental agreement PDF for an approved or completed booking.
export async function GET(_req: Request, { params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;

  const auth = await requireRole(["CUSTOMER", "OWNER", "ADMIN"]);
  if ("error" in auth) return auth.error;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      room: {
        include: {
          owner: {
            include: {
              ownerProfile: true,
            },
          },
          amenities: true,
        },
      },
      customer: true,
      agreement: true,
    },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (booking.status !== "APPROVED" && booking.status !== "COMPLETED") {
    return NextResponse.json({ error: "Agreement is only available for approved or completed bookings" }, { status: 400 });
  }

  // Authorization check using new schema fields
  const isAuthorized =
    auth.role === "ADMIN" ||
    (auth.role === "CUSTOMER" && booking.customerId === auth.userId) ||
    (auth.role === "OWNER" && booking.room.ownerId === auth.userId);

  if (!isAuthorized) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Ensure rental agreement record exists
  if (!booking.agreement) {
    await prisma.rentalAgreement.create({
      data: {
        bookingId: booking.id,
        rentAmount: booking.room.rent,
        depositAmount: booking.room.deposit ?? 0,
        startDate: booking.preferredVisitDate ?? new Date(),
        durationMonths: 12,
      },
    });
  }

  // Initialize jsPDF document
  const doc = new jsPDF();
  const line = (yPos: number) => doc.line(20, yPos, 190, yPos);

  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  doc.setFontSize(18);
  doc.text("GharSewa Rental Agreement", 105, 20, { align: "center" });
  doc.setFontSize(10);
  doc.text(`Generated via GharSewa · ${today}`, 105, 26, { align: "center" });

  doc.setFontSize(11);
  line(32);

  let y = 42;
  const row = (label: string, value: string) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.text(label, 20, y);
    doc.setFont("helvetica", "normal");
    doc.text(value, 80, y);
    y += 8;
  };

  const sectionHeader = (title: string) => {
    if (y > 265) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(title, 20, y);
    doc.setFontSize(11);
    y += 6;
  };

  // Parties Details
  sectionHeader("Parties");
  row("Tenant Name:", booking.customer.fullName);
  row("Tenant Phone:", booking.customer.phone);
  row("Owner Name:", booking.room.owner.fullName);
  row("Owner Phone:", booking.room.owner.phone);
  y += 2;
  line(y);
  y += 10;

  // Room Details
  sectionHeader("Room & Property Features");
  row("Room Title:", booking.room.title);
  row("Category:", booking.room.category);
  if (booking.room.subCategory) {
    row("Sub-Category:", booking.room.subCategory);
  }
  row("Location:", `${booking.room.area}, ${booking.room.district}`);
  if (booking.room.wardNumber) {
    row("Ward Number:", String(booking.room.wardNumber));
  }
  if (booking.room.floor) {
    row("Floor:", booking.room.floor);
  }
  if (booking.room.roomSizeSqft) {
    row("Room Size:", `${booking.room.roomSizeSqft} sq.ft`);
  }
  row("Monthly Rent:", `NPR ${booking.room.rent.toLocaleString()}`);
  row("Security Deposit:", `NPR ${(booking.room.deposit ?? 0).toLocaleString()}`);
  row("Gender Preference:", booking.room.genderPreference);
  if (booking.room.occupancy) {
    row("Occupancy:", booking.room.occupancy);
  }
  y += 2;
  line(y);
  y += 10;

  // Amenities Details (if available)
  if (booking.room.amenities) {
    const amenities = booking.room.amenities;
    sectionHeader("Amenities & Utilities");
    row("Water Included:", amenities.waterIncluded ? "Yes" : "No");
    row("Electricity Included:", amenities.electricityIncluded ? "Yes" : "No");
    row("Wi-Fi:", amenities.wifi ? "Available" : "Not available");
    if (amenities.parking) row("Parking:", amenities.parking);
    if (amenities.bathroom) row("Bathroom:", amenities.bathroom);
    if (amenities.kitchen) row("Kitchen:", amenities.kitchen);
    row("Balcony:", amenities.balcony ? "Yes" : "No");
    row("24Hr Water Tank:", amenities.waterTank24Hr ? "Yes" : "No");
    row("Solar Water:", amenities.solarWater ? "Yes" : "No");
    row("CCTV:", amenities.cctv ? "Yes" : "No");
    row("Security Guard:", amenities.securityGuard ? "Yes" : "No");
    row("Lift:", amenities.lift ? "Yes" : "No");
    row("Pet Friendly:", amenities.petFriendly ? "Yes" : "No");
    row("Laundry:", amenities.laundry ? "Yes" : "No");
    y += 2;
    line(y);
    y += 10;
  }

  // Agreement Terms
  sectionHeader("Agreement Terms");
  row("Start Date:", (booking.preferredVisitDate ?? new Date()).toDateString());
  row("Duration:", "12 months");
  y += 4;

  const termsText = `This rental agreement is established between the Owner and the Tenant through GharSewa. Both parties agree to adhere to the monthly rent, security deposit, and conditions stated herein. GharSewa acts solely as a platform facilitator and is not a party to the tenancy contract.`;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const splitTerms = doc.splitTextToSize(termsText, 170);
  doc.text(splitTerms, 20, y);
  y += splitTerms.length * 6 + 15;

  // Signatures Section
  if (y > 250) {
    doc.addPage();
    y = 40;
  }

  doc.setFontSize(11);
  doc.text("_______________________", 25, y);
  doc.text("_______________________", 120, y);
  y += 6;
  doc.setFont("helvetica", "bold");
  doc.text("Owner Signature", 30, y);
  doc.text("Tenant Signature", 128, y);

  const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

  return new NextResponse(pdfBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="GharSewa-Agreement-${booking.id}.pdf"`,
    },
  });
}