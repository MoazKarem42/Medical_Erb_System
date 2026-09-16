const {
  formatPhoneForWhatsApp,
  generateWhatsAppUrl,
} = require("./prescription.helper");

const buildReminderWhatsAppMessage = (reminder) => {
  const patientName = reminder.patient?.name || "Patient";
  const doctorName = reminder.doctor?.name ? `Dr. ${reminder.doctor.name}` : "";
  const doctorSpecialty = reminder.doctor?.specialty ? ` (${reminder.doctor.specialty})` : "";
  const branchName = reminder.branch?.name ? `🏥 *Branch:* ${reminder.branch.name}\n` : "";

  const formattedDate = reminder.reminderDate
    ? new Date(reminder.reminderDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : new Date().toLocaleDateString("en-US");

  const formattedTime = reminder.reminderDate
    ? new Date(reminder.reminderDate).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  if (reminder.type === "appointment") {
    const customText = reminder.message
      ? reminder.message
      : "This is a friendly reminder for your upcoming medical appointment. Please arrive 10 minutes prior to your scheduled time.";

    return `🔔 *Appointment Reminder*
----------------------------------------
👤 *Patient:* ${patientName}
${doctorName ? `👨‍⚕️ *Doctor:* ${doctorName}${doctorSpecialty}\n` : ""}${branchName}📅 *Date:* ${formattedDate}${formattedTime ? `\n⏰ *Time:* ${formattedTime}` : ""}
----------------------------------------
💬 ${customText}

----------------------------------------
_Wishing you good health!_`;
  }

  if (reminder.type === "follow_up") {
    const customText = reminder.message
      ? reminder.message
      : "This is a follow-up check regarding your medical care and treatment progress. Please let us know if you need any assistance.";

    return `🩺 *Medical Follow-up Reminder*
----------------------------------------
👤 *Patient:* ${patientName}
${doctorName ? `👨‍⚕️ *Doctor:* ${doctorName}${doctorSpecialty}\n` : ""}${branchName}📅 *Date:* ${formattedDate}
----------------------------------------
💬 ${customText}

----------------------------------------
_We are here to support your recovery and well-being!_`;
  }

  // custom / default
  const customText = reminder.message || "This is a friendly notification regarding your clinic profile.";

  return `📋 *Clinic Reminder*
----------------------------------------
👤 *Patient:* ${patientName}
${doctorName ? `👨‍⚕️ *Doctor:* ${doctorName}${doctorSpecialty}\n` : ""}${branchName}📅 *Date:* ${formattedDate}
----------------------------------------
💬 ${customText}

----------------------------------------
_Wishing you good health!_`;
};

module.exports = {
  formatPhoneForWhatsApp,
  generateWhatsAppUrl,
  buildReminderWhatsAppMessage,
};
