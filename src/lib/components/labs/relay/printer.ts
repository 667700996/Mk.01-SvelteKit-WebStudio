/** Fetches the printer and the reader, and has the alphabet drawn. The canvas exists in browsers only. */
export async function openPrinter() {
  const family = getComputedStyle(document.body).fontFamily;
  const [print, { sameWord }] = await Promise.all([
    import("$lib/engine/relay/print"),
    import("$lib/engine/relay/reader"),
    document.fonts.load(`680 64px ${family}`, "Aa1"),
  ]);
  return { print, same: sameWord, family, sizes: await print.alphabets(family) };
}
export type Printer = Awaited<ReturnType<typeof openPrinter>>;
