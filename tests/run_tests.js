const fs = require('fs');
const vm = require('vm');
const path = require('path');

// Load source file
const srcPath = path.join(__dirname, '..', 'src', 'js', 'costoMinimo.js');
const srcCode = fs.readFileSync(srcPath, 'utf8');

// Evaluate in a VM with Node-like global
const sandbox = { console, module: {}, require, exports: {}, process };
vm.createContext(sandbox);
vm.runInContext(srcCode, sandbox);

const TransporteProblem = sandbox.module.exports ? sandbox.module.exports.TransporteProblem : sandbox.TransporteProblem;
if (!TransporteProblem) {
  console.error('No se encontró TransporteProblem en el sandbox');
  process.exit(2);
}

function assert(condition, message) {
  if (!condition) {
    console.error('Test failed:', message);
    process.exit(1);
  }
}

// Test 1: Balanced 2x2
(function testBalanced() {
  const p = new TransporteProblem(2,2);
  p.costos = [[2,3],[5,1]];
  p.oferta = [30,40];
  p.demanda = [20,50];
  p.balancear(); // should not change
  const res = p.resolver();
  assert(res.asignaciones.length === 2 && res.asignaciones[0].length === 2, 'Dimensiones incorrectas en balanced');
  console.log('Test Balanced: OK, costo=', res.costoTotal);
})();

// Test 2: Unbalanced cases
(function testUnbalanced() {
  const p = new TransporteProblem(2,2);
  p.costos = [[1,2],[3,4]];
  p.oferta = [100, 10];
  p.demanda = [40, 30];
  p.balancear();
  assert(p.oferta.length === 2 || p.demanda.length === 2, 'Balanceo inesperado');
  const res = p.resolver();
  console.log('Test Unbalanced: OK, dimensiones:', res.asignaciones.length, res.asignaciones[0].length, 'costo=', res.costoTotal);
})();

// Test 3: Tie-breaking correctness via brute force for 2x2
(function testTieOptimality() {
  const costs = [[1,1],[1,2]];
  const oferta = [20,10];
  const demanda = [15,15];
  // brute force enumerating possible allocations for 2x2
  let best = Infinity;
  let bestAlloc = null;
  for (let x00=0; x00<=20; x00++) {
    for (let x01=0; x01<=20; x01++) {
      const x10_0 = 15 - x00; // Column0 demand
      const x11_0 = 15 - x01; // Column1 demand
      if (x10_0 < 0 || x11_0 < 0) continue;
      const row0 = x00 + x01;
      const row1 = x10_0 + x11_0;
      if (row0 !== 20) continue;
      if (row1 !== 10) continue;
      const total = x00*costs[0][0] + x01*costs[0][1] + x10_0*costs[1][0] + x11_0*costs[1][1];
      if (total < best) { best = total; bestAlloc = [[x00,x01],[x10_0,x11_0]]; }
    }
  }

  const p = new TransporteProblem(2,2);
  p.costos = costs;
  p.oferta = oferta;
  p.demanda = demanda;
  p.balancear();
  const res = p.resolver();
  console.log('Brutal best:', best, 'res:', res.costoTotal);
  assert(res.costoTotal === best, 'Resolver no encuentra la solución óptima en caso de empate');
  console.log('Test Tie Optimality: OK');
})();

console.log('Todos los tests pasaron.');
