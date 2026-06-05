import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const sessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    refreshToken: {
        type: String,
        required: true,
    }
}, { timestamps: true });

sessionSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60 });

sessionSchema.pre("save", async function () {
    if (!this.isModified("refreshToken")) {
        return;
    }
    this.refreshToken = await bcrypt.hash(this.refreshToken, 10);
});

sessionSchema.pre("findOneAndUpdate", async function () {
    const update = this.getUpdate();
    if (update.refreshToken) {
        update.refreshToken = await bcrypt.hash(update.refreshToken, 10);
    }
});
const Session = mongoose.model("Session", sessionSchema);

export default Session;