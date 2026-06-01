/**
 * Clase TransporteProblem: Encapsula la lógica del algoritmo de costo mínimo
 * Responsabilidades:
 * - Validar y obtener datos de la tabla
 * - Ejecutar el algoritmo de costo mínimo
 * - Gestionar el balanceo de problemas desbalanceados
 */
class TransporteProblem {
    constructor(numeroFilas, numeroColumnas) {
        // Inicializar propiedades
        this.numeroFilas = numeroFilas;
        this.numeroColumnas = numeroColumnas;
        // Inicializar matrices de costos, oferta y demanda
        this.costos = [];
        this.oferta = [];
        this.demanda = [];
        // Indicadores de orígenes/destinos ficticios
        this.tieneOrigemFicticio = false;
        this.tieneDestFicticio = false;
    }


    //Genera inputs aleatorios para los costos, oferta y demanda
    generardor_numeros_aleatorios(){
        for (let i = 0; i < this.numeroFilas; i++) {
            const filaCostos = [];
            for (let j = 0; j < this.numeroColumnas; j++) {
                const valorCosto = Math.floor(Math.random() * 100) + 1; // Costo entre 1 y 100
                filaCostos.push(valorCosto);
            }
            this.costos.push(filaCostos);

            const valorOferta = Math.floor(Math.random() * 100) + 1; // Oferta entre 1 y 100
            this.oferta.push(valorOferta);
        }

        for (let j = 0; j < this.numeroColumnas; j++) {
            const valorDemanda = Math.floor(Math.random() * 100) + 1; // Demanda entre 1 y 100
            this.demanda.push(valorDemanda);
        }
    }

    /**
     * Obtiene y valida los datos de la tabla del DOM
     * @throws {Error} Si los datos son inválidos
     * @returns {TransporteProblem} this (para encadenamiento de métodos)
     */
    obtenerDatos() {
        this.costos = []; 
        this.oferta = [];
        this.demanda = [];

        // Obtener costos
        for (let i = 0; i < this.numeroFilas; i++) {
            // Arreglo de costos para la fila actual
            const filaCostos = [];
            for (let j = 0; j < this.numeroColumnas; j++) {
                // Obtener el valor del costo desde el input del html correspondiente
                const inputCosto = document.querySelector(`.costo-${i}-${j}`);
                // pasarr a float el valor del input
                const valorCosto = parseFloat(inputCosto.value);

                //Si no hay un número válido o es negativo, lanzar error
                if (isNaN(valorCosto)) {
                    throw new Error(`Costo inválido en la celda (${i + 1}, ${j + 1}). Por favor ingresa un número válido.`);
                }
                if (valorCosto < 0) {
                    throw new Error(`El costo en la celda (${i + 1}, ${j + 1}) no puede ser negativo.`);
                }
                // Agregar el costo a la fila de costos
                filaCostos.push(valorCosto);
            }
            // Agregar la fila de costos a la matriz de costos
            this.costos.push(filaCostos);

            // Obtener oferta atraves del input del html correspondiente para la fila actual
            const inputOferta = document.querySelector(`.oferta-${i}`);
            const valorOferta = parseFloat(inputOferta.value);

            //Si no hay un número válido o es negativo, lanzar error
            if (isNaN(valorOferta)) {
                throw new Error(`Oferta inválida en la fila ${i + 1}. Por favor ingresa un número válido.`);
            }
            if (valorOferta < 0) {
                throw new Error(`La oferta en la fila ${i + 1} no puede ser negativa.`);
            }
            this.oferta.push(valorOferta);
        }

        // Obtener demanda
        for (let j = 0; j < this.numeroColumnas; j++) {
            const inputDemanda = document.querySelector(`.demanda-${j}`);
            const valorDemanda = parseFloat(inputDemanda.value);

            //Si no hay un número válido o es negativo, lanzar error
            if (isNaN(valorDemanda)) {
                throw new Error(`Demanda inválida en la columna ${j + 1}. Por favor ingresa un número válido.`);
            }
            if (valorDemanda < 0) {
                throw new Error(`La demanda en la columna ${j + 1} no puede ser negativa.`);
            }
            this.demanda.push(valorDemanda);
        }
        // Balancear el problema si es necesario
        this.balancear();
        // Retornar this para permitir encadenamiento de métodos
        return this;
    }

