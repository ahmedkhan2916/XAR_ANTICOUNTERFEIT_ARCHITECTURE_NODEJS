import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, trim: true },
    tenantId: { type: String, required: true, trim: true, index: true },
    signature: { type: String, required: true },
    patternHash: { type: String, required: true },
    patternImage: String,
    finalImage: String,

    fingerprint: {
      cells: { type: [Number], required: true },
      texture: { type: [Number], required: true },
      entropy: Number,
      variance: Number,
    },

    status: {
      type: String,
      enum: ["active", "blocked", "used"],
      default: "active",
    },

    scans: [
      {
        timestamp: {
          type: Date,
          default: Date.now,
        },
        result: String,
        score: Number,
        location: {
          lat: Number,
          lng: Number,
        },
      },
    ],

    version: {
      type: Number,
      default: 1,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

productSchema.index({ productId: 1, tenantId: 1 }, { unique: true });

export default mongoose.model("Product", productSchema);
