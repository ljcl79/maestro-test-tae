// Importamos las herramientas necesarias
const { remote } = require('webdriverio');

// --- CONFIGURACIÓN DE LA CONEXIÓN ---
// ¡Recuerda cambiar la ruta a tu APK!
const capabilities = {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': 'emulator-5554',
    'appium:app': '/Users/leonardo/proyectos/ADL/Talleres/Tester Engineer/Tema 6/ToDo.apk', // ¡Usa tu ruta absoluta aquí!
    'appium:appPackage': 'com.gestortareasapp', // Reemplaza con el package de tu app
    'appium:appActivity': '.MainActivity', // Reemplaza con la activity principal de tu app
};

const wdOpts = {
    hostname: '127.0.0.1',
    port: 4723,
    logLevel: 'info',
    capabilities,
};


// --- CONJUNTO DE PRUEBAS PARA LA APP DE TAREAS ---

describe('Flujo completo de creación de tareas', () => {
    let driver;

    // Inicia la sesión una vez antes de todas las pruebas
    beforeAll(async () => {
        console.log('Iniciando sesión de Appium para la App de Tareas...');
        driver = await remote(wdOpts);
    });

    // Cierra la sesión una vez al finalizar todas las pruebas
    afterAll(async () => {
        if (driver) {
            console.log('Cerrando sesión de Appium...');
            await driver.deleteSession();
        }
    });

    // --- CASO DE PRUEBA E2E (End-to-End) ---

    it('debería crear una nueva tarea, validarla en la lista y hacer swipe', async () => {

        // --- PASO 1: Hacer clic en el botón flotante + ---
        console.log('Paso 1: Buscando y haciendo clic en el botón para agregar tarea...');
        // Usamos XPath para encontrar un botón que contenga un texto "+"
        const addTaskButton = await driver.$('//android.view.ViewGroup[@content-desc="+"]');
        expect(await addTaskButton.isDisplayed()).toBe(true);
        await addTaskButton.click();

        // --- PASO 2: Validar que se abra el formulario (modal) ---
        console.log('Paso 2: Validando que el formulario modal está visible...');
        // Buscamos el título del modal por su texto
        const formTitle = await driver.$('//android.widget.TextView[@text="Nueva Tarea"]');
        expect(await formTitle.isDisplayed()).toBe(true);

        // --- PASO 3 y 4: Llenar título y descripción ---
        console.log('Paso 3 y 4: Llenando los campos del formulario...');
        // Buscamos los campos de texto por su texto de placeholder
        const titleInput = await driver.$('//android.widget.EditText[@text="Ej: Comprar víveres"]');
        const descriptionInput = await driver.$('//android.widget.EditText[@text="Descripción detallada de la tarea..."]');

        const taskTitle = 'Revisar pruebas E2E con XPath';
        await titleInput.setValue(taskTitle);
        await descriptionInput.setValue('Asegurar que los selectores XPath funcionan.');

        // --- PASO 5: Clicar en el botón en progreso ---
        console.log('Paso 5: Seleccionando el estado "En Progreso"...');
        const inProgressButton = await driver.$('android=new UiSelector().text("En Progreso")');
        await inProgressButton.click();

        // --- PASO 6: Guardar ---
        console.log('Paso 6: Guardando la nueva tarea...');
        const saveButton = await driver.$('android=new UiSelector().description("Guardar")');
        await saveButton.click();

        // --- PASO 7: Validar que la tarea esté creada ---
        console.log('Paso 7: Validando que la nueva tarea aparece en la lista...');
        // Este selector sigue siendo el mismo, ya que busca por el texto dinámico de la tarea creada.
        const newTaskInList = await driver.$(`//android.widget.TextView[@text="${taskTitle}"]`);
        expect(await newTaskInList.isDisplayed()).toBe(true);
        console.log(`¡Éxito! La tarea "${taskTitle}" fue encontrada en la lista.`);

        // --- PASO 8: Hacer swipe para ver el final de la lista ---
        console.log('Paso 8: Haciendo swipe hasta el final de la lista...');
        let previousPageSource;
        for (let i = 0; i < 10; i++) { // Límite de 10 swipes para seguridad
            const currentPageSource = await driver.getPageSource();
            if (currentPageSource === previousPageSource) {
                console.log('Se ha llegado al final de la lista.');
                break; // Salimos del bucle
            }
            previousPageSource = currentPageSource;

            console.log(`Realizando swipe (Intento ${i + 1})...`);
            // --- ¡CÓDIGO CORREGIDO! Usamos el método performActions para compatibilidad ---
            // 1. Obtenemos el tamaño de la pantalla del dispositivo.
            const { width, height } = await driver.getWindowSize();

            // 2. Definimos las coordenadas del gesto de swipe.
            const startX = width / 2;
            const endX = width / 2;
            const startY = height * 0.8; // Empezamos desde el 80% de la pantalla (abajo)
            const endY = height * 0.2;   // Terminamos en el 20% de la pantalla (arriba)

            // 3. Creamos la secuencia de acciones que simula el dedo del usuario.
            await driver.performActions([
                {
                    type: 'pointer',
                    id: 'finger1',
                    parameters: { pointerType: 'touch' },
                    actions: [
                        { type: 'pointerMove', duration: 0, x: startX, y: startY }, // Dedo se posiciona
                        { type: 'pointerDown', button: 0 },                         // Dedo presiona la pantalla
                        { type: 'pause', duration: 100 },                           // Pequeña pausa
                        { type: 'pointerMove', duration: 500, x: endX, y: endY },   // Dedo se desliza hacia arriba
                        { type: 'pointerUp', button: 0 },                           // Dedo se levanta de la pantalla
                    ],
                },
            ]);
            // --- FIN DEL CÓDIGO CORREGIDO ---

            await driver.pause(500); // Pequeña pausa para que la UI se estabilice
        }
    });
});
