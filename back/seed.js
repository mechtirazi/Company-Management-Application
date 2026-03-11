const mongoose = require("mongoose");
const Department = require("./models/Department");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
require("dotenv").config();


// We'll assign managers after creating users
const seedDepartments = [
  { name: "Sales" },
  { name: "Engineering" },
  { name: "HR" },
];

const plainPasswords = {
  "alice@company.com": "newpassword123",
  "bob@company.com": "managerpass",
  "charlie@company.com": "employeepass",
};

const seedUsers = [
  {
    name: "Alice Manager",
    email: "alice@company.com",
    password: plainPasswords["alice@company.com"],
    role: "Admin",
  },
  {
    name: "Bob Manager",
    email: "bob@company.com",
    password: plainPasswords["bob@company.com"],
    role: "Manager",
    team: "Team B",
    department: "Engineering",
  },
  {
    name: "Charlie Employee",
    email: "charlie@company.com",
    password: plainPasswords["charlie@company.com"],
    role: "Employee",
    team: "Team A",
    department: "Sales",
  },
];


async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Department.deleteMany();
  await User.deleteMany();
  // Insert departments first (no manager yet)
  const departments = await Department.insertMany(seedDepartments);

  // Hash passwords and insert users
  const userDocs = [];
  for (let user of seedUsers) {
    const hashed = await bcrypt.hash(user.password, 10);
    // Assign department ObjectId if user has department
    let deptId = null;
    if (user.department) {
      const dept = departments.find(d => d.name === user.department);
      if (dept) deptId = dept._id;
    }
    const userDoc = await User.create({
      ...user,
      password: hashed,
      department: user.department || undefined,
    });
    userDocs.push(userDoc);
  }

  // Assign managers to departments (e.g., Bob is manager of Engineering)
  // Find Bob Manager
  const bob = userDocs.find(u => u.email === "bob@company.com");
  const sales = departments.find(d => d.name === "Sales");
  const engineering = departments.find(d => d.name === "Engineering");
  const hr = departments.find(d => d.name === "HR");

  // Assign Bob as manager of Engineering, Alice as manager of Sales, none for HR
  if (engineering && bob) engineering.manager = bob._id;
  const alice = userDocs.find(u => u.email === "alice@company.com");
  if (sales && alice) sales.manager = alice._id;
  // Save updated departments
  await Promise.all(departments.map(d => d.save()));

  console.log("Seeded departments and users with manager references.");
  mongoose.disconnect();
}

seed();
