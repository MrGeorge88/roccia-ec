// Sabores del selector (con foto) y carta completa. Para cambiar un sabor, edita aquí.
// Familias según la vitrina: Cremas, Chocolates, Dulce de leche, Frutales (veganos), Edición limitada.
window.ROCCIA_SABORES = (() => {
  const CAF = "#50351c", CRE = "#faf4e0";
  const S = (slug, name, group, bg, fg, phrase) => ({ slug, name, group, bg, fg, phrase });
  return [
    S("pistacho", "Pistacho", "Cremas", "#B7B98A", CAF, "Pasta de pistacho de grano fino, con notas tostadas."),
    S("stracciatella", "Stracciatella", "Cremas", "#E9DFC9", CAF, "Fior di latte con láminas de cacao de Manabí."),
    S("mascarpone-berries", "Mascarpone y berries", "Cremas", "#9E3341", CRE, "Crema de mascarpone con frutos rojos."),
    S("cheesecake-maracuya", "Cheesecake de maracuyá", "Cremas", "#E2B04A", CAF, "Base de cheesecake con maracuyá ecuatoriano."),
    S("choco-avellana", "Choco avellana", "Chocolates", "#6E3B25", CRE, "Avellana piamontesa y cacao, suave y redondo."),
    S("chocolate-intenso", "Chocolate intenso", "Chocolates", "#3A2116", CRE, "Cacao ecuatoriano, profundo y poco dulce."),
    S("nocciolino", "Nocciolino", "Chocolates", "#9A6A45", CRE, "Crema de leche y avellana con trocitos de galleta."),
    S("dulce-de-leche", "Dulce de leche", "Dulce de leche", "#A8692C", CRE, "Cocción lenta, como en Buenos Aires."),
    S("naranjilla", "Naranjilla", "Frutales", "#B8A43A", CAF, "Ácida y fresca, la fruta de la Sierra."),
    S("taxo", "Taxo", "Frutales", "#E9A86B", CAF, "Fruta serrana, perfumada y con su punto ácido."),
    S("mango", "Mango", "Frutales", "#F0A12E", CAF, "Mango maduro de la Costa, nada más."),
    S("frutilla", "Frutilla", "Frutales", "#C8384A", CRE, "Frutilla ecuatoriana, sin lácteos."),
    S("limon-siciliano", "Limón siciliano", "Frutales", "#EADF9A", CAF, "Fresco y aromático, para limpiar el paladar."),
    S("mandarina", "Mandarina", "Frutales", "#EB8A2F", CAF, "Cítrica y dulce, recién pelada."),
    S("dulce-banana", "Dulce banana", "Edición limitada", "#E6CF84", CAF, "Banana madura con vetas de dulce de leche."),
    S("chocolate-dubai", "Chocolate Dubai", "Edición limitada", "#2F4A2B", CRE, "Chocolate con crema de pistacho y kataifi crocante.")
  ];
})();

window.ROCCIA_CARTA = [
  ["Leche y crema", ["Pistacho", "Tiramisú", "Stracciatella", "Mascarpone y berries", "Vainilla francesa", "Cookies and cream", "Higos con queso", "Yogurt", "3 leches", "Cheesecake de maracuyá", "Chicle", "Ron pasas", "Menta", "Mocca", "Banana", "Café", "Coco"]],
  ["Frutales al agua · veganos", ["Uva", "Naranjilla", "Mora", "Frutilla", "Taxo", "Guanábana", "Mandarina", "Mango", "Limón siciliano", "Coco", "Coco-limón", "Uvilla", "Maracuyá", "Frambuesa", "Yogurt", "Café"]],
  ["Chocolates", ["Chocolate blanco", "Nocciolino", "Choco avellana", "Chocolate intenso"]],
  ["Dulces de leche", ["Dulce de leche", "Dulce de leche granizado"]],
  ["Edición limitada", ["Dulce banana", "Chocolate Dubai", "Cotton candy", "Yogurt pistacho", "Cookie dough"]]
];

// De la casa: creaciones del local (selector con fotos en /assets/img/casa)
window.ROCCIA_CASA = [
  { slug: "affogato", name: "Affogato", group: "Con café", bg: "#3B2416", fg: "#faf4e0", price: "$4.90", phrase: "Espresso illy, recién hecho, sobre gelato de vainilla.", alt: "Affogato: espresso sobre gelato de vainilla en taza blanca" },
  { slug: "brioscia", name: "Brioscia", group: "Para compartir", bg: "#E2B77A", fg: "#50351c", price: "$5.40", phrase: "Brioche italiana abierta y rellena de gelato.", alt: "Brioscia: brioche rellena de gelato de frutilla" },
  { slug: "brownie", name: "Brownie con gelato", group: "Para compartir", bg: "#6B3F26", fg: "#faf4e0", price: "$5.50", phrase: "Brownie de chocolate con gelato de dulce de leche y su sirope.", alt: "Brownie con gelato de dulce de leche servido con paleta" },
  { slug: "torta-helada", name: "Torta helada", group: "Para compartir", bg: "#E9DFC9", fg: "#50351c", price: "$5.90", phrase: "Capa sobre capa de gelato y crocante.", alt: "Porción de torta helada en capas" },
  { slug: "frappe", name: "Frappé", group: "Con café", bg: "#C29A72", fg: "#50351c", price: "$5.50", phrase: "Café batido, frío y cremoso.", alt: "Frappé de café con crema y sirope de chocolate" },
  { slug: "paletas", name: "Paletas", group: "Para llevar", bg: "#871d08", fg: "#faf4e0", price: "$2.75", phrase: "El gelato de la vitrina, en paleta, con baño y toppings.", alt: "Dos paletas de gelato bañadas en chocolate" }
];
