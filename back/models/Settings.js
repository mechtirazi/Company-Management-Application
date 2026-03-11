const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: { type: String, enum: ["admin", "manager", "employee"] },

  // Settings
  settings: {
    theme: { type: String, default: "light" },
    language: { type: String, default: "en" },
    emailNotif: { type: Boolean, default: true },
  },
});
