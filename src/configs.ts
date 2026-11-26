import dotenv from "dotenv";
import type { StringValue } from "ms";

dotenv.config();

const {
    DB_URI,
    PORT,
    ACCESS_TOKEN_SECRET,
    ACCESS_EXPIRE_TIME,
    REFRESH_TOKEN_SECRET,
    REFRESH_EXPIRE_TIME
} = process.env;

if (
    !DB_URI ||
    !PORT ||
    !ACCESS_TOKEN_SECRET ||
    !ACCESS_EXPIRE_TIME ||
    !REFRESH_TOKEN_SECRET ||
    !REFRESH_EXPIRE_TIME
) {
    throw new Error("Required environment variables are missing");
}

export default {
    db_uri: DB_URI,
    port: PORT,

    auth: {
        accessSecret: ACCESS_TOKEN_SECRET,
        accessExp: ACCESS_EXPIRE_TIME as StringValue,
        refreshSecret: REFRESH_TOKEN_SECRET,
        refreshExp: REFRESH_EXPIRE_TIME as StringValue
    }
};