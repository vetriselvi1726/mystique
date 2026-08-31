import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed for users (Admin)
const DEFAULT_USERS = [
  {
    id: "user-admin",
    name: "Mystique Admin",
    email: "admin@mystique.com",
    // Hashed value of "admin123"
    passwordHash: "$2a$10$YwibdlNY2pYiCweGV/gk5.x3LH0VxCHdELvxBUL9FZeBurZeO5Iwi",
    role: "admin",
    createdAt: new Date().toISOString()
  },
  {
    id: "user-temp-admin",
    name: "Temp Admin",
    email: "temp_admin@mystique.com",
    // Hashed value of "admin123"
    passwordHash: "$2a$10$YwibdlNY2pYiCweGV/gk5.x3LH0VxCHdELvxBUL9FZeBurZeO5Iwi",
    role: "admin",
    createdAt: new Date().toISOString()
  }
];

export async function getProducts() {
  try {
    if (!fs.existsSync(PRODUCTS_FILE)) {
      return [];
    }
    const data = await fs.promises.readFile(PRODUCTS_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (error) {
    console.error("Error reading products database:", error);
    return [];
  }
}

export async function saveProducts(products) {
  try {
    await fs.promises.writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error("Error writing products database:", error);
    return false;
  }
}

export async function getUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      await saveUsers(DEFAULT_USERS);
      return DEFAULT_USERS;
    }
    const data = await fs.promises.readFile(USERS_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (error) {
    console.error("Error reading users database:", error);
    return DEFAULT_USERS;
  }
}

export async function saveUsers(users) {
  try {
    await fs.promises.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error("Error writing users database:", error);
    return false;
  }
}
