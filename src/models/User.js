import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
    },

    pin: {
      type: String,
      required: true,
      minlength: 6,
      maxlength: 6,
    },

    name: {
      type: String,
      default: "BankGuard User",
    },

    balance: {
      type: Number,
      default: 50000,
    },
  },
  {
    timestamps: true,
  }
);

const User =
  mongoose.models.User ||
  mongoose.model("User", UserSchema);

export default User;