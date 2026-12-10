/*
  Gefen Toys — toy list
  ----------------------
  To add a toy:
    1. Put its picture in the  images/  folder  (e.g. images/blue-dino.jpg)
       Optional: a smaller copy in images/thumbs/ with the same name loads faster.
    2. Add a new line to the list below, like:
         { name: "Blue Dino", category: "Squishy", image: "images/blue-dino.jpg" },

  Categories must be one of the names in CATEGORIES.
*/

const CATEGORIES = ["Squishy", "Fidgets", "Pop It", "Dumplings"];

const TOYS = [
  { name: "Mystery Shark Dumpling", category: "Dumplings", image: "images/mystery-shark-dumpling.jpg" },
  { name: "Orbeez Chicken",         category: "Squishy",   image: "images/orbeez-chicken.jpg" },
  { name: "Milk Bun Bear (Cream)",  category: "Squishy",   image: "images/milk-bun-bear-cream.jpg" },
  { name: "Milk Bun Bear (Cow)",    category: "Squishy",   image: "images/milk-bun-bear-cow.jpg" },
  { name: "Sparkle Unicorn",        category: "Squishy",   image: "images/sparkle-unicorn.jpg" },
  { name: "Happy Cookie",           category: "Squishy",   image: "images/happy-cookie.jpg" },
  { name: "Rainbow Spring",         category: "Fidgets",   image: "images/rainbow-spring.jpg" },
  { name: "Pop-Up Buddy",           category: "Fidgets",   image: "images/pop-up-buddy.jpg" },
];