    /**
     * Balancea el problema si la oferta total no iguala la demanda total
     * Agrega orígenes o destinos ficticios según sea necesario
     */
    balancear() {
        const totalOferta = this.oferta.reduce((a, b) => a + b, 0);
        const totalDemanda = this.demanda.reduce((a, b) => a + b, 0);

        this.tieneOrigemFicticio = false;
        this.tieneDestFicticio = false;

        if (totalOferta !== totalDemanda) {
            if (totalOferta > totalDemanda) {
                const diferencia = totalOferta - totalDemanda;
                this.demanda.push(diferencia);
                this.costos.forEach(fila => fila.push(0));
                this.tieneDestFicticio = true;
            } else {
                const diferencia = totalDemanda - totalOferta;
                this.oferta.push(diferencia);
                const nuevaFila = Array(this.demanda.length).fill(0);
                this.costos.push(nuevaFila);
                this.tieneOrigemFicticio = true;
            }
        }
    }
    /**
     * Balancea el problema si la oferta total no iguala la demanda total
     * Agrega orígenes o destinos ficticios según sea necesario
     */
    // exportCSV removed per request
    resolver() {
        // Resolver con búsqueda entre empates: si hay varias celdas con el mismo costo mínimo
        // probamos cada alternativa (simulación) y elegimos la que conduce al menor costo final.
        const filas = this.oferta.length;
        const columnas = this.demanda.length;

        // Helper para clonar matriz
        const cloneMatrix = (m) => m.map(r => [...r]);

        // Función recursiva que simula el resto del proceso y devuelve {cost, solucion, iteraciones}
        const simulate = (ofRest, deRest, sol) => {
            // Encontrar costo mínimo entre celdas disponibles
            //infinity es un valor muy grande
            let costoMin = Infinity;
            const candidatos = [];
            // Buscar todas las celdas con el costo mínimo
            for (let i = 0; i < ofRest.length; i++) {
                for (let j = 0; j < deRest.length; j++) {
                    if (ofRest[i] > 0 && deRest[j] > 0) {
                        const c = this.costos[i][j];
                        // Comparar con costoMin actual
                        if (c < costoMin) {
                            costoMin = c;
                            candidatos.length = 0;
                            candidatos.push([i, j]);
                        } else if (c === costoMin) {
                            candidatos.push([i, j]);
                        }
                    }
                }
            }

            // Si no hay candidatos, no hay costo adicional
            if (candidatos.length === 0) {
                return { cost: 0, solucion: cloneMatrix(sol), iteraciones: [] };
            }

            // Si solo hay un candidato, asignar y continuar (ramificación trivial)
            if (candidatos.length === 1) {
                const [i, j] = candidatos[0];
                const cantidad = Math.min(ofRest[i], deRest[j]);
                const nuevoSol = cloneMatrix(sol);
                nuevoSol[i][j] += cantidad;
                const nuevoOf = [...ofRest];
                const nuevoDe = [...deRest];
                nuevoOf[i] -= cantidad;
                nuevoDe[j] -= cantidad;

                const sub = simulate(nuevoOf, nuevoDe, nuevoSol);
                const totalCost = cantidad * costoMin + sub.cost;

                // Compose iteration list: current + sub (adjust costoActual in sub by adding current cost)
                const iterActual = {
                    filaMin: i,
                    columnaMin: j,
                    costo: costoMin,
                    cantidad: cantidad,
                    asignaciones: nuevoSol.map(r => [...r]),
                    costoActual: cantidad * costoMin,
                    ofertaRestante: [...nuevoOf],
                    demandaRestante: [...nuevoDe]
                };
                const iteraciones = [iterActual];
                for (const it of sub.iteraciones) {
                    const copiaIt = { ...it };
                    copiaIt.costoActual += iterActual.costoActual;
                    iteraciones.push(copiaIt);
                }

                // Retornar de forma temprana (no hay comparación necesaria en único candidato)
                return { cost: totalCost, solucion: sub.solucion, iteraciones };
            }

            // Si hay múltiples candidatos, probar cada rama y escoger la mejor
            let mejor = { cost: Infinity, solucion: cloneMatrix(sol), iteraciones: [] };
            for (const [i, j] of candidatos) {
                const cantidad = Math.min(ofRest[i], deRest[j]);
                const nuevoSol = cloneMatrix(sol);
                nuevoSol[i][j] += cantidad;
                const nuevoOf = [...ofRest];
                const nuevoDe = [...deRest];
                nuevoOf[i] -= cantidad;
                nuevoDe[j] -= cantidad;

                const sub = simulate(nuevoOf, nuevoDe, nuevoSol);
                const totalCost = cantidad * costoMin + sub.cost;

                const iterActual = {
                    filaMin: i,
                    columnaMin: j,
                    costo: costoMin,
                    cantidad: cantidad,
                    asignaciones: nuevoSol.map(r => [...r]),
                    costoActual: cantidad * costoMin,
                    ofertaRestante: [...nuevoOf],
                    demandaRestante: [...nuevoDe]
                };
                const iterList = [iterActual];
                for (const it of sub.iteraciones) {
                    const copiaIt = { ...it };
                    copiaIt.costoActual += iterActual.costoActual;
                    iterList.push(copiaIt);
                }

                if (totalCost < mejor.cost) {
                    mejor = { cost: totalCost, solucion: sub.solucion, iteraciones: iterList };
                }
            }

            return mejor;
        };

        // Estado inicial
        const ofertaInit = [...this.oferta];
        const demandaInit = [...this.demanda];
        const solucionInit = Array(this.oferta.length).fill(0).map(() => Array(this.demanda.length).fill(0));

        const resultado = simulate(ofertaInit, demandaInit, solucionInit);

        // Normalizar iteraciones: asignar número de iteración secuencial
        const iteraciones = (resultado.iteraciones || []).map((it, idx) => ({
            iteracion: idx + 1,
            filaMin: it.filaMin,
            columnaMin: it.columnaMin,
            costo: it.costo,
            cantidad: it.cantidad,
            asignaciones: it.asignaciones.map(r => [...r]),
            costoActual: it.costoActual,
            ofertaRestante: it.ofertaRestante,
            demandaRestante: it.demandaRestante
        }));

        return {
            asignaciones: resultado.solucion,
            costoTotal: resultado.cost,
            iteraciones: iteraciones
        };
    }
}

/**
 * Clase UIManager: Gestiona toda la presentación e interacción con el usuario
 * Responsabilidades:
 * - Crear dinámicamente la tabla de entrada
 * - Renderizar los resultados
 * - Manejar eventos del usuario
 */
