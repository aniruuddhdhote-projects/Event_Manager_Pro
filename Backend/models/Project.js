import mongoose from "mongoose";

/* member ka structure */
const memberSchema = new mongoose.Schema({
  name: String,
  role: String,
  email: String,
  phone: String,
});

/* project ka structure */
const projectSchema = new mongoose.Schema({
  title: String,
  desc: String,
    members: [
    {
      name: String,
      role: String,
      email: String,
      phone: String,
    },
  ],
});


/* model export */
export default mongoose.model("Project", projectSchema);
