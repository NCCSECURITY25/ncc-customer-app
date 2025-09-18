// Import necessary v2 modules
const { onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { setGlobalOptions } = require("firebase-functions/v2");
const { logger } = require("firebase-functions");
const admin = require("firebase-admin");
const Twilio = require("twilio");

// Set global options to enforce settings for all functions in this file
setGlobalOptions({ region: "us-central1" });

// Initialize admin only if not already initialized
if (!admin.apps.length) {
  admin.initializeApp();
}

// Get Twilio credentials from environment variables
const twilioSid = process.env.TWILIO_SID;
const twilioToken = process.env.TWILIO_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONENUMBER;

// Define the v2 Firestore function with a NEW NAME
exports.orderStatusUpdateSmsV2 = onDocumentUpdated("artifacts/ncc-haulers-apps/public/data/orders/{orderId}", async (event) => {
  // Check if Twilio config exists
  if (!twilioSid || !twilioToken || !twilioPhoneNumber) {
    logger.error("Twilio environment variables are missing.");
    return;
  }

  // Initialize Twilio client
  const client = new Twilio(twilioSid, twilioToken);

  try {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    // Check if status actually changed
    if (beforeData.status === afterData.status) {
      logger.log("Status not changed. No SMS sent.");
      return;
    }

    const driverPhoneNumber = afterData.driverCp;
    if (!driverPhoneNumber || driverPhoneNumber.length < 10) {
      logger.log("Driver phone number is missing or invalid.");
      return;
    }

    const formattedPhoneNumber = `+63${driverPhoneNumber.substring(1)}`;

    let smsMessage;
    switch (afterData.status) {
      case "Order Approved":
        smsMessage = `NCC Update: Ang inyong order para sa ${afterData.quantity || 'N/A'} bags ay APPROVED na. Maaari na pong magtungo sa NCC Plant at mag-antay ng queue number.`;
        break;
      case "In Queue":
        smsMessage = `NCC Update: Nasa pila na po kayo. Ang inyong queue number ay ${afterData.queuePosition || "ibibigay pa"}. Manatili po sa Haulers Parking Area.`;
        break;
      case "Prepare for Weigh-in":
        smsMessage = "NCC Update: Kayo na po ang susunod! Maghanda para pumunta sa weighing scale area.";
        break;
      case "Cleared for Entry":
        smsMessage = "NCC Update: Clear na po kayo para pumasok. Magtungo na po sa Packhouse.";
        break;
      case "Order Completed":
        smsMessage = "NCC Update: Kumpleto na po ang inyong order. Maaari na pong lumabas ng planta. Maraming salamat!";
        break;
      default:
        logger.log(`Status changed to "${afterData.status}", no SMS configured.`);
        return;
    }

    logger.log(`Sending SMS to ${formattedPhoneNumber}: "${smsMessage}"`);

    const message = await client.messages.create({
      to: formattedPhoneNumber,
      from: twilioPhoneNumber,
      body: smsMessage,
    });

    logger.log("SMS sent successfully with SID:", message.sid);
    return;
  } catch (error) {
    logger.error("Error in orderStatusUpdateSms:", error);
    return;
  }
});