class UIManager {
    constructor() {
        this.inputFilas = document.getElementById('filas');
        this.inputColumnas = document.getElementById('columnas');
        this.botonGenerarTabla = document.getElementById('generarTabla');
        this.botonLimpiar = document.getElementById('limpiar');
        this.contenedorTabla = document.getElementById('contenedorTabla');
        this.botonCalcular = document.getElementById('calcular');
        this.resultadoDiv = document.getElementById('resultado');
        this.botonNumerosAleatorios = document.getElementById('numeros_aleatorios');
        this.botonFilasColumasAleatorios= document.getElementById('filasyColumnasAleatorios');
        this.botonGenerarAleatorioCompleto = document.getElementById('generarAleatorioCompleto');
        // IO / Export buttons
        this.botonExportExcel = document.getElementById('exportExcel');

        // Guardar último resultado para exportar sin recalcular
        this._ultimoResultado = null;
        this._ultimoProblema = null;
        // New controls
        this.botonExportPDF = document.getElementById('exportPDF');
        // print/share/qr/ocr removed per request
        this.checkboxShowAll = document.getElementById('showAllIterations') || document.getElementById('showAllIter');
        // Iteration controls
        this.iterPrev = document.getElementById('iterPrev');
        this.iterNext = document.getElementById('iterNext');
        this.iterPlay = document.getElementById('iterPlay');
        this.iterIndicator = document.getElementById('iterIndicator');
        this.iterPlayImg = this.iterPlay ? this.iterPlay.querySelector('img.btn-icon-img') : null;
        this.iterPlayLabel = this.iterPlay ? this.iterPlay.querySelector('.btn-label') : null;
        this._currentIterations = [];
        this._currentIterIndex = 0;
        this._playInterval = null;
        this.showAll = true;
        // checkboxShowAll already initialized earlier

    }

    /**
     * Inicializa los eventos de la interfaz
     */
    inicializar() {
        // Inicializar showAll según el checkbox
        if (this.checkboxShowAll) this.showAll = !!this.checkboxShowAll.checked;
        this.botonGenerarTabla.addEventListener('click', () => this.generarTabla());
        this.botonCalcular.addEventListener('click', () => this.calcular());
        this.botonLimpiar.addEventListener('click', () => this.limpiarTodo());
        this.botonNumerosAleatorios.addEventListener('click', () => this.generardor_numeros_aleatorios());
        this.botonFilasColumasAleatorios.addEventListener('click', () => this.generador_filas_columnas_aleatorias());
        if (this.botonGenerarAleatorioCompleto) this.botonGenerarAleatorioCompleto.addEventListener('click', () => this.generarProblemaAleatorio());
        // IO listeners
        if (this.botonExportExcel) this.botonExportExcel.addEventListener('click', () => this.exportExcel());
        // Print / PDF listeners
        if (this.botonExportPDF) this.botonExportPDF.addEventListener('click', () => this.exportPDF());

        // Iteration controls
        if (this.iterPrev) this.iterPrev.addEventListener('click', () => this.prevIteration());
        if (this.iterNext) this.iterNext.addEventListener('click', () => this.nextIteration());
        if (this.iterPlay) this.iterPlay.addEventListener('click', () => this.togglePlay());
        if (this.checkboxShowAll) this.checkboxShowAll.addEventListener('change', () => this.toggleShowAll());

        // cargar lista no necesaria si no hay select
        // Actualizar estado de botones de iteración según showAll
        this.updateIterationControls();
    }

    toggleShowAll() {
        if (!this.checkboxShowAll) return;
        this.showAll = !!this.checkboxShowAll.checked;
        if (this._ultimoResultado && this._ultimoProblema) {
            this.mostrarResultado(this._ultimoResultado, this._ultimoProblema);
        }
        this.updateIterationControls();
    }

    updateIterationControls() {
        const disabled = !!this.showAll;
        if (this.iterPrev) this.iterPrev.disabled = disabled;
        if (this.iterNext) this.iterNext.disabled = disabled;
        if (this.iterPlay) this.iterPlay.disabled = disabled;
    }

    /**
     * Limpia toda la interfaz (tabla, resultados, errores)
     */
    limpiarTodo() {
        this.inputFilas.value = '';
        this.inputColumnas.value = '';
        this.contenedorTabla.innerHTML = '';
        this.resultadoDiv.innerHTML = '';
        this.inputFilas.focus();
    }

    generador_filas_columnas_aleatorias(){
        const filasAleatorias = Math.floor(Math.random() * 9) + 2; // Entre 2 y 10
        const columnasAleatorias = Math.floor(Math.random() * 9) + 2; // Entre 2 y 10
        this.inputFilas.value = filasAleatorias;
        this.inputColumnas.value = columnasAleatorias;
        this.generarTabla();

    }
    /**
     * Genera la tabla de entrada basada en filas y columnas
     */
    generarTabla() {
        const numeroFilas = parseInt(this.inputFilas.value);
        const numeroColumnas = parseInt(this.inputColumnas.value);

        // Validar entrada
        if (isNaN(numeroFilas) || isNaN(numeroColumnas) || numeroFilas < 2 || numeroColumnas < 2 || numeroFilas > 10 || numeroColumnas > 10) {
            alert('Por favor ingresa números válidos entre 2 y 10');
            return;
        }

        // Limpiar errores previos
        this.resultadoDiv.innerHTML = '';
        
        this.crearTabla(numeroFilas, numeroColumnas);

        this.activarPegadoUniversal('tablaDatos');
    }

