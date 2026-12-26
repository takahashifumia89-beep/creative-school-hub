export function frontendPreview() {
  return new Response(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="root"></main><script>
    const showError = (message) => {
      const output = document.createElement("pre");
      output.style.cssText = "white-space:pre-wrap;color:#a02435;padding:12px";
      output.textContent = String(message);
      document.body.append(output);
    };
    addEventListener("error", event => showError(event.message));
    addEventListener("unhandledrejection", event => showError(event.reason));
    function receive(event) {
      if (event.source !== parent || event.data?.type !== "frontend-run") return;
      removeEventListener("message", receive);
      const { html, css, code, runtime } = event.data;
      try {
        document.querySelector("#root").innerHTML = html;
        const style = document.createElement("style");
        style.textContent = css;
        document.head.append(style);
        const deps = runtime ? new Function(runtime + ";return FrontendRuntime;")() : {};
        const exports = {};
        const require = name => {
          if (!Object.hasOwn(deps, name)) throw Error("Unsupported import: " + name);
          return deps[name];
        };
        new Function("require", "exports", code)(require, exports);
        if (exports.default && deps.react) {
          const mount = document.createElement("div");
          document.querySelector("#root").append(mount);
          deps["react-dom/client"].createRoot(mount).render(deps.react.createElement(exports.default));
        }
      } catch (error) { showError(error); }
    }
    addEventListener("message", receive);
  </script></body></html>`,
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        "Content-Security-Policy":
          "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'",
      },
    },
  );
}
