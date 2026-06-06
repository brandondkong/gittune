import path from "path";
import { program } from "commander";
import dotenv from "dotenv";

import initCommand from "./commands/init";

const envDir = path.resolve(__dirname, "../.env");
dotenv.config({
    quiet: true,
    path: envDir,
});

program.
    addCommand(initCommand);

console.log("Loading configs from ", envDir);
program.parse();
