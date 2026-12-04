import variant from "@jitl/quickjs-wasmfile-release-sync";
import {
  newQuickJSWASMModuleFromVariant,
  shouldInterruptAfterDeadline,
} from "quickjs-emscripten-core";
import { exercises } from "./practice";

self.onmessage = async ({
  data,
}: MessageEvent<{ source: string; exercise: number }>) => {
  try {
    const module = await newQuickJSWASMModuleFromVariant(variant);
    const runtime = module.newRuntime();
    runtime.setMemoryLimit(32 * 1024 * 1024);
    runtime.setInterruptHandler(
      shouldInterruptAfterDeadline(Date.now() + 1800),
    );
    try {
      const cases = exercises[data.exercise].cases.map(({ args, expected }) => {
        const vm = runtime.newContext();
        try {
          const result = vm.evalCode(
            `
            ${data.source}\n
            ;solve(...${JSON.stringify(args)});
          `,
            "solution.js",
          );
          if (result.error) {
            const error = vm.dump(result.error);
            result.error.dispose();
            throw new Error(String(error?.message ?? error).slice(0, 250));
          }
          try {
            const pass =
              expected === null
                ? vm.eq(result.value, vm.null)
                : vm.typeof(result.value) === "number" &&
                  vm.getNumber(result.value) === expected;
            return pass;
          } finally {
            result.value.dispose();
          }
        } finally {
          vm.dispose();
        }
      });
      self.postMessage({ cases });
    } finally {
      runtime.dispose();
    }
  } catch (reason) {
    self.postMessage({
      error: reason instanceof Error ? reason.message : "Execution failed",
    });
  }
};