    /**
 * Activa la funcionalidad de pegado universal para una tabla
 * @param {string} tablaId - ID de la tabla donde se activará el pegado
 */
    activarPegadoUniversal(tablaId) {
        const tabla = document.querySelector(`#${tablaId}`);
        if (!tabla) {
            console.error(`Tabla con id ${tablaId} no encontrada para activar pegado universal.`);
            return;
        }

        // Usamos una función de flecha para mantener el contexto de 'this'
        tabla.addEventListener('paste', (e) => {
            // Solo actuar si el foco está en un input
            if (e.target.tagName !== 'INPUT') return;
            e.preventDefault();

            try {
                // Obtener datos del portapapeles
                const clipboardData = (e.clipboardData || window.clipboardData).getData('text');
                const filas = clipboardData.split(/\r\n|\n|\r/).filter(row => row.trim() !== '');

                const currentInput = e.target;
                const currentCell = currentInput.closest('td');
                const currentRow = currentInput.closest('tr');
                const tablaBody = currentInput.closest('tbody') || currentInput.closest('table');

                if (!currentCell || !currentRow || !tablaBody) return;

                // Obtener todas las filas y celdas de la tabla
                const allRows = Array.from(tablaBody.querySelectorAll('tr'));
                const startRowIndex = allRows.indexOf(currentRow);
                const allCells = Array.from(currentRow.querySelectorAll('td'));
                const startColIndex = allCells.indexOf(currentCell);

                // Procesar cada fila de datos pegados
                filas.forEach((rowStr, rowIndex) => {
                    const targetRow = allRows[startRowIndex + rowIndex];
                    if (!targetRow) return; // No hay más filas disponibles

                    const cells = rowStr.split('\t');
                    const targetCells = targetRow.querySelectorAll('td');

                    // Procesar cada celda de la fila
                    cells.forEach((cellStr, colIndex) => {
                        if (startColIndex + colIndex >= targetCells.length) return; // No hay más celdas en esta fila

                        const targetCell = targetCells[startColIndex + colIndex];
                        const input = targetCell.querySelector('input');
                        
                        if (input) {
                            let cleanValue = cellStr.trim().replace(',', '.');
                            
                            // Si es un número o está vacío, actualizamos el valor
                            if (cleanValue === '' || !isNaN(parseFloat(cleanValue))) {
                                input.value = cleanValue;
                                // Disparar evento de input para notificar cambios
                                input.dispatchEvent(new Event('input', { bubbles: true }));
                            }
                        }
                    });
                });
                
                console.log('Pegado completado correctamente.');
            } catch (error) {
                console.error('Error al procesar el pegado:', error);
            }
        });
    }


    generardor_numeros_aleatorios() {
        const numeroFilas = parseInt(this.inputFilas.value);
        const numeroColumnas = parseInt(this.inputColumnas.value);
        const problema = new TransporteProblem(numeroFilas, numeroColumnas);
        problema.generardor_numeros_aleatorios();

        // Llenar la tabla con los números generados
        for (let i = 0; i < numeroFilas; i++) {
            for (let j = 0; j < numeroColumnas; j++) {
                const inputCosto = document.querySelector(`.costo-${i}-${j}`);
                inputCosto.value = problema.costos[i][j];
            }
            const inputOferta = document.querySelector(`.oferta-${i}`);
            inputOferta.value = problema.oferta[i];
        }
        for (let j = 0; j < numeroColumnas; j++) {
            const inputDemanda = document.querySelector(`.demanda-${j}`);
            inputDemanda.value = problema.demanda[j];
        }
    }

    /**
     * Genera un problema completo aleatorio: filas/columnas + valores
     */
    generarProblemaAleatorio() {
        // Elegir dimensiones aleatorias entre 2 y 6
        const filas = Math.floor(Math.random() * 5) + 2;
        const columnas = Math.floor(Math.random() * 5) + 2;
        this.inputFilas.value = filas;
        this.inputColumnas.value = columnas;
        this.generarTabla();
        const problema = new TransporteProblem(filas, columnas);
        problema.generardor_numeros_aleatorios();
        // Rellenar la tabla con los números generados
        for (let i = 0; i < filas; i++) {
            for (let j = 0; j < columnas; j++) {
                const inputCosto = document.querySelector(`.costo-${i}-${j}`);
                if (inputCosto) inputCosto.value = problema.costos[i][j];
            }
            const inputOferta = document.querySelector(`.oferta-${i}`);
            if (inputOferta) inputOferta.value = problema.oferta[i];
        }
        for (let j = 0; j < columnas; j++) {
            const inputDemanda = document.querySelector(`.demanda-${j}`);
            if (inputDemanda) inputDemanda.value = problema.demanda[j];
        }
    }


