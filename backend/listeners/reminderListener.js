const appointmentEvents = require("../events/appointmentEvents");

let isRegistered = false;

const registerReminderListener = () => {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  appointmentEvents.on("appointment-booked", (payload) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload || {};
      const startTime = new Date().toISOString();
      console.log(
        `[REMINDER] start | ${startTime} | Sending SMS reminder for ${appointmentNo} (${doctorName}, ${date}, ${timeSlot})`
      );

      setTimeout(() => {
        try {
          const doneTime = new Date().toISOString();
          console.log(
            `[REMINDER] done | ${doneTime} | SMS reminder sent for ${appointmentNo}`
          );
        } catch (err) {
          console.error(`[REMINDER] error | ${new Date().toISOString()} |`, err.message);
        }
      }, 2000);
    } catch (err) {
      console.error(`[REMINDER] error | ${new Date().toISOString()} |`, err.message);
    }
  });
};

module.exports = registerReminderListener;
