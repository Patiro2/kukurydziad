// Postacie: Dziad, strachy, Adamcy. Umowa: ../SPOILERY.md
import { zrobStracha } from './strach_model.js';
import zrobDziada from './dziad.js';
import zrobAdamcego from './adamcy.js';
export default async function (ctx) {
  const dziad = zrobDziada(ctx), adamcy = zrobAdamcego(ctx);
  return { dziad, adamcy, strach: (x, z, ry, o) => zrobStracha(ctx.scena, x, z, ry, o), krok(dt) { dziad.krok(dt); adamcy.krok(dt); } };
}
