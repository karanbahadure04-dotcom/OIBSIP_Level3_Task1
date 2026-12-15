const pizzas = [
  // ─── VEG PIZZAS ──────────────────────────────────────────────────────────────
  {
    name: "New York-Style Pizza",
    description: "Authentic New York-style large hand-tossed pie with a thin, crispy foldable crust, tangy San Marzano marinara, and rich shredded mozzarella.",
    category: "Veg",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 329, medium: 549, large: 799 },
    badge: "NYC Classic",
    rating: 4.8,
    ratingCount: 412,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Wheat Thin Crust", additionalPrice: 59 }
    ],
    toppings: [
      { name: "Extra Mozzarella", price: 60, isVeg: true },
      { name: "Crisp Capsicum", price: 35, isVeg: true },
      { name: "Black Olives", price: 40, isVeg: true },
      { name: "Sliced Jalapenos", price: 40, isVeg: true }
    ],
    inStock: true,
    preparationTime: 25
  },
  {
    name: "Spinach Pizza",
    description: "Earthy sautéed baby spinach, roasted garlic cloves, creamy ricotta dollops, and molten mozzarella on an artisan whole-wheat crust.",
    category: "Veg",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1576458088443-04a19bb13da6?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 279, medium: 479, large: 699 },
    badge: "Healthy Gourmet",
    rating: 4.7,
    ratingCount: 285,
    crustOptions: [
      { name: "Wheat Thin Crust", additionalPrice: 0 },
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 }
    ],
    toppings: [
      { name: "Extra Spinach", price: 35, isVeg: true },
      { name: "Ricotta Dollops", price: 55, isVeg: true },
      { name: "Roasted Garlic", price: 30, isVeg: true }
    ],
    inStock: true,
    preparationTime: 22
  },
  {
    name: "Artichoke Pizza",
    description: "Tender marinated Roman artichoke hearts, sun-dried tomatoes, caramelized onions, parmesan flakes, and creamy mozzarella on a golden crust.",
    category: "Veg",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1555072956-7758afb20e8f?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 319, medium: 549, large: 789 },
    badge: "Chef's Special",
    rating: 4.8,
    ratingCount: 198,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Fresh Pan Crust", additionalPrice: 49 },
      { name: "Cheese Burst", additionalPrice: 99 }
    ],
    toppings: [
      { name: "Extra Artichoke Hearts", price: 60, isVeg: true },
      { name: "Sun-Dried Tomatoes", price: 45, isVeg: true },
      { name: "Parmesan Shavings", price: 50, isVeg: true }
    ],
    inStock: true,
    preparationTime: 25
  },
  {
    name: "Pizza with Peppers",
    description: "Vibrant fire-roasted trio of red, yellow, and green bell peppers with sliced red paprika, pickled jalapenos, and molten Italian cheese.",
    category: "Veg",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 249, medium: 429, large: 649 },
    badge: "Crisp & Fresh",
    rating: 4.6,
    ratingCount: 320,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Fresh Pan Crust", additionalPrice: 49 }
    ],
    toppings: [
      { name: "Extra Roasted Peppers", price: 40, isVeg: true },
      { name: "Feta Cheese Crumbles", price: 55, isVeg: true },
      { name: "Sliced Jalapenos", price: 40, isVeg: true }
    ],
    inStock: true,
    preparationTime: 20
  },
  {
    name: "Classic Margherita",
    description: "Timeless Italian classic featuring San Marzano herb tomato sauce, 100% authentic diced mozzarella cheese, and fresh garden basil leaves.",
    category: "Veg",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 199, medium: 349, large: 549 },
    badge: "Bestseller",
    rating: 4.8,
    ratingCount: 540,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Fresh Pan Crust", additionalPrice: 49 },
      { name: "Wheat Thin Crust", additionalPrice: 59 }
    ],
    toppings: [
      { name: "Extra Mozzarella", price: 60, isVeg: true },
      { name: "Black Olives", price: 40, isVeg: true },
      { name: "Crisp Capsicum", price: 35, isVeg: true },
      { name: "Fresh Basil", price: 30, isVeg: true }
    ],
    inStock: true,
    preparationTime: 20
  },
  {
    name: "Farmhouse Supreme",
    description: "Hearty combination of crunchy onions, crisp green capsicum, butter-grilled button mushrooms, and ripe juicy tomatoes on melted cheese.",
    category: "Veg",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 269, medium: 469, large: 689 },
    badge: "Most Popular",
    rating: 4.7,
    ratingCount: 460,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Fresh Pan Crust", additionalPrice: 49 }
    ],
    toppings: [
      { name: "Extra Mozzarella", price: 60, isVeg: true },
      { name: "Golden Corn", price: 40, isVeg: true },
      { name: "Sliced Jalapenos", price: 40, isVeg: true },
      { name: "Grilled Mushrooms", price: 45, isVeg: true }
    ],
    inStock: true,
    preparationTime: 25
  },
  {
    name: "Peppy Paneer Tikka",
    description: "Flavorful chunks of tandoori marinated spicy paneer, crunchy capsicum, spicy red paprika, and gooey mozzarella cheese.",
    category: "Veg",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 289, medium: 499, large: 749 },
    badge: "Spicy",
    rating: 4.9,
    ratingCount: 582,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Wheat Thin Crust", additionalPrice: 59 }
    ],
    toppings: [
      { name: "Extra Paneer Cubes", price: 65, isVeg: true },
      { name: "Red Paprika", price: 40, isVeg: true },
      { name: "Extra Cheese", price: 60, isVeg: true }
    ],
    inStock: true,
    preparationTime: 25
  },

  // ─── NON-VEG PIZZAS (ONLY THE 7 REQUESTED) ───────────────────────────────────
  {
    name: "Chicken Tikka Pizza",
    description: "Succulent cubes of clay-oven tandoor marinated chicken tikka, crunchy capsicum, red onion slices, and fresh coriander mint drizzle on mozzarella.",
    category: "Non-Veg",
    isVeg: false,
    image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 359, medium: 619, large: 869 },
    badge: "Desi Bestseller",
    rating: 4.9,
    ratingCount: 780,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Wheat Thin Crust", additionalPrice: 59 }
    ],
    toppings: [
      { name: "Extra Tikka Chunks", price: 80, isVeg: false },
      { name: "Mint Chutney Drizzle", price: 30, isVeg: true },
      { name: "Extra Cheese", price: 60, isVeg: true }
    ],
    inStock: true,
    preparationTime: 28
  },
  {
    name: "Chicken Pepperoni Pizza",
    description: "Loaded generously with spicy cured chicken pepperoni rounds, roasted bell peppers, and stringy melted mozzarella on rich marinara.",
    category: "Non-Veg",
    isVeg: false,
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 369, medium: 629, large: 879 },
    badge: "Meat Lovers",
    rating: 4.9,
    ratingCount: 650,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Fresh Pan Crust", additionalPrice: 49 }
    ],
    toppings: [
      { name: "Double Chicken Pepperoni", price: 90, isVeg: false },
      { name: "Extra Mozzarella", price: 60, isVeg: true },
      { name: "Hot Chili Flakes", price: 20, isVeg: true }
    ],
    inStock: true,
    preparationTime: 24
  },
  {
    name: "BBQ Chicken Pizza",
    description: "Smoky hickory barbecue sauce base, tender grilled chicken strips, caramelized red onions, sweet corn, and smoked provolone-mozzarella blend.",
    category: "Non-Veg",
    isVeg: false,
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 349, medium: 599, large: 849 },
    badge: "Smoky & Rich",
    rating: 4.8,
    ratingCount: 520,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Fresh Pan Crust", additionalPrice: 49 }
    ],
    toppings: [
      { name: "Extra BBQ Chicken", price: 80, isVeg: false },
      { name: "Caramelized Onions", price: 35, isVeg: true },
      { name: "Chipotle Drizzle", price: 30, isVeg: true }
    ],
    inStock: true,
    preparationTime: 26
  },
  {
    name: "Chicken Supreme Pizza",
    description: "An ultimate feast with grilled chicken breast, spicy chicken sausage, button mushrooms, black olives, and green capsicum under double mozzarella.",
    category: "Non-Veg",
    isVeg: false,
    image: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 379, medium: 649, large: 899 },
    badge: "Supreme Feast",
    rating: 4.9,
    ratingCount: 710,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Fresh Pan Crust", additionalPrice: 49 }
    ],
    toppings: [
      { name: "Extra Chicken Chunks", price: 80, isVeg: false },
      { name: "Extra Mushrooms", price: 45, isVeg: true },
      { name: "Extra Cheese", price: 60, isVeg: true }
    ],
    inStock: true,
    preparationTime: 28
  },
  {
    name: "Peri-Peri Chicken Pizza",
    description: "Fiery bird's eye chili peri-peri marinated chicken, roasted red peppers, spicy jalapenos, spring onions, and a zesty peri-peri mayonnaise drizzle.",
    category: "Non-Veg",
    isVeg: false,
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 359, medium: 619, large: 869 },
    badge: "🔥 Hot & Spicy",
    rating: 4.7,
    ratingCount: 440,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 }
    ],
    toppings: [
      { name: "Extra Peri-Peri Chicken", price: 80, isVeg: false },
      { name: "Peri-Peri Sauce Drizzle", price: 30, isVeg: true },
      { name: "Spring Onions", price: 25, isVeg: true }
    ],
    inStock: true,
    preparationTime: 25
  },
  {
    name: "Chicken Sausage Pizza",
    description: "Plump juicy smoked chicken sausage medallions, sweet caramelized onions, roasted garlic, and a tangy honey mustard drizzle on melted cheese.",
    category: "Non-Veg",
    isVeg: false,
    image: "https://images.unsplash.com/photo-1506354666786-959d6d497f1a?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 339, medium: 579, large: 829 },
    badge: "Smoky Classic",
    rating: 4.7,
    ratingCount: 390,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Fresh Pan Crust", additionalPrice: 49 }
    ],
    toppings: [
      { name: "Double Chicken Sausage", price: 80, isVeg: false },
      { name: "Caramelized Onions", price: 35, isVeg: true },
      { name: "Honey Mustard Drizzle", price: 30, isVeg: true }
    ],
    inStock: true,
    preparationTime: 24
  },
  {
    name: "Tandoori Chicken Pizza",
    description: "Traditional Punjabi style tandoori spiced chicken, rich makhani gravy base, julienned red onions, and chaat masala sprinkle over molten cheese.",
    category: "Non-Veg",
    isVeg: false,
    image: "https://images.unsplash.com/photo-1548369937-47519962c11a?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 359, medium: 619, large: 869 },
    badge: "Indian Fusion",
    rating: 4.9,
    ratingCount: 620,
    crustOptions: [
      { name: "New Hand Tossed", additionalPrice: 0 },
      { name: "Cheese Burst", additionalPrice: 99 },
      { name: "Wheat Thin Crust", additionalPrice: 59 }
    ],
    toppings: [
      { name: "Extra Tandoori Chicken", price: 80, isVeg: false },
      { name: "Mint Chutney", price: 30, isVeg: true },
      { name: "Chaat Masala Sprinkle", price: 20, isVeg: true }
    ],
    inStock: true,
    preparationTime: 28
  },

  // ─── BEVERAGES (EXACTLY THE 7 REQUESTED) ──────────────────────────────────────
  {
    name: "Cold Coffee",
    description: "Rich, creamy iced coffee frappe blended with double-shot espresso, chilled creamy milk, and chocolate fudge syrup.",
    category: "Beverages",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 119, medium: 119, large: 119 },
    badge: "Cafe Favourite",
    rating: 4.8,
    ratingCount: 410,
    crustOptions: [{ name: "Chilled", additionalPrice: 0 }],
    toppings: [],
    inStock: true,
    preparationTime: 5
  },
  {
    name: "Chocolate Milkshake",
    description: "Decadent thick milkshake crafted with premium Belgian cocoa, creamy milk, chocolate drizzle, and whipped cream topping.",
    category: "Beverages",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1584649258298-7ecf2437f769?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 129, medium: 129, large: 129 },
    badge: "Choco Decadence",
    rating: 4.9,
    ratingCount: 480,
    crustOptions: [{ name: "Chilled", additionalPrice: 0 }],
    toppings: [],
    inStock: true,
    preparationTime: 5
  },
  {
    name: "Strawberry Milkshake",
    description: "Fresh farm strawberries blended into a silky pink milkshake with real strawberry puree swirl and whipped cream.",
    category: "Beverages",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 129, medium: 129, large: 129 },
    badge: "Fresh Berry",
    rating: 4.7,
    ratingCount: 340,
    crustOptions: [{ name: "Chilled", additionalPrice: 0 }],
    toppings: [],
    inStock: true,
    preparationTime: 5
  },
  {
    name: "Mango Smoothie",
    description: "Pure Alphonso mango pulp blended with Greek yogurt, chilled milk, and raw honey — tropical sunshine in a glass.",
    category: "Beverages",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 119, medium: 119, large: 119 },
    badge: "Summer Special",
    rating: 4.8,
    ratingCount: 360,
    crustOptions: [{ name: "Chilled", additionalPrice: 0 }],
    toppings: [],
    inStock: true,
    preparationTime: 5
  },
  {
    name: "Fresh Lime Soda",
    description: "Sparkling chilled soda infused with freshly pressed zesty limes, mint sprig, and your choice of sweet, salted or mixed masala.",
    category: "Beverages",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1609951651556-5334e2706168?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 79, medium: 79, large: 79 },
    badge: "Cooling Refresher",
    rating: 4.6,
    ratingCount: 260,
    crustOptions: [{ name: "Chilled", additionalPrice: 0 }],
    toppings: [],
    inStock: true,
    preparationTime: 3
  },
  {
    name: "Iced Tea",
    description: "Slow-brewed aromatic Ceylon black tea chilled with natural peach and lemon extracts, garnished with fresh mint and lemon wheels.",
    category: "Beverages",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 89, medium: 89, large: 89 },
    badge: "Crisp & Light",
    rating: 4.6,
    ratingCount: 290,
    crustOptions: [{ name: "Chilled", additionalPrice: 0 }],
    toppings: [],
    inStock: true,
    preparationTime: 3
  },
  {
    name: "Oreo Milkshake",
    description: "Crunchy Oreo cookies blitzed with Madagascar vanilla ice cream and full cream milk, topped with crunchy cookie crumble.",
    category: "Beverages",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 139, medium: 139, large: 139 },
    badge: "Top Seller",
    rating: 4.9,
    ratingCount: 640,
    crustOptions: [{ name: "Chilled", additionalPrice: 0 }],
    toppings: [],
    inStock: true,
    preparationTime: 5
  },

  // ─── DESSERTS (EXACTLY THE 5 REQUESTED) ───────────────────────────────────────
  {
    name: "Pistachio Kunafa Cheesecake",
    description: "Middle-Eastern fusion masterpiece: butter-crisped golden shredded kunafa pastry layered over velvet cream cheese and Iranian pistachio praline.",
    category: "Desserts",
    isVeg: true,
    image: "https://images.pexels.com/photos/7811426/pexels-photo-7811426.jpeg?auto=compress&cs=tinysrgb&w=1600",
    prices: { regular: 229, medium: 229, large: 229 },
    badge: "Viral Trend",
    rating: 4.9,
    ratingCount: 380,
    crustOptions: [{ name: "Dessert", additionalPrice: 0 }],
    toppings: [{ name: "Extra Crushed Pistachios", price: 40, isVeg: true }],
    inStock: true,
    preparationTime: 8
  },
  {
    name: "Belgian Chocolate Lava Cake",
    description: "Warm, dark Belgian chocolate sponge cake with an irresistible molten chocolate ganache center that oozes luxuriously on the first spoon.",
    category: "Desserts",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 149, medium: 149, large: 149 },
    badge: "All-Time Classic",
    rating: 4.9,
    ratingCount: 1100,
    crustOptions: [{ name: "Warm", additionalPrice: 0 }],
    toppings: [{ name: "Vanilla Bean Ice Cream Scoop", price: 45, isVeg: true }],
    inStock: true,
    preparationTime: 10
  },
  {
    name: "Blueberry Cheesecake",
    description: "Authentic New York baked cheesecake on a golden graham cracker crust, topped lavishly with sweet and tart whole wild blueberry compote.",
    category: "Desserts",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=1600&q=90",
    prices: { regular: 179, medium: 179, large: 179 },
    badge: "NY Signature",
    rating: 4.8,
    ratingCount: 470,
    crustOptions: [{ name: "Chilled", additionalPrice: 0 }],
    toppings: [{ name: "Extra Blueberry Compote", price: 35, isVeg: true }],
    inStock: true,
    preparationTime: 5
  },
  {
    name: "Tiramisu",
    description: "Traditional Italian masterpiece featuring espresso-dipped Savoiardi ladyfingers layered with whipped mascarpone cream and dusted with dark cocoa.",
    category: "Desserts",
    isVeg: true,
    image: "https://i.pinimg.com/736x/33/37/25/333725d5718de61ae9314da6b00c6cc2.jpg",
    prices: { regular: 189, medium: 189, large: 189 },
    badge: "Italian Heritage",
    rating: 4.8,
    ratingCount: 430,
    crustOptions: [{ name: "Chilled", additionalPrice: 0 }],
    toppings: [],
    inStock: true,
    preparationTime: 5
  },
  {
    name: "Ferrero Rocher Chocolate Cake",
    description: "Ultra-moist Belgian chocolate fudge cake smothered with Nutella hazelnut mousse, crisp wafer bits, and crowned with whole Ferrero Rocher truffles.",
    category: "Desserts",
    isVeg: true,
    image: "https://i.pinimg.com/1200x/cd/de/31/cdde31e5bb905e85dbc37c3eb529f301.jpg",
    prices: { regular: 219, medium: 219, large: 219 },
    badge: "Luxury Choco",
    rating: 4.9,
    ratingCount: 590,
    crustOptions: [{ name: "Chilled", additionalPrice: 0 }],
    toppings: [{ name: "Extra Ferrero Rocher Truffle", price: 60, isVeg: true }],
    inStock: true,
    preparationTime: 8
  }
];