    /**
     * Crea la tabla HTML con inputs para costos, oferta y demanda
     */
    crearTabla(filas, columnas) {
        this.contenedorTabla.innerHTML = '';
        const tabla = document.createElement('table');
        tabla.id = 'tablaDatos';
        tabla.className = 'tabla-datos';

        // Crear encabezado
        const encabezado = tabla.createTHead();
        const filaEncabezado = encabezado.insertRow();

        const celdaVacia = filaEncabezado.insertCell();
        celdaVacia.textContent = 'Origen/Destino';
        celdaVacia.classList.add('table-header');

        for (let j = 0; j < columnas; j++) {
            const celda = filaEncabezado.insertCell();
            celda.textContent = `Destino ${j + 1}`;
            celda.classList.add('table-header');
        }

        const celdaOfertaEncabezado = filaEncabezado.insertCell();
        celdaOfertaEncabezado.textContent = 'Oferta';
        celdaOfertaEncabezado.classList.add('table-header');

        // Crear cuerpo
        const cuerpo = tabla.createTBody();

        for (let i = 0; i < filas; i++) {
            const fila = cuerpo.insertRow();

            const celdaOrigen = fila.insertCell();
            celdaOrigen.textContent = `Origen ${i + 1}`;
            celdaOrigen.classList.add('table-row-header');

            for (let j = 0; j < columnas; j++) {
                const celda = fila.insertCell();
                const input = document.createElement('input');
                input.type = 'number';
                input.min = '0';
                input.className = `costo-${i}-${j}`;
                input.classList.add('input-costo');
                input.placeholder = `Costo(${i + 1},${j + 1})`;

                celda.appendChild(input);
            }

            const celdaOferta = fila.insertCell();
            const inputOferta = document.createElement('input');
            inputOferta.type = 'number';
            inputOferta.min = '0';
            inputOferta.className = `oferta-${i}`;
            inputOferta.classList.add('input-oferta');
            inputOferta.placeholder = `Oferta ${i + 1}`;

            celdaOferta.appendChild(inputOferta);
        }

        const filaDemanda = cuerpo.insertRow();
        filaDemanda.classList.add('fila-demanda');

        const celdaVaciaFinal = filaDemanda.insertCell();

        for (let j = 0; j < columnas; j++) {
            const celda = filaDemanda.insertCell();
            const inputDemanda = document.createElement('input');
            inputDemanda.type = 'number';
            inputDemanda.min = '0';
            inputDemanda.className = `demanda-${j}`;
            inputDemanda.classList.add('input-demanda');
            inputDemanda.placeholder = `Demanda ${j + 1}`;

            celda.appendChild(inputDemanda);
        }

        this.contenedorTabla.appendChild(tabla);
    }

    /**
     * Ejecuta el cálculo del problema de transporte
     */
    calcular() {
        try {
            // Primero validar que la tabla esté completa
            if (!this.validarTablasCompletas()) {
                throw new Error('Por favor completa todos los campos de la tabla antes de calcular.');
            }

            const numeroFilas = parseInt(this.inputFilas.value);
            const numeroColumnas = parseInt(this.inputColumnas.value);

            if (isNaN(numeroFilas) || isNaN(numeroColumnas)) {
                throw new Error('Por favor ingresa el número de filas y columnas');
            }

            // Crear instancia del problema y resolver según método seleccionado
            const problema = new TransporteProblem(numeroFilas, numeroColumnas);
            problema.obtenerDatos();
            const resultado = problema.resolver();

            // Mostrar resultado
            this.mostrarResultado(resultado, problema);
            // Guardar último resultado y problema para exportaciones rápidas
            this._ultimoResultado = resultado;
            this._ultimoProblema = problema;

            // Inicializar iteraciones para controles
            this._currentIterations = resultado.iteraciones || [];
            this._currentIterIndex = 0;
            this.updateIterIndicator();
        } catch (error) {
            this.mostrarError(error.message);
        }
    }

    /**
     * Muestra un error de forma amigable sin bloquear la interfaz
     */
    mostrarError(mensaje) {
        this.resultadoDiv.innerHTML = '';
        const divError = document.createElement('div');
        divError.className = 'error-message';
        divError.innerHTML = `<strong>❌ Error de validación</strong>
            ${mensaje}<br>
            <button onclick="document.getElementById('contenedorTabla').innerHTML = ''; document.getElementById('resultado').innerHTML = '';">Limpiar tabla</button>`;
        this.resultadoDiv.appendChild(divError);
    }

    /**
     * Valida que todos los inputs de la tabla tengan valores
     */
    validarTablasCompletas() {
        const inputs = this.contenedorTabla.querySelectorAll('input[type="number"]');
        for (let input of inputs) {
            if (input.value.trim() === '') {
                return false;
            }
        }
        return inputs.length > 0;
    }

