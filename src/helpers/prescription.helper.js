/**
 * Helper to normalize phone numbers for WhatsApp.
 * Strips non-digit characters and formats Egyptian local numbers to international format (201xxxxxxxxx).
 */
const formatPhoneForWhatsApp = (rawPhone = "") => {
  if (!rawPhone || typeof rawPhone !== "string") return "";

  // Remove any non-numeric characters except a leading '+'
  let phone = rawPhone.trim().replace(/[\s\-\(\)]/g, "");

  // Remove leading '+' or '00'
  if (phone.startsWith("+")) {
    phone = phone.substring(1);
  } else if (phone.startsWith("00")) {
    phone = phone.substring(2);
  }

  // Handle Egyptian numbers: 01xxxxxxxxx -> 201xxxxxxxxx
  if (/^01[0125][0-9]{8}$/.test(phone)) {
    phone = "2" + phone;
  }

  return phone;
};

/**
 * Builds a structured, professional WhatsApp message for a prescription.
 */
const buildPrescriptionWhatsAppMessage = (prescription) => {
  const patientName = prescription.patient?.name || "Patient";
  const doctorName = prescription.doctor?.name || "Doctor";
  const doctorSpecialty = prescription.doctor?.specialty ? ` (${prescription.doctor.specialty})` : "";
  const branchName = prescription.branch?.name ? `📍 *Branch:* ${prescription.branch.name}\n` : "";

  const formattedDate = prescription.prescriptionDate
    ? new Date(prescription.prescriptionDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : new Date().toLocaleDateString("en-US");

  const medicinesList = Array.isArray(prescription.medicines)
    ? prescription.medicines
        .map(
          (med, idx) =>
            `${idx + 1}. *${med.medicineName}*\n   - Dosage: ${med.timesPerDay} ${
              med.timesPerDay > 1 ? "times" : "time"
            } per day`
        )
        .join("\n")
    : "No medications listed";

  return `📋 *Medical Prescription*
----------------------------------------
👤 *Patient:* ${patientName}
👨‍⚕️ *Doctor:* Dr. ${doctorName}${doctorSpecialty}
${branchName}📅 *Date:* ${formattedDate}
----------------------------------------
💊 *Prescribed Medications:*
${medicinesList}

----------------------------------------
_Wishing you a speedy recovery and good health!_`;
};

/**
 * Generates direct wa.me link with pre-filled message
 */
const generateWhatsAppUrl = (phone, message) => {
  const cleanPhone = formatPhoneForWhatsApp(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
};

module.exports = {
  formatPhoneForWhatsApp,
  buildPrescriptionWhatsAppMessage,
  generateWhatsAppUrl,
};
