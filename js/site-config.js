/* ============================================================================
   SH ENTERPRISES — SITE CONFIG
   ----------------------------------------------------------------------------
   Single source of truth for editable brand/contact data and the internal
   asset map. Change values here and the rest of the site follows.

   NOTE ON IMAGE CATEGORIES:
   Images were sorted by metadata (resolution, aspect, sequence), NOT visually.
   Confirm each slot below against the real photos and swap the filename if
   a picture belongs elsewhere. The gallery in the HTML lists every photo.
   ========================================================================== */

window.SITE_CONFIG = {
  brand: "SH ENTERPRISES",
  slogan: "Fabrication | Engineering | Excellence",
  tagline: "Tensile Structures · Fabrication · Fencing",
  location: "Pune, Maharashtra",

  email: "shenterprisess2026@gmail.com",

  /* WhatsApp — international format, no spaces/symbols. */
  whatsappNumber: "919697986644",
  whatsappDisplay: "+91 96979 86644",
  whatsappMessage: "Hello SH Enterprises, I would like to discuss a project.",

  emailSubject: "Project Enquiry — SH Enterprises",
  emailBody: "Hello SH Enterprises,\n\nI would like to discuss a project with your team.\n\nThank you.",

  /* ---- Internal asset map ------------------------------------------------ */
  /* Each entry: { file, source } where `source` is the original client file. */
  assets: {
    logo: "assets/logo/sh-final-logo.png",

    video: "assets/video/sh-fabrications-render-compat.mp4",
    poster: "assets/images/hero-poster.jpg", // still from video (fallback / preview)

    /* Section feature slots. Swap filenames here if a category is wrong. */
    intro: { file: "assets/images/project-13.jpg", source: "WhatsApp Image ...11.38.53 PM.jpeg (1600x900)" },
    tensile: { file: "assets/images/project-14.jpg", source: "WhatsApp Image ...11.38.55 PM.jpeg (1280x960)" },
    fabrication: { file: "assets/images/project-08.jpg", source: "WhatsApp Image ...11.38.47 PM (1).jpeg (1600x1200)" },
    fencing: { file: "assets/images/project-06.jpg", source: "WhatsApp Image ...11.38.46 PM (1).jpeg (1280x590)" },
    about: { file: "assets/images/project-03.jpg", source: "WhatsApp Image ...11.38.24 PM.jpeg (960x1280)" },
    cta: { file: "assets/images/project-09.jpg", source: "WhatsApp Image ...11.38.47 PM.jpeg (1200x1600)" },

    /* "From Frame to Finish" stills extracted from the render video. */
    process: [
      { file: "assets/images/process-01.jpg", label: "MATERIAL" },
      { file: "assets/images/process-02.jpg", label: "FABRICATION" },
      { file: "assets/images/process-03.jpg", label: "ASSEMBLY" },
      { file: "assets/images/process-04.jpg", label: "STRUCTURE" }
    ]
  }
};
