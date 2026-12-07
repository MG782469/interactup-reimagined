// Official InteractUp destinations, copied from interactup.in on 7 Dec 2026.
// Every sign-up, proposal and enquiry goes to one of these. This site keeps no
// application data of its own.
export const OFFICIAL = {
  home: "https://www.interactup.in/",
  immersion: "https://www.interactup.in/immersion.html",
  immersionEstimator: "https://www.interactup.in/immersion.html#investment",
  announcements: "https://www.interactup.in/#announcements",
  finder: "https://www.interactup.in/#matchmaker",
  whatsappCommunity: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
  // "Have specific partnership queries? Reach our team: Chat on WhatsApp" (site footer)
  teamWhatsAppNumber: "918383848516",
  forms: {
    fluencyCoaching: "https://forms.gle/SZy3e6jAoV2F4b1NA",
    connectCircle: "https://forms.gle/EJ5njy2RpcLyCZdo7",
    mindNutrients: "https://forms.gle/HPDf9FKAobU9k91t7",
  },
} as const;

export const teamWhatsApp = (text?: string) =>
  `https://wa.me/${OFFICIAL.teamWhatsAppNumber}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
