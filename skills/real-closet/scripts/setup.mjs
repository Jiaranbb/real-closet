import { resolveTools } from "./lib/tools.mjs";

try {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length && !["--check", "--install"].includes(args[0])))
    throw Error("Usage: node scripts/setup.mjs [--check | --install]");
  if (Number(process.versions.node.split(".")[0]) < 20) throw Error("Use Node.js 20 or newer");
  const tools = await resolveTools(args[0] === "--install");
  console.log(JSON.stringify({ node: process.version, ...tools }, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
