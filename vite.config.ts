import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue2";

export default defineConfig(({ command, isPreview }) => ({
    base: command === "build" || isPreview ? "/aoc/" : "/",
    plugins: [vue()],
    resolve: {
        alias: [
            { find: "@", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
            // vue-class-component is CommonJS-only; without this its require("vue") bundles a second Vue
            { find: /^vue$/, replacement: "vue/dist/vue.runtime.esm.js" },
        ],
        extensions: [".mjs", ".js", ".ts", ".json", ".vue"],
    },
    css: {
        preprocessorOptions: {
            scss: {
                additionalData: `@import "@/style/variables.scss";\n@import "@/style/media.scss";\n`,
            },
        },
    },
    build: {
        sourcemap: true,
        modulePreload: false,
        commonjsOptions: {
            // CommonJS require("vue") must get the Vue constructor, not a namespace wrapper
            requireReturnsDefault: (id: string) => id.includes("vue.runtime.esm"),
        },
    },
}));
