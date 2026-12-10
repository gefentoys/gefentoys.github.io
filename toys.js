/*
  הצעצועים של גפן — רשימת הצעצועים
  --------------------------
  כדי להוסיף צעצוע:
    1. שימו את התמונה בתיקייה  images/  (למשל images/blue-dino.jpg)
       לא חובה: עותק קטן באותו שם בתיקייה images/thumbs/ ייטען מהר יותר.
    2. הוסיפו שורה לרשימה למטה, למשל:
         { name: "דינו כחול", category: "סקווישי", image: "images/blue-dino.jpg", price: 12 },

  price = המחיר בשקלים (מספר בלבד). צעצוע בלי מחיר? פשוט משמיטים את price.
  הקטגוריה חייבת להיות אחת מהשמות ב-CATEGORIES.
  כל תמונה מופיעה פעם אחת בלבד (היא משמשת גם כמזהה של הצעצוע בסל).
*/

// מתנה: הפתעה ושקית מעוצבת בהזמנה מהסכום הזה ומעלה (בשקלים)
const GIFT_THRESHOLD = 20;

const CATEGORIES = ["סקווישי", "פידג'טים", "פופ איט", "דמפלינג (סקווישי)"];

const TOYS = [
  { name: "דמפלינג מצא את הכריש",   category: "דמפלינג (סקווישי)", image: "images/mystery-shark-dumpling.jpg", price: 15 },
  { name: "תרנגולת אורביז",     category: "סקווישי",           image: "images/orbeez-chicken.jpg", price: 12 },
  { name: "דונאט חיה (כלב)", category: "סקווישי",           image: "images/milk-bun-bear-cream.jpg", price: 17 },
  { name: "דונאט חיה (פרה)", category: "סקווישי",           image: "images/milk-bun-bear-cow.jpg", price: 17 },
  { name: "סקווישי חד קרן",        category: "סקווישי",           image: "images/sparkle-unicorn.jpg", price: 10 },
  { name: "סקווישי עוגיה",        category: "סקווישי",           image: "images/happy-cookie.jpg", price: 10 },
  { name: "קפיץ מסולסל",           category: "פידג'טים",          image: "images/rainbow-spring.jpg", price: 2 },
  { name: "קפיץ קפוץ עם פרצוף",       category: "פידג'טים",          image: "images/pop-up-buddy.jpg", price: 2 },
];