    /**
     * Descarga un blob como archivo
     */
    downloadBlob(filename, blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    /**
     * Construye datos base (costos/oferta/demanda) desde inputs actuales
     */
    obtenerDatosDesdeInputs() {
        const numeroFilas = parseInt(this.inputFilas.value);
        const numeroColumnas = parseInt(this.inputColumnas.value);
        if (isNaN(numeroFilas) || isNaN(numeroColumnas)) {
            throw new Error('Debe generar la tabla con filas y columnas antes de exportar.');
        }
        const problema = new TransporteProblem(numeroFilas, numeroColumnas);
        problema.obtenerDatos();
        return problema;
    }

    // Export CSV removed

    // CSV and JSON export removed per request

    /**
     * Exportar Excel usando SheetJS (XLSX global)
     */
    exportExcel() {
        try {
            if (typeof XLSX === 'undefined') throw new Error('SheetJS no está cargado');
            const problema = this.obtenerDatosDesdeInputs();
            let resultado = this._ultimoResultado;
            if (!resultado) resultado = problema.resolver();

            // Hoja Datos
            const datos = [];
            const encabezado = ['Origen/Destino'];
            for (let j = 0; j < problema.demanda.length; j++) encabezado.push('D' + (j + 1));
            encabezado.push('Oferta');
            datos.push(encabezado);
            for (let i = 0; i < problema.costos.length; i++) {
                const row = ['O' + (i + 1)];
                for (let j = 0; j < problema.costos[i].length; j++) row.push(problema.costos[i][j]);
                row.push(problema.oferta[i] ?? '');
                datos.push(row);
            }
            const rowDem = ['Demanda'];
            for (let j = 0; j < problema.demanda.length; j++) rowDem.push(problema.demanda[j]);
            rowDem.push('');
            datos.push(rowDem);

            // Hoja Solución
            const sol = [];
            sol.push(['Asignaciones:']);
            const encabezadoSol = ['O/D'];
            for (let j = 0; j < resultado.asignaciones[0].length; j++) encabezadoSol.push('D' + (j + 1));
            encabezadoSol.push('Oferta');
            sol.push(encabezadoSol);
            for (let i = 0; i < resultado.asignaciones.length; i++) {
                const r = ['O' + (i + 1)];
                for (let j = 0; j < resultado.asignaciones[i].length; j++) r.push(resultado.asignaciones[i][j]);
                r.push(problema.oferta[i] ?? '');
                sol.push(r);
            }
            sol.push([]);
            sol.push(['Costo total', resultado.costoTotal]);

            const wb = XLSX.utils.book_new();
            const wsDatos = XLSX.utils.aoa_to_sheet(datos);
            XLSX.utils.book_append_sheet(wb, wsDatos, 'Datos');
            const wsSol = XLSX.utils.aoa_to_sheet(sol);
            XLSX.utils.book_append_sheet(wb, wsSol, 'Solucion');
            // Hoja Iteraciones
            const its = [];
            for (let it of resultado.iteraciones || []) {
                its.push(['Iteración', it.iteracion]);
                its.push(['Fila', 'Columna', 'Costo', 'Cantidad', 'Costo Parcial']);
                its.push([it.filaMin + 1, it.columnaMin + 1, it.costo, it.cantidad, it.costoActual]);
                its.push([]);
                its.push(['Asignaciones:']);
                const headerIts = ['O/D'];
                for (let j = 0; j < problema.demanda.length; j++) headerIts.push('D' + (j + 1));
                headerIts.push('Oferta');
                its.push(headerIts);
                for (let i = 0; i < it.asignaciones.length; i++) {
                    const r2 = ['O' + (i + 1)];
                    for (let j = 0; j < it.asignaciones[i].length; j++) r2.push(it.asignaciones[i][j]);
                    r2.push(problema.oferta[i] ?? '');
                    its.push(r2);
                }
                its.push([]);
            }
            if (its.length) {
                const wsIts = XLSX.utils.aoa_to_sheet(its);
                XLSX.utils.book_append_sheet(wb, wsIts, 'Iteraciones');
            }
            XLSX.writeFile(wb, 'transporte_solucion.xlsx');
        } catch (err) {
            this.mostrarError('No se pudo exportar Excel: ' + err.message);
        }
    }

    /**
     * Guardar caso en LocalStorage
     */
    // Se eliminaron funciones de import/guardar/aplicar automática previamente; ya no están presentes en la UI.

    /**
     * Muestra el resultado con todas las iteraciones y solución final
     */
    mostrarResultado(resultado, problema) {
        this.resultadoDiv.innerHTML = '';

        const contenedorIteraciones = document.createElement('div');
        contenedorIteraciones.classList.add('resultado-contenedor');
        // Mostrar cada iteración (si showAll) o solo la iteracion actual
        this._currentIterations = resultado.iteraciones || [];
        this._currentIterIndex = 0;
        if (this.showAll) {
            resultado.iteraciones.forEach((iter) => {
                const divIteracion = this.crearIteracionBox(iter, problema);
                contenedorIteraciones.appendChild(divIteracion);
            });
        } else {
            // solo mostrar la primera iteración (o la iter actual si ya está en _currentIterIndex)
            if (this._currentIterations.length > 0) {
                const iter = this._currentIterations[this._currentIterIndex] || this._currentIterations[0];
                const divIteracion = this.crearIteracionBox(iter, problema);
                contenedorIteraciones.appendChild(divIteracion);
            }
        }

        const divFinal = this.crearFinalBox(resultado, problema);
        contenedorIteraciones.appendChild(divFinal);

        this.resultadoDiv.appendChild(contenedorIteraciones);
    }

    /**
     * Crea el párrafo de información de una iteración
     */
    crearInfoIteracion(iter, problema) {
        const info = document.createElement('p');
        const esFicticioOrigen = problema.tieneOrigemFicticio && iter.filaMin === problema.oferta.length - 1;
        const esFicticioDest = problema.tieneDestFicticio && iter.columnaMin === problema.demanda.length - 1;
        const origen = esFicticioOrigen ? 'Origen Ficticio' : `Origen ${iter.filaMin + 1}`;
        const destino = esFicticioDest ? 'Destino Ficticio' : `Destino ${iter.columnaMin + 1}`;

        info.innerHTML = `<strong>${origen} → ${destino}</strong> | Costo unitario: ${iter.costo} | Cantidad asignada: ${iter.cantidad} | Costo parcial: ${iter.cantidad * iter.costo} | Costo acumulado: ${iter.costoActual}`;
        info.classList.add('info-text');
        return info;
    }

    crearIteracionBox(iter, problema) {
        const divIteracion = document.createElement('div');
        divIteracion.classList.add('iteracion-box');

        const titulo = document.createElement('h3');
        titulo.textContent = `Iteración ${iter.iteracion}`;
        titulo.classList.add('iteracion-title');
        divIteracion.appendChild(titulo);

        const info = this.crearInfoIteracion(iter, problema);
        divIteracion.appendChild(info);

        const tabla = this.crearTablaAsignaciones(iter.asignaciones, problema, `Asignaciones - Iteración ${iter.iteracion}`);
        divIteracion.appendChild(tabla);

        // Apply animation class slightly delayed
        setTimeout(() => divIteracion.classList.add('anim-in'), 10);
        return divIteracion;
    }

    /**
     * Crea la tabla visual de asignaciones
     */
    crearTablaAsignaciones(asignaciones, problema, titulo) {
        const contenedor = document.createElement('div');

        const tituloTabla = document.createElement('p');
        tituloTabla.textContent = titulo;
        tituloTabla.classList.add('table-header', 'titulo-tabla');
        contenedor.appendChild(tituloTabla);

        const tabla = document.createElement('table');
        tabla.className = 'tabla-asignaciones';

        // Encabezado
        const encabezado = tabla.createTHead();
        const filaEncabezado = encabezado.insertRow();

        const celdaVacia = filaEncabezado.insertCell();
        celdaVacia.textContent = 'O/D';
        celdaVacia.classList.add('table-header');

        for (let j = 0; j < problema.demanda.length; j++) {
            const celda = filaEncabezado.insertCell();
            const esFicticio = problema.tieneDestFicticio && j === problema.demanda.length - 1;
            celda.textContent = esFicticio ? 'Fict' : `D${j + 1}`;
            celda.classList.add('table-header');
            if (esFicticio) celda.classList.add('celda-ficticia');
        }

        const celdaOferta = filaEncabezado.insertCell();
        celdaOferta.textContent = 'Oferta';
        celdaOferta.classList.add('table-header');

        // Cuerpo
        const cuerpo = tabla.createTBody();

        for (let i = 0; i < asignaciones.length; i++) {
            const fila = cuerpo.insertRow();

            const celdaOrigen = fila.insertCell();
            const esFicticioOrig = problema.tieneOrigemFicticio && i === problema.oferta.length - 1;
            celdaOrigen.textContent = esFicticioOrig ? 'Ficticio' : `O${i + 1}`;
            celdaOrigen.classList.add('table-row-header');
            if (esFicticioOrig) celdaOrigen.classList.add('celda-ficticia');

            for (let j = 0; j < asignaciones[i].length; j++) {
                const celda = fila.insertCell();
                celda.textContent = asignaciones[i][j] > 0 ? asignaciones[i][j] : '';
                if (asignaciones[i][j] > 0) celda.classList.add('celda-asignacion');
            }

            const celdaOfertaFila = fila.insertCell();
            celdaOfertaFila.textContent = problema.oferta[i];
            celdaOfertaFila.classList.add('table-header');
        }

        // Fila de demanda
        const filaDemanda = cuerpo.insertRow();
        const celdaDemandaEncabezado = filaDemanda.insertCell();
        celdaDemandaEncabezado.textContent = 'Demanda';
        celdaDemandaEncabezado.classList.add('table-header');

        for (let j = 0; j < problema.demanda.length; j++) {
            const celda = filaDemanda.insertCell();
            celda.textContent = problema.demanda[j];
            celda.classList.add('table-header');
        }

        const celdaVaciaFinal = filaDemanda.insertCell();

        contenedor.appendChild(tabla);
        return contenedor;
    }

    /**
     * Crea el detalle final de asignaciones
     */
    crearDetallesFinales(resultado, problema) {
        const detalles = document.createElement('p');
        detalles.classList.add('detalles-text');
        detalles.innerHTML = '<strong>Detalle de asignaciones:</strong><br>';

        resultado.asignaciones.forEach((fila, i) => {
            fila.forEach((cantidad, j) => {
                if (cantidad > 0) {
                    const esFicticioOrigen = problema.tieneOrigemFicticio && i === problema.oferta.length - 1;
                    const esFicticioDest = problema.tieneDestFicticio && j === problema.demanda.length - 1;
                    const origen = esFicticioOrigen ? 'Origen Ficticio' : `Origen ${i + 1}`;
                    const destino = esFicticioDest ? 'Destino Ficticio' : `Destino ${j + 1}`;

                    detalles.innerHTML += `${origen} → ${destino}: ${cantidad} unidades (costo: ${problema.costos[i][j]} c/u, total: ${cantidad * problema.costos[i][j]})<br>`;
                }
            });
        });

        return detalles;
    }

    crearFinalBox(resultado, problema) {
        const divFinal = document.createElement('div');
        divFinal.classList.add('final-box');

        const tituloFinal = document.createElement('h2');
        tituloFinal.textContent = 'SOLUCIÓN FINAL';
        tituloFinal.classList.add('titulo-final');
        divFinal.appendChild(tituloFinal);

        const costoFinal = document.createElement('p');
        costoFinal.innerHTML = `<strong>Costo total: ${resultado.costoTotal}</strong>`;
        costoFinal.classList.add('costo-final');
        divFinal.appendChild(costoFinal);

        const tablaFinal = this.crearTablaAsignaciones(resultado.asignaciones, problema, 'Solución Final');
        divFinal.appendChild(tablaFinal);

        const detalles = this.crearDetallesFinales(resultado, problema);
        divFinal.appendChild(detalles);


        return divFinal;
    }


    /**
     * Exportar la vista de resultado a PDF (html2canvas + jsPDF)
     */
    async exportPDF() {
        try {
            if (typeof html2canvas === 'undefined') throw new Error('html2canvas no está disponible');
            // Ensure all iterations are visible for export (temporarily)
            const prevShow = this.showAll;
            if (!prevShow) {
                if (this.checkboxShowAll) this.checkboxShowAll.checked = true;
                this.showAll = true;
                if (this._ultimoResultado && this._ultimoProblema) this.mostrarResultado(this._ultimoResultado, this._ultimoProblema);
            }

            // select all iteration boxes and final box inside resultadoDiv (include first iteration)
            const elements = Array.from(this.resultadoDiv.querySelectorAll('.iteracion-box, .final-box'));
            if (elements.length === 0) {
                throw new Error('No se encontraron iteraciones para exportar');
            }

            const jspdfLib = window.jspdf || window.jsPDF || null;
            const PDFConstructor = jspdfLib && (jspdfLib.jsPDF || jspdfLib);
            if (!PDFConstructor) throw new Error('jsPDF no está disponible');

            const pdf = new PDFConstructor('p', 'pt', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();

            for (let idx = 0; idx < elements.length; idx++) {
                const el = elements[idx];
                // render each element individually
                const canvas = await html2canvas(el, { scale: 2, useCORS: true });
                const imgData = canvas.toDataURL('image/png');
                const imgProps = pdf.getImageProperties ? pdf.getImageProperties(imgData) : { width: canvas.width, height: canvas.height };
                const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
                if (idx > 0) pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            }

            pdf.save('transporte_resultado.pdf');

            // Revert showAll state
            if (!prevShow) {
                if (this.checkboxShowAll) this.checkboxShowAll.checked = false;
                this.showAll = false;
                if (this._ultimoResultado && this._ultimoProblema) this.mostrarResultado(this._ultimoResultado, this._ultimoProblema);
            }
        } catch (err) {
            this.mostrarError('No se pudo exportar PDF: ' + err.message);
        }
    }


    // shareURL and handleOCR removed per request

    /** Controles de iteración: actualizar indicador */
    updateIterIndicator() {
        if (!this.iterIndicator) return;
        const total = this._currentIterations.length;
        if (total === 0) {
            this.iterIndicator.textContent = '0 / 0';
        } else if (this.showAll) {
            this.iterIndicator.textContent = `Todas (${total})`;
        } else {
            this.iterIndicator.textContent = `${this._currentIterIndex + 1} / ${total}`;
        }
    }

    showIteration(index) {
        if (!this._currentIterations || this._currentIterations.length === 0) return this.mostrarError('No hay iteraciones para mostrar');
        if (index < 0) index = 0;
        if (index >= this._currentIterations.length) index = this._currentIterations.length - 1;
        this._currentIterIndex = index;
        const iter = this._currentIterations[index];
        this.resultadoDiv.innerHTML = '';
        const cont = document.createElement('div');
        cont.classList.add('iteracion-unica');
        cont.appendChild(this.crearIteracionBox(iter, this._ultimoProblema || { tieneOrigemFicticio:false, tieneDestFicticio:false }));
        // Siempre mostrar la solución final también
        if (this._ultimoResultado && this._ultimoProblema) {
            cont.appendChild(this.crearFinalBox(this._ultimoResultado, this._ultimoProblema));
        }
        this.resultadoDiv.appendChild(cont);
        this.updateIterIndicator();
    }

    nextIteration() {
        if (this.showAll) return; // no avanzar si estamos mostrando todo
        if (!this._currentIterations || this._currentIterations.length === 0) return;
        if (this._currentIterIndex < this._currentIterations.length - 1) {
            this._currentIterIndex++;
            this.showIteration(this._currentIterIndex);
        }
    }

    prevIteration() {
        if (this.showAll) return; // no retroceder si estamos mostrando todo
        if (!this._currentIterations || this._currentIterations.length === 0) return;
        if (this._currentIterIndex > 0) {
            this._currentIterIndex--;
            this.showIteration(this._currentIterIndex);
        }
    }

    togglePlay() {
        if (this.showAll) return; // no reproducir si estamos mostrando todo
        if (this._playInterval) {
            clearInterval(this._playInterval);
            this._playInterval = null;
            if (this.iterPlayLabel) this.iterPlayLabel.textContent = 'Reproducir';
            if (this.iterPlayImg) this.iterPlayImg.src = 'assets/play.png';
            return;
        }
        if (!this._currentIterations || this._currentIterations.length === 0) return;
        if (this.iterPlayLabel) this.iterPlayLabel.textContent = 'Pausa';
        if (this.iterPlayImg) this.iterPlayImg.src = 'assets/pausa.png';
        this._playInterval = setInterval(() => {
            if (this._currentIterIndex >= this._currentIterations.length - 1) {
                clearInterval(this._playInterval);
                this._playInterval = null;
                if (this.iterPlayLabel) this.iterPlayLabel.textContent = 'Reproducir';
                if (this.iterPlayImg) this.iterPlayImg.src = 'assets/play.png';
                return;
            }
            this.nextIteration();
        }, 900);
    }
}

// Inicializar la aplicación cuando el DOM esté listo
if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        const uiManager = new UIManager();
        uiManager.inicializar();
    });
}

