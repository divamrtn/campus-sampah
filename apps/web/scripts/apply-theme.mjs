/**
 * Mengganti warna yang tertulis langsung (blue-*, indigo-*, sky-*, #13206b, dst.)
 * menjadi token tema: brand-* dan accent-*.
 *
 * Jalankan dari folder yang berisi src/:
 *   node scripts/apply-theme.mjs --dry     lihat dulu tanpa mengubah file
 *   node scripts/apply-theme.mjs           terapkan
 *
 * Aman dijalankan berulang kali. Commit ke Git dulu agar mudah dibatalkan.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

const args = process.argv.slice(2);
const DRY = args.includes("--dry");
const ROOT = args.find((a) => !a.startsWith("--")) || "src";
const EXTENSIONS = new Set([".tsx", ".ts", ".jsx", ".js"]);

/** Urutan penting: aturan khusus dulu, baru aturan umum. */
const RULES = [
    // khusus: ubin logo, judul grup menu, dan teks kecil di sidebar
    [/bg-sky-400 text-white/g, "bg-accent-500 text-white"],
    [/text-sky-300\/80/g, "text-brand-300"],
    [/truncate text-xs text-sky-300(?!\/)/g, "truncate text-xs text-brand-300"],
    // warna navy yang tertulis langsung
    [/\[#13206b\]/g, "brand-900"],
    [/\[#1[cd]2f9[35]\]/g, "brand-800"],
    // skala biru -> warna utama
    [/\b(?:blue|indigo)-(50|100|200|300|400|500|600|700|800|900|950)\b/g, "brand-$1"],
    // skala sky: 300 dan 400 jadi aksen, sisanya warna utama
    [/\bsky-300\b/g, "accent-300"],
    [/\bsky-400\b/g, "accent-400"],
    [/\bsky-(50|100|200|500|600|700|800|900|950)\b/g, "brand-$1"],
];

/** Warna yang tidak diubah otomatis, hanya dilaporkan agar bisa dicek manual. */
const LEFTOVER = [
    [/\[#[0-9a-fA-F]{3,8}\]/g, "warna hex tertulis langsung"],
    [/\b(?:cyan|teal|violet|fuchsia|pink|rose)-\d{2,3}\b/g, "skala warna lain"],
];

function walk(dir) {
    const out = [];
    for (const name of readdirSync(dir)) {
        if (name === "node_modules" || name.startsWith(".")) continue;
        const full = join(dir, name);
        if (statSync(full).isDirectory()) out.push(...walk(full));
        else if (EXTENSIONS.has(extname(name))) out.push(full);
    }
    return out;
}

let files;
try {
    files = walk(ROOT);
} catch {
    console.error(`Folder "${ROOT}" tidak ditemukan. Jalankan dari folder yang berisi src/.`);
    process.exit(1);
}

let totalChanges = 0;
let changedFiles = 0;
const leftovers = [];

for (const file of files) {
    const original = readFileSync(file, "utf8");
    let text = original;
    let count = 0;

    for (const [pattern, replacement] of RULES) {
        text = text.replace(pattern, (...m) => {
            count++;
            // dukung grup tangkapan seperti $1
            return replacement.replace(/\$(\d)/g, (_, i) => m[Number(i)]);
        });
    }

    if (text !== original) {
        changedFiles++;
        totalChanges += count;
        console.log(`${DRY ? "[dry] " : ""}${file.replaceAll("\\", "/")}  (${count} perubahan)`);
        if (!DRY) writeFileSync(file, text);
    }

    text.split("\n").forEach((line, i) => {
        for (const [pattern, label] of LEFTOVER) {
            const found = line.match(pattern);
            if (found) leftovers.push(`${file.replaceAll("\\", "/")}:${i + 1}  ${label}: ${[...new Set(found)].join(", ")}`);
        }
    });
}

console.log(`\n${DRY ? "Simulasi: " : ""}${totalChanges} perubahan di ${changedFiles} dari ${files.length} file.`);

if (leftovers.length) {
    console.log("\nPerlu dicek manual (tidak diubah otomatis):");
    leftovers.forEach((l) => console.log("  " + l));
    console.log("\nGanti dengan class brand-* atau accent-* bila warnanya ingin ikut tema.");
}