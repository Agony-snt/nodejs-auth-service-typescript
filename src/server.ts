import mongoose from "mongoose";
import configs from "./configs";
import { app } from "./app";

const connectToDataBase = async (): Promise<void> => {
    try {

        await mongoose.connect(configs.db_uri);
        console.log("Connected to data base successfully...");

        return;
    } catch (err) {
        return console.log("Data base connection error !!\nError: ", err);
    };
};

const startServer = (): void => {
    try {
        app.listen(configs.port, () => {
            console.log(`Server's running successfully on port ${configs.port}...`);
            return
        });
    } catch (err) {
        return console.log("Server error !!\nError:", err);
    }
};

const run = async (): Promise<void> => {
    try {
        await connectToDataBase();
        startServer();
    } catch (err) {
        console.log("Failed to start server:", err);
    }
};

run();