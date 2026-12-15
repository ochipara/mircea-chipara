/**
 * Memorial Page Configuration — Mircea Chipara
 *
 * Edit this file to update the portrait photo, dates, biography,
 * funeral/reception details, or Google Apps Script URL.
 * No other files need to be changed for content updates.
 */
window.MEMORIAL_CONFIG = {
  // Deployed Google Apps Script Web App URL
  apiUrl: "https://script.google.com/macros/s/AKfycbyPKO1IA_M7xJL49fyeGQSaX7HGM1GAydTpGTFZD_1mX-eOQUV1xIZxO3bmiFlN1lVORA/exec",

  person: {
    prefix: "In Loving Memory of",
    fullName: "Mircea Chipara",
    // Update with exact birth and passing years or dates when ready
    years: "Dates to be updated",
    epitaph: "Beloved father, mentor, and friend — remembered with deep love and gratitude.",
    // Place a photo in ./assets/portrait.jpg and update this path (leave "" for monogram emblem)
    portraitUrl: "",
    portraitAlt: "Portrait of Mircea Chipara",
    initials: "MC"
  },

  biography: {
    heading: "Remembering Mircea",
    paragraphs: [
      "Mircea Chipara passed away peacefully, leaving behind a legacy of warmth, curiosity, and devotion to the people he loved. This space is a quiet place for family, friends, and colleagues to gather service details and share memories.",
      "[Placeholder — replace these paragraphs in config.js with his obituary or a short reflection on his life whenever you are ready.]"
    ]
  },

  services: {
    heading: "Service Details",
    intro: "All who knew and cared for Mircea are warmly welcome to join us.",
    items: [
      {
        title: "Funeral Service",
        dateDisplay: "Date to be announced",
        timeDisplay: "Time to be announced",
        // Optional ISO timestamps (YYYYMMDDTHHMMSS) to enable the "Add to Calendar" button
        // Example: startLocal: "20261220T110000", endLocal: "20261220T123000"
        startLocal: "",
        endLocal: "",
        venue: "Venue to be announced",
        address: "Address details will be posted here shortly.",
        mapUrl: "",
        notes: ""
      },
      {
        title: "Gathering & Reception",
        dateDisplay: "Following the service",
        timeDisplay: "Details to follow",
        startLocal: "",
        endLocal: "",
        venue: "Location to be announced",
        address: "Light refreshments will be shared with family and friends.",
        mapUrl: "",
        notes: ""
      }
    ]
  },

  rsvp: {
    heading: "RSVP for the Service",
    intro:
      "To help our family estimate seating and refreshments, please let us know if you expect to attend. All are warmly welcome even if your plans change or you are unable to RSVP in advance.",
    // Set to false if there is no separate reception to count
    askAboutReception: true,
    receptionLabel: "I/we also plan to join the gathering & reception afterward",
    maxGuests: 15
  },

  tributes: {
    heading: "Thoughts, Memories & Prayers",
    intro:
      "We invite you to leave a note, a favorite memory, or a prayer for Mircea and our family. Your words mean more to us than we can say.",
    emptyState:
      "No messages have been shared yet. You are welcome to leave the first thought or memory above."
  },

  footerNote:
    "Thank you for holding Mircea and our family in your thoughts during this time."
};
