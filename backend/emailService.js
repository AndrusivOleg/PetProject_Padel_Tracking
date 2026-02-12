const nodemailer = require('nodemailer');
const ical = require('ical-generator').default;
require('dotenv').config();

// Create transporter (configure with your email service)
const transporter = nodemailer.createTransport({
  service: 'gmail', // or 'outlook', 'yahoo', etc.
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD // Use app password for Gmail
  }
});

const sendGameInvite = async (game, players) => {
  try {
    // Create calendar event
    const calendar = ical({
      name: 'Padel Game',
      timezone: 'UTC'
    });

    const event = calendar.createEvent({
      start: new Date(game.scheduled_date),
      end: new Date(new Date(game.scheduled_date).getTime() + 90 * 60000), // 90 min duration
      summary: 'Padel Game',
      description: `Team A vs Team B\nLocation: ${game.location || 'TBD'}`,
      location: game.location || '',
      organizer: {
        name: 'Padel Tracker',
        email: process.env.EMAIL_USER
      }
    });

    // Add attendees
    players.forEach(player => {
      if (player.email) {
        event.createAttendee({
          email: player.email,
          name: player.name,
          rsvp: true
        });
      }
    });

    // Send emails to all players
    const emailPromises = players
      .filter(p => p.email)
      .map(player => {
        return transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: player.email,
          subject: `Padel Game - ${new Date(game.scheduled_date).toLocaleString()}`,
          text: `You're invited to a padel game!\n\nDate: ${new Date(game.scheduled_date).toLocaleString()}\nLocation: ${game.location || 'TBD'}\n\nSee you on the court!`,
          html: `
            <h2>You're invited to a padel game!</h2>
            <p><strong>Date:</strong> ${new Date(game.scheduled_date).toLocaleString()}</p>
            <p><strong>Location:</strong> ${game.location || 'TBD'}</p>
            <p>See you on the court! 🎾</p>
          `,
          icalEvent: {
            filename: 'padel-game.ics',
            method: 'REQUEST',
            content: calendar.toString()
          }
        });
      });

    await Promise.all(emailPromises);
    console.log(`Invites sent to ${emailPromises.length} players`);
    return { success: true, count: emailPromises.length };
  } catch (error) {
    console.error('Error sending invites:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendGameInvite };
