// Add your published track path and optional banner artwork before deployment.
// Missed-call support number (organizers receive the caller ID):
//   - Set missedCallNumber / SUPPORT_MISSED_CALL_NUMBER to the campaign virtual number (10 digits or +91…).
//   - Server env MISSED_CALL_NUMBER or SUPPORT_MISSED_CALL_NUMBER can mirror the same value.
//   - Webhook secret = MISSED_CALL_WEBHOOK_SECRET.
//
// Social: set each `url` to your official page/channel when ready. Empty url = disabled in UI (not invented).
window.SUPPORT_MISSED_CALL_NUMBER = '9898989898'
window.partyMedia = {
  song: '',
  /** Campaign missed-call dial number — same as SUPPORT_MISSED_CALL_NUMBER */
  missedCallNumber: window.SUPPORT_MISSED_CALL_NUMBER || '9898989898',
  SUPPORT_MISSED_CALL_NUMBER: window.SUPPORT_MISSED_CALL_NUMBER || '9898989898',
  /** Optional canonical site URL for sharing (e.g. https://bundelkhandswarajya.in/). Leave blank to use current page origin. */
  siteUrl: '',
  social: {
    instagram: {
      url: '',
      name: 'Instagram',
      description: 'फोटो, रील और स्टोरी से आंदोलन की आवाज़ पहुँचाएँ।'
    },
    facebook: {
      url: '',
      name: 'Facebook',
      description: 'पेज फ़ॉलो करें और इवेंट/अपडेट से जुड़ें।'
    },
    youtube: {
      url: '',
      name: 'YouTube',
      description: 'जागरूकता वीडियो और रैली कवरेज देखें।'
    },
    whatsapp: {
      url: '',
      name: 'WhatsApp',
      description: 'आधिकारिक चैनल या समुदाय से जुड़ें (जब लिंक उपलब्ध हो)।'
    },
    x: {
      url: '',
      name: 'X',
      description: 'ताज़ा घोषणाएँ और हैशटैग अभियान।'
    },
    linkedin: {
      url: '',
      name: 'LinkedIn',
      description: 'पेशेवर नेटवर्क पर अपडेट साझा करें।'
    }
  },
  ads: {
    middle: null,
    bottom: null
    // Example entry: middle: { image: 'assets/banner.webp', link: 'https://example.org', label: 'आयोजक का नाम' }
  }
}