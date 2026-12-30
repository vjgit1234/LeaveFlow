// Lets Node run commands that use the import names of the application: "@/"
// for src/, and files without an ending (specs/005-sign-in, R7).
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const src = new URL("../src/", import.meta.url).href;

registerHooks({
  resolve(specifier, context, nextResolve) {
    let url;
    if (specifier.startsWith("@/")) {
      url = new URL(specifier.slice(2), src);
    } else if (
      specifier.startsWith(".") &&
      context.parentURL?.startsWith(src)
    ) {
      url = new URL(specifier, context.parentURL);
    } else {
      return nextResolve(specifier, context);
    }
    if (!existsSync(`${fileURLToPath(url)}.ts`)) {
      return nextResolve(url.href, context);
    }
    // Names the format, so that Node need not guess it and warn about that.
    return {
      ...nextResolve(`${url.href}.ts`, context),
      format: "module-typescript",
    };
  },
});
