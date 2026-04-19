// ============================================================
// data.js — Mock Data + localStorage CRUD
// ============================================================
const DK = {
  users:    'ap_users',
  products: 'ap_products',
  notifs:   'ap_notifs',
  settings: 'ap_settings',
  orders:   'ap_orders',
};

const getUsers    = () => JSON.parse(localStorage.getItem(DK.users)    || '[]');
const getProducts = () => JSON.parse(localStorage.getItem(DK.products) || '[]');
const getNotifs   = () => JSON.parse(localStorage.getItem(DK.notifs)   || '[]');
const getSettings = () => JSON.parse(localStorage.getItem(DK.settings) || '{}');
const getOrders   = () => JSON.parse(localStorage.getItem(DK.orders)   || '[]');

const saveUsers    = d => localStorage.setItem(DK.users,    JSON.stringify(d));
const saveProducts = d => localStorage.setItem(DK.products, JSON.stringify(d));
const saveNotifs   = d => localStorage.setItem(DK.notifs,   JSON.stringify(d));
const saveSettings = d => localStorage.setItem(DK.settings, JSON.stringify(d));
const saveOrders   = d => localStorage.setItem(DK.orders,   JSON.stringify(d));

const genId = () => Date.now() + Math.floor(Math.random() * 9999);

// ── Seed mock data on first load ──
(function seedData() {

  if (!localStorage.getItem(DK.users)) {
    saveUsers([
      { id:1, name:'Alice Johnson',  email:'alice@mail.com',  role:'Admin',     status:'Active',    created:'2025-01-12' },
      { id:2, name:'Bob Smith',      email:'bob@mail.com',    role:'Editor',    status:'Active',    created:'2025-02-18' },
      { id:3, name:'Carol White',    email:'carol@mail.com',  role:'Viewer',    status:'Inactive',  created:'2025-03-05' },
      { id:4, name:'David Brown',    email:'david@mail.com',  role:'Moderator', status:'Active',    created:'2025-03-22' },
      { id:5, name:'Eva Martinez',   email:'eva@mail.com',    role:'Editor',    status:'Active',    created:'2025-04-08' },
      { id:6, name:'Frank Lee',      email:'frank@mail.com',  role:'Viewer',    status:'Suspended', created:'2025-04-20' },
      { id:7, name:'Grace Kim',      email:'grace@mail.com',  role:'Editor',    status:'Active',    created:'2025-05-01' },
      { id:8, name:'Henry Patel',    email:'henry@mail.com',  role:'Admin',     status:'Active',    created:'2025-05-15' },
    ]);
  }

  if (!localStorage.getItem(DK.products)) {
    saveProducts([
      { id:1, name:'Wireless Headphones', price:79.99,  status:'In Stock',     qty:45,  category:'Electronics', emoji:'🎧' },
      { id:2, name:'Mechanical Keyboard', price:129.99, status:'In Stock',     qty:30,  category:'Electronics', emoji:'⌨️' },
      { id:3, name:'USB-C Hub',           price:49.99,  status:'Low Stock',    qty:8,   category:'Accessories', emoji:'🔌' },
      { id:4, name:'Monitor Stand',       price:35.00,  status:'In Stock',     qty:62,  category:'Furniture',   emoji:'🖥️' },
      { id:5, name:'HD Webcam',           price:89.99,  status:'Out of Stock', qty:0,   category:'Electronics', emoji:'📸' },
      { id:6, name:'Ergonomic Mouse',     price:55.50,  status:'In Stock',     qty:78,  category:'Accessories', emoji:'🖱️' },
      { id:7, name:'Laptop Stand',        price:42.00,  status:'In Stock',     qty:34,  category:'Furniture',   emoji:'💻' },
      { id:8, name:'LED Desk Lamp',       price:28.00,  status:'In Stock',     qty:110, category:'Furniture',   emoji:'💡' },
    ]);
  }

  if (!localStorage.getItem(DK.notifs)) {
    saveNotifs([
      { id:1, type:'user',   icon:'👤', title:'New User Registered', desc:'Alice Johnson just signed up.',          time:'2 min ago',  read:false },
      { id:2, type:'order',  icon:'🛒', title:'New Order Placed',    desc:'Order #1042 worth $129.99 placed.',      time:'15 min ago', read:false },
      { id:3, type:'alert',  icon:'⚠️', title:'Low Stock Alert',     desc:'USB-C Hub is almost out (8 remaining).', time:'1 hr ago',   read:true  },
      { id:4, type:'user',   icon:'🔒', title:'Account Suspended',   desc:'Frank Lee account was suspended.',       time:'3 hrs ago',  read:true  },
      { id:5, type:'order',  icon:'✅', title:'Order Delivered',     desc:'Order #1038 was delivered.',             time:'1 day ago',  read:true  },
      { id:6, type:'system', icon:'🔧', title:'System Updated',      desc:'App updated to version 2.0.0.',          time:'2 days ago', read:true  },
    ]);
  }

  if (!localStorage.getItem(DK.settings)) {
    saveSettings({ name:'Admin User', email:'admin@example.com', darkMode:false, notifications:true, emailAlerts:true });
  }

  if (!localStorage.getItem(DK.orders)) {
    saveOrders([
      { id:1001, customer:'Alice Johnson', product:'Wireless Headphones', amount:79.99,  status:'Delivered', date:'2025-04-10' },
      { id:1002, customer:'Bob Smith',     product:'Mechanical Keyboard',  amount:129.99, status:'Pending',   date:'2025-04-15' },
      { id:1003, customer:'David Brown',   product:'HD Webcam',            amount:89.99,  status:'Delivered', date:'2025-04-18' },
      { id:1004, customer:'Eva Martinez',  product:'Ergonomic Mouse',      amount:55.50,  status:'Cancelled', date:'2025-04-20' },
      { id:1005, customer:'Grace Kim',     product:'USB-C Hub',            amount:49.99,  status:'Delivered', date:'2025-04-22' },
      { id:1006, customer:'Henry Patel',   product:'Monitor Stand',        amount:35.00,  status:'Pending',   date:'2025-04-25' },
    ]);
  }

})();
