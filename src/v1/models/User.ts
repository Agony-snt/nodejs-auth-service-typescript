import mongoose from "mongoose";
import bcrypt from "bcrypt";

const schema = new mongoose.Schema({
    firstname: {
        type: String,
        required: true
    },

    lastname: {
        type: String,
        required: true
    },

    username: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    email: {
        type: String,
        default: null,
        required: false
    },

    password: {
        type: String,
        select: false,
        required: true
    },

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },

    refresh_token: {
        type: String,
        default: null,
        select: false,
        required: false
    }

}, { timestamps: true });

schema.pre("save", async function () {
    try {
        if (!this.isModified("password")) return;

        this.password = await bcrypt.hash(this.password, 12);
        return;
    } catch (err) {
        return err;
    }
});

export const usersModel = mongoose.model("User", schema);