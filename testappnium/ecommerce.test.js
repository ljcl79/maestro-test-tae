// Importamos las herramientas necesarias
const { remote } = require('webdriverio');

// --- CONFIGURACIÓN DE LA CONEXIÓN ---
// ¡Recuerda cambiar la ruta a tu APK!
const capabilities = {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': 'emulator-5554',
    'appium:app': '/Users/leonardo/proyectos/ADL/Talleres/Tester Engineer/Tema 6/ECommerce.apk',
    'appium:appPackage': 'com.ecommerce',
    'appium:autoGrantPermissions': true,
};

const wdOpts = {
    hostname: '127.0.0.1',
    port: 4723,
    logLevel: 'info',
    capabilities,
};


// --- CONJUNTO DE PRUEBAS PARA LA APP DE E-COMMERCE ---

describe('Flujo de compra en la App de E-commerce', () => {
    let driver;

    // Inicia la sesión una vez antes de todas las pruebas
    beforeAll(async () => {
        console.log('Iniciando sesión de Appium para la App de E-commerce...');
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

    it('debería permitir iniciar sesión, buscar, añadir al carrito y validar la compra', async () => {

        // --- PASO 1: Iniciar Sesión ---
        console.log('Paso 1: Iniciando sesión...');
        const userInput = await driver.$('~Campo de entrada para el nombre de usuario');
        const passInput = await driver.$('~Campo de entrada para la contraseña');
        const loginButton = await driver.$('~Botón para iniciar sesión');

        await userInput.setValue('testuser');
        await passInput.setValue('password123');
        await loginButton.click();

        // Validamos que pasamos a la pantalla de catálogo
        const homeTitle = await driver.$('//android.widget.TextView[@text="Catálogo"]');
        expect(await homeTitle.isDisplayed()).toBe(true);
        console.log('Login exitoso.');

        // --- PASO 2: Búsqueda de un producto ---
        console.log('Paso 2: Buscando un producto...');
        const searchInput = await driver.$('~Campo para buscar productos');
        const productName = 'Smartphone X';
        await searchInput.setValue(productName);

        // --- PASO 3: Selección de un producto ---
        console.log('Paso 3: Seleccionando el producto de la lista...');
        const productItem = await driver.$(`~Ver detalles de ${productName}`);
        expect(await productItem.isDisplayed()).toBe(true);
        await productItem.click();

        // Validamos que estamos en la pantalla de detalle
        const productDetailName = await driver.$('//android.widget.TextView[@resource-id="product_detail_name"]');
        expect(await productDetailName.getText()).toBe(productName);
        console.log('Producto seleccionado correctamente.');

        // --- PASO 4: Añadir al carrito ---
        console.log('Paso 4: Añadiendo el producto al carrito...');
        const addToCartButton = await driver.$('~Botón para añadir al carrito');
        await addToCartButton.click();

        // Manejamos el modal de confirmación
        const alertOkButton = await driver.$('//android.widget.Button[@resource-id="android:id/button1"]');
        expect(await alertOkButton.isDisplayed()).toBe(true);
        await alertOkButton.click();
        console.log('Producto añadido al carrito.');

        // --- PASO 5: Mostrar el carrito ---
        console.log('Paso 5: Navegando al carrito de compras...');
        // El accessibilityLabel del carrito es dinámico, usamos una búsqueda parcial con XPath
        const cartButton = await driver.$('android=new UiSelector().textContains("Carrito")');
        await cartButton.click();

        // Validamos que estamos en la pantalla del carrito
        const cartTitle = await driver.$('//android.widget.TextView[@text="Mi Carrito"]');
        expect(await cartTitle.isDisplayed()).toBe(true);

        // --- PASO 6: Validar el contenido del carrito y comprar (simulado) ---
        console.log('Paso 6: Validando el contenido del carrito...');
        const cartItem = await driver.$(`//android.widget.TextView[contains(@text, "${productName}")]`);
        const totalPrice = await driver.$('//android.widget.TextView[@resource-id="total_price_text"]');

        expect(await cartItem.isDisplayed()).toBe(true);
        expect(await totalPrice.getText()).toBe('$799.50');
        console.log('Contenido del carrito validado correctamente. ¡Prueba completada!');
    });
});
