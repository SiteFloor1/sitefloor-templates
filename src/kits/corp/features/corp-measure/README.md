# corp-measure (Signature, client only)

Tap to measure: up to five points on the firm's own part photograph (`titleblock.measure: [{ x, y, dim, tol, how }]`);
pressing one draws out its dimension, tolerance and how it was checked ("Ø 40.000 +0.025 / 0 · measured on the CMM").
Every figure is copied from that part's drawing and the photograph is of that part (`titleblock.ownPart: true`, which
the build requires), so it needs the client's own material and is never on a demo (`clientOnly`).
