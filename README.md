# Group of units modulo n · Visual Algebra

[Launch the app](https://visual-algebra.github.io/group-of-units/)

Open [the standalone app](dist/Group%20of%20units%20modulo%20n.html) in a browser. The app runs offline, with local fonts and no server. The previous file name is also kept for local bookmarks. The source entry point is [index.html](index.html).

## Finding a group

Choose **Groups** in the top navigation. In comparison mode, choose the left or right group to replace. Choose a group from **Isomorphic to**, or enter a modulus. The Order and Type filters narrow the list of available groups. Select a displayed isomorphism type to see all matches. Polynomial previews lead to the roots explorer.

The highest-order selected generator is red. Click a generator label to isolate its edges, and click again to restore the other colors. In the comparison of U₁₀₅ and U₆₅ the four red cycles sit in a square. The other edges show the difference between two factors of order two and one of order four.

## Start in class

1. Enter **7** on the home page. The Cayley graph uses actual residues. The action graph puts the corresponding primitive roots in their usual places. The automorphism graph labels each vertex by the image of the standard cyclic diagram.
2. Hover over a vertex to find the corresponding unit, root, and automorphism. Select **Untangle** to bring the bold cycle into the Cayley layout. Turn on **All roots** to see the fixed point at 1. In this example the six-cycle on exponents is (1 3 2 6 4 5).
3. Play the tripling map. Choose **Trace path** to follow three consecutive arrows and see the single arrow that replaces them. **Rewire edges** keeps labels fixed. **Relabel nodes** changes labels first and then restores their circular order. The arrows of the red cyclic diagram change step as the highlighted unit changes. At the third power all arrows reverse. A nonunit multiplier shows an endomorphism with a smaller image.
4. Open **Two Klein four-groups** from Home. Both groups have order four. Compare the effect of raising primitive eighth and twelfth roots to the fifth power. Untangle either diagram to move both at once. See [the draft notes](Volume%202%20notes.md) for the sign calculations.
5. Enter **64** to find two cycles of length 16 joined by multiplication by −1. Use Generators to change the edges. Choose a node of the subgroup lattice to highlight the subgroup. The order and Sunzi remainder panels give both abelian decompositions.
6. Open **Roots of unity** at 6. Step back in the factorization to first separate the factor x − 1. Reveal the linear factors, rational irreducibles, and cyclotomic polynomials. At 12, select ζ³ to see three squares below the factorizations. At 105, open Φ₁₀₅ in the table to see the terms of coefficient −2.

## Exports and scope

Each graphical panel and Cayley table has a View TikZ button. Choose Generic TikZ or visualalgebra.sty, then copy the picture or download a standalone TeX file. The second format includes a link to download the style file. Zooming leaves the exported coordinates unchanged. Tables export the entire group, so TeX resource limits may matter for very large tables. The two animated panels support GIF and MP4 downloads when the browser supports encoding. The supplied examples are [untangling](dist/U7-untangle.mp4) and [tripling](dist/C7-tripling.mp4).

The explorer accepts 2 ≤ n ≤ 512. At large sizes labels on the unit circle are thinned and the automorphism diagram uses σ labels in place of miniature graphs. Enlarge a diagram to zoom and pan. Long expressions scroll, crowded polynomial rows expand, and tables use pages of 48 rows. Local links only work on the same computer. Share the complete HTML for offline use.

## Development

Run these commands in the project directory to rebuild and test.

```sh
node portable.cjs
node --test test/algebra.test.cjs
node test/browser.cjs
```

The browser test requires Playwright and Google Chrome. It targets the standalone HTML by default. Pass `index.html` to test the source. Set TEX_FOLDER to an existing folder to retain sample TikZ downloads. The build refreshes `animation-styles.js` for canvas export.

The typography, footer, TikZ conversion and local animation exporter follow the Visual Algebra apps. The KaTeX font license is in [fonts/LICENSE](fonts/LICENSE).