const coupons = [
  {
    code: "PIZZA50",
    discountType: "PERCENTAGE",
    discountValue: 50,
    minOrderAmount: 399,
    maxDiscountAmount: 150,
    description: "50% OFF up to ₹150 on orders above ₹399",
    isActive: true
  },
  {
    code: "CHEESELOVE",
    discountType: "FLAT",
    discountValue: 100,
    minOrderAmount: 499,
    maxDiscountAmount: 100,
    description: "Flat ₹100 OFF on orders above ₹499",
    isActive: true
  },
  {
    code: "FIRSTORDER",
    discountType: "PERCENTAGE",
    discountValue: 30,
    minOrderAmount: 299,
    maxDiscountAmount: 200,
    description: "30% OFF up to ₹200 for your first order",
    isActive: true
  }
];

const defaultUsers = [
  {
    name: "Admin Karan",
    email: "admin@pizzanova.com",
    password: "AdminPassword123!",
    role: "admin",
    phone: "+91 9876543210",
    addresses: [
      {
        street: "42 Master Chef Avenue, Gourmet Lane",
        city: "Mumbai",
        state: "Maharashtra",
        zipCode: "400001",
        landmark: "Near Pizza Hub Central",
        isDefault: true
      }
    ]
  },
  {
    name: "Admin Karan (Legacy)",
    email: "admin@slicecraft.com",
    password: "AdminPassword123!",
    role: "admin",
    phone: "+91 9876543210",
    addresses: []
  },
  {
    name: "Alex Customer",
    email: "user@example.com",
    password: "UserPassword123!",
    role: "user",
    phone: "+91 9123456789",
    addresses: [
      {
        street: "Flat 402, Sunshine Residency, Park Street",
        city: "Bangalore",
        state: "Karnataka",
        zipCode: "560001",
        landmark: "Opposite City Garden",
        isDefault: true
      }
    ]
  }
];

module.exports = { pizzas, coupons, defaultUsers };
