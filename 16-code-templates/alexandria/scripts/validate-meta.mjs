import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = path.join(root, "schemas", "index.meta.schema.json");
const yamlPath = path.join(root, "index.meta.yaml");
const cacheRoot = path.join(root, ".alexandria-tool-cache");
const ajvEntry = path.join(cacheRoot, "node_modules", "ajv", "package.json");

if (!fs.existsSync(schemaPath) || !fs.existsSync(yamlPath)) {
  console.error("Missing:", schemaPath, "or", yamlPath);
  process.exit(1);
}

if (!fs.existsSync(ajvEntry)) {
  fs.mkdirSync(cacheRoot, { recursive: true });
  fs.writeFileSync(
    path.join(cacheRoot, "package.json"),
    JSON.stringify({
      private: true,
      dependencies: { yaml: "2.6.0", ajv: "8.17.1", "ajv-formats": "3.0.1" },
    }),
    "utf8"
  );
  const inst = spawnSync("npm", ["install", "--no-fund", "--no-audit"], {
    cwd: cacheRoot,
    stdio: "inherit",
    shell: true,
  });
  if (inst.status !== 0) {
    console.error("npm install (ajv+yaml) failed in .alexandria-tool-cache");
    process.exit(1);
  }
}

const reqAjv = createRequire(ajvEntry);
const Ajv = reqAjv("ajv").default;
const addFormats = reqAjv("ajv-formats").default;
const yamlEntry = path.join(cacheRoot, "node_modules", "yaml", "package.json");
const { parse } = createRequire(yamlEntry)("yaml");

const doc = parse(fs.readFileSync(yamlPath, "utf8"));
const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);
if (!validate(doc)) {
  console.error(ajv.errorsText(validate.errors, { separator: "\n" }));
  process.exit(1);
}
console.log("index.meta.yaml: OK (AJV)");
process.exit(0);
