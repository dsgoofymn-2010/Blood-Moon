// The scarf is painted into summit.webp. Trace the two tails at 3x magnification
// in the 420 x 190 crop starting at (1400, 232). The guard stays on the still layer.
const left = 1400;
const top = 232;
const width = 420;
const height = 190;
const outline = `
  M 166 135 L 183 128
  C 228 140 250 146 281 149 Q 322 151 354 167
  Q 392 182 423 194 Q 485 184 520 171
  Q 552 161 592 153 L 576 161
  Q 635 161 709 192 L 733 195 L 728 200
  Q 797 225 849 252 L 901 270 L 869 267
  L 882 281 873 279 888 299 854 270
  L 817 248 834 266 834 282 845 284 850 296
  L 862 301 850 302 Q 849 320 879 335
  L 902 344 883 345 908 352 Q 956 357 997 345
  L 964 361 1019 358 990 366 1061 378 1011 375
  Q 1002 377 1021 391 L 1065 418 1122 429
  L 1184 446 1148 442 1073 426 1089 441 1051 421
  Q 1075 450 1094 484 L 1081 472
  L 1094 507 1133 546 1090 512 1082 544
  Q 1092 489 1044 469 Q 988 406 927 410
  L 953 430 913 413 855 411 895 443 835 417
  Q 760 388 731 328 L 751 352 714 314
  Q 688 291 644 278 L 677 298 615 271
  Q 573 255 541 256 L 573 263 536 263 523 257
  L 512 268 449 263 429 264 471 297 507 322 496 320
  Q 543 359 569 353 Q 616 352 649 407
  L 658 421 628 398 657 442 621 401 Q 596 374 552 378
  C 509 395 486 367 454 350 L 471 357 415 326 454 351
  L 396 319 336 298 324 318 312 286 271 275 310 308
  Q 180 239 128 142 Z
  M 809 373 Q 824 381 854 393 Q 820 400 809 373 Z
`;

// Fill the gap behind the tails once. Successively smaller copies blend nearby
// moon colors into the transparent area without stretching pixels along an edge.
function restoreMoon(patch: HTMLCanvasElement) {
  const context = patch.getContext("2d")!;
  context.globalCompositeOperation = "destination-over";
  let source = patch;
  while (source.width > 1 || source.height > 1) {
    const smaller = document.createElement("canvas");
    smaller.width = Math.ceil(source.width / 2);
    smaller.height = Math.ceil(source.height / 2);
    smaller.getContext("2d")!.drawImage(source, 0, 0, smaller.width, smaller.height);
    context.drawImage(smaller, 0, 0, width, height);
    source = smaller;
  }
  context.fillStyle = "#800b09";
  context.fillRect(0, 0, width, height);
}

export function separateScarf(image: HTMLImageElement, backing: HTMLCanvasElement) {
  const cloth = document.createElement("canvas");
  cloth.width = backing.width = image.naturalWidth;
  cloth.height = backing.height = image.naturalHeight;
  const fabric = cloth.getContext("2d")!;
  const still = backing.getContext("2d")!;
  const patch = document.createElement("canvas");
  patch.width = width;
  patch.height = height;
  const paint = patch.getContext("2d")!;
  const path = new Path2D(outline);

  fabric.translate(left, top);
  fabric.scale(1 / 3, 1 / 3);
  fabric.clip(path, "evenodd");
  fabric.drawImage(image, left, top, width, height, 0, 0, width * 3, height * 3);

  paint.drawImage(image, left, top, width, height, 0, 0, width, height);
  paint.globalCompositeOperation = "destination-out";
  paint.scale(1 / 3, 1 / 3);
  paint.fill(path, "evenodd");
  paint.lineWidth = 9;
  paint.lineJoin = "round";
  paint.stroke(path);
  paint.resetTransform();
  restoreMoon(patch);
  // Leave the guard and the first few pixels of the tied end on the original layer.
  still.drawImage(patch, 70, 0, width - 70, height, left + 70, top, width - 70, height);
  return cloth;
}
