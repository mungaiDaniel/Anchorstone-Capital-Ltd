/** Files clients can download from /downloads. Put the file in /public/downloads and add an entry here. */
export interface DownloadFile {
  label: string;
  /** Path under /public. */
  href: string;
  type: "PDF" | "Word";
}
export interface DownloadItem {
  title: string;
  description: string;
  files: DownloadFile[];
}
export interface DownloadGroup {
  title: string;
  intro: string;
  items: DownloadItem[];
}

export const downloadGroups: DownloadGroup[] = [
  {
    title: "Agent & partner forms",
    intro: "For independent sales executives and agents who want to work with Anchorstone Capital.",
    items: [
      {
        title: "Agent / IFA Registration Form",
        description:
          "Register as an Independent Sales Executive (lead generator / agent). Includes the agent terms and commission structure. Print it, fill it in, sign, and return it to our office with a copy of your ID and KRA PIN.",
        files: [
          { label: "Download PDF", href: "/downloads/Anchorstone_Capital_Agent_IFA_Registration_Form.pdf", type: "PDF" },
          { label: "Download Word", href: "/downloads/Anchorstone_Capital_Agent_IFA_Registration_Form.docx", type: "Word" },
        ],
      },
    ],
  },
  {
    title: "Company information",
    intro: "Learn more about who we are and what we offer.",
    items: [
      {
        title: "Company Profile",
        description: "Our story, leadership, products and how we work, in one document.",
        files: [{ label: "Download PDF", href: "/brand/Anchorstone_Capital_Company_Profile.pdf", type: "PDF" }],
      },
    ],
  },
];

/** Forms that are completed online rather than downloaded. */
export const onlineForms = [
  { title: "Loan application", description: "Apply for any of our loans in a few steps.", href: "/apply-loan", cta: "Apply online" },
  { title: "Contact us", description: "Ask a question or request a call back.", href: "/contact-us", cta: "Send a message" },
  { title: "Book an appointment", description: "Pick a date to visit our office.", href: "/contact-us#book", cta: "Book a visit" },
  { title: "Become a partner", description: "Tell us about your organisation and how we can work together.", href: "/partners", cta: "Partner with us" },
] as const;
