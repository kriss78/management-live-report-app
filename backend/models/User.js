import mongoose from "mongoose";
const DEPARTEMENTS = [
                      "Direction Générale",
                      "IT",
                      "Marketing",
                      "Finance", 
                      "Ressources Humaines",
                      "Sécurité", 
                      "House Keeping", 
                      "Technique et maintenance",
                      "Evenementiel",
                      "Dépot Général",
                      "contrôle et caisse",
                      "Front-office",
                      "Restaurant",
                      "Bar",
                      "Cuisine",
                      "Patisserie"
                    ];

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ["user", "reviewer", "manager", "viewer"], default: "user" },
  department: { type: String, required: true, enum: DEPARTEMENTS },
});

export default mongoose.model("User", userSchema);