const SHORT_LENGTH = 520;

function toBlock(text) {
  const heading = text.match(/^#+\s*(.+)$/);
  return heading ? { heading: heading[1] } : { text };
}

function cutAtWord(text, length) {
  const cut = text.slice(0, length);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

// Splits a description into paragraphs and headings, with a short version
// for descriptions too long to show at once.
export function readDescription(description) {
  const full = description
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(toBlock);

  const short = [];
  let length = 0;
  for (const block of full) {
    const text = block.heading ?? block.text;
    if (length >= SHORT_LENGTH) break;
    const isTooLong = block.text && length + text.length > SHORT_LENGTH * 1.5;
    short.push(
      isTooLong ? { text: cutAtWord(text, SHORT_LENGTH - length) } : block,
    );
    length += text.length;
  }
  while (short.length > 1 && short.at(-1).heading) short.pop();

  const isLong =
    short.length < full.length || short.at(-1)?.text !== full.at(-1)?.text;
  return { full, short, isLong };
}
