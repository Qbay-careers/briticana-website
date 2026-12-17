export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const BRITICANA_FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "collapseOne",
    question: "Is this a traditional internship?",
    answer:
      "No. Briticana is a structured project-based experience platform focused on practical learning and execution.",
  },
  {
    id: "collapseTwo",
    question: "Will I work on real projects?",
    answer: "Yes. Participants work on startup-style real-world projects in mentored teams.",
  },
  {
    id: "collapseThree",
    question: "Do I need prior experience?",
    answer: "No. Programs are designed for beginners as well as intermediate learners.",
  },
  {
    id: "collapseFour",
    question: "Do you provide certificates?",
    answer: "Yes. Participants receive a Briticana Experience Certificate after successful completion.",
  },
  {
    id: "collapseFive",
    question: "Do you guarantee jobs?",
    answer:
      "We do not guarantee jobs, but we help participants become industry-ready through practical experience and portfolio development.",
  },
];