// Export TransporteProblem for test runners (Node) if available
if (typeof module !== 'undefined' && module.exports) {
    try { module.exports = { TransporteProblem }; } catch (e) { /* ignore */ }
}
// Also expose to globalThis for VM sandboxes that don't populate module.exports
try {
    if (typeof globalThis !== 'undefined') globalThis.TransporteProblem = TransporteProblem;
} catch (e) {
    // ignore
}


// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    // Función para manejar la descarga de archivos
    function downloadFile(fileUrl, fileName) {
        const link = document.createElement('a');
        link.href = fileUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // Manejadores para los botones de descarga
    const downloadExeBtn = document.getElementById('downloadExe');
    const downloadApkBtn = document.getElementById('downloadApk');

    if (downloadExeBtn) {
        downloadExeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            downloadFile('download/costominimo-win32-x64.zip', 'costominimo-win32-x64.zip');
        });
    }

    if (downloadApkBtn) {
        downloadApkBtn.addEventListener('click', (e) => {
            e.preventDefault();
            downloadFile('download/Costo-minimo.apk', 'Costo-minimo.apk');
        });
    }

    // Service Worker (opcional, puedes dejarlo en el HTML si prefieres)
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/service-worker.js')
                .then(reg => console.log('Service Worker registrado:', reg.scope))
                .catch(err => console.warn('Error registrando Service Worker:', err));
        });
    }
});