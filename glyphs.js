const paths=['M3 5h18v3H3zm2 5h4v10H5zm6 0h4v10h-4zm6 0h3v10h-3z','M2 18h20v3H2zm2-2 5-8 4 4 5-10 3 14z','M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z','M12 2a10 10 0 1 0 10 10H12zm3 0v7h7a10 10 0 0 0-7-7z'];
// Woodcut-like catalog marks group releases by subject.
const glyphs=[
 [/water|pfas|streamgage|tide|beach|lead|effluent|flood/i,'M12 1C10 6 4 11 4 15a8 8 0 0 0 16 0C20 11 14 5 12 1zm-5 14h2a3 3 0 0 0 3 3v2a5 5 0 0 1-5-5z'],
 [/aviation|aviat|route|aircraft|strike|arrivals/i,'M11 2h2l1 7 8 5v2l-8-2-1 5 3 2v1l-4-1-4 1v-1l3-2-1-5-8 2v-2l8-5z'],
 [/bank|retail|price|electric|emission|short|reliability/i,'M2 19h20v2H2zm2-2v-5h3v5zm6 0V8h3v9zm6 0V3h3v14z'],
 [/court|trial|merger|penalty|grant|award|complaint|adjudication|enforcement/i,paths[0]],
 [/medical|recall|flu|health/i,'M8 2h8v6h6v8h-6v6H8v-6H2V8h6z'],
 [/rail|hazmat|vehicle/i,'M4 4h16v13H4zm3 3v4h4V7zm6 0v4h4V7zM6 18h3l-2 4H4zm9 0h3l2 4h-3z']
];
function glyph(x){return (glyphs.find(g=>g[0].test(x.title+' '+x.slug))||[null,paths[2]])[1]}
// Small single-ink cuts, printed at one size regardless of release row count.
glyphs.unshift(
 [/pricecatcher/,'M2 3h10l10 10-9 9L2 11zm5 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
 [/wildlife-strike/,'M1 8q6-1 11 5 2-8 7-9l-1 5 5-2-4 6-7 4-6-2z'],
 [/food-inspections/,'M4 2h2v6h1V2h2v6h1V2h2v8l-3 3v9H6v-9l-2-3zm14 0h2v20h-3v-9h-3q0-7 4-11z'],
 [/electric|eia861/,'M13 1 3 14h7l-1 9 12-15h-8z'],
 [/permit|planning/,'M1 12 12 2l11 10h-3v10h-6v-7h-4v7H4V12z'],
 [/sbir/,'M3 3h17v13H3zm2 2v2h13V5zm0 4v2h9V9zm3 7h5l-2 7-2-2-3 1zm6 0h4l3 6-3-1-2 2z'],
 [/tide|streamgage|beach/,'M1 6q4-5 8-1t7 0 7-1v4q-3-2-6 0t-8 0-8 2zm0 8q4-5 8-1t7 0 7-1v4q-3-2-6 0t-8 0-8 2z'],
 [/flunet|medical|device-recall/,'M8 2h8v6h6v8h-6v6H8v-6H2V8h6z'],
 [/msha|enforcement-citations/,'m1 20 9-16 5 8 2-4 6 12zm8-11-3 5 4-2 3 2z'],
 [/charity|funding-trajectory/,'M12 21 3 12C-4 3 7-2 12 6c6-8 16-2 9 6z'],
 [/fair|trademark/,'M12 1 22 6v7c0 4-6 8-10 10-4-2-10-6-10-10V6zm0 4-6 3v5c0 2 3 5 6 6z'],
 [/air-violation|caa-fce|installation/,'M1 21V10l6 3V8l6 4V3h5l2 11h3v7zm3-5v2h3v-2zm6 0v2h3v-2zm6 0v2h3v-2z']
);
