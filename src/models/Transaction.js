import mongoose from "mongoose";

const TransactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true,
      default: () =>
        "TXN" +
        Date.now().toString(36).toUpperCase() +
        Math.random().toString(36).substring(2, 6).toUpperCase(),
    },
    type: {
      type: String,
      enum: ["CASH_IN", "CASH_OUT", "DEBIT", "PAYMENT", "TRANSFER"],
      required: true,
    },
    step: { type: Number, required: true },
    amount: { type: Number, required: true },
    oldbalanceOrg: { type: Number, required: true },
    newbalanceOrig: { type: Number, required: true },
    oldbalanceDest: { type: Number, required: true },
    newbalanceDest: { type: Number, required: true },
    // ML results
    isFraud: { type: Boolean, required: true },
    fraudProbability: { type: Number, required: true },
    riskLevel: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      required: true,
    },
    predictionLabel: {
      type: String,
      enum: ["LEGITIMATE", "FRAUDULENT"],
      required: true,
    },
    // Engineered features stored for display
    balanceChange: { type: Number },
    destinationChange: { type: Number },
    amountRatio: { type: Number },
    // Optional: analyst note
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

const Transaction =
  mongoose.models.Transaction ||
  mongoose.model("Transaction", TransactionSchema);

export default Transaction;
