const legalName = "JU-TAN studio, svetovanje in druge storitve, Tanja Hrup s.p.";

export const company = {
  name: "JU-TAN",
  legalName,
  headline: "Programska oprema, avtomatizacija in AI agenti za podjetja",
  description:
    "JU-TAN razvija programsko opremo po meri, avtomatizacije poslovnih procesov, spletne aplikacije in AI agente za podjetja v Sloveniji.",
  contact: {
    phone: "+386 69 907 803",
    phoneLabel: "Razvoj",
    phoneTel: "tel:+38669907803",
    phoneSecondary: "+386 69 983 936",
    phoneSecondaryLabel: "Marketing / Svetovanje",
    phoneSecondaryTel: "tel:+38669983936",
    email: "info@ju-tan.com",
    hours: "Pon–Pet, 8.00–16.00",
    hoursLines: ["Pon–Pet", "08.00–16.00"] as const,
    address: {
      name: legalName,
      street: "Turšičeva ulica 07",
      postal: "1380 Cerknica",
      country: "Slovenija",
    },
  },
};
