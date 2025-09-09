#!/usr/bin/env node

/**
 * Test script to verify MQTT broker connection and configuration
 */

const mqtt = require('mqtt');
const config = require('./config');

/**
 * Test MQTT broker connection
 * @returns {Promise<boolean>} True if connection successful, False otherwise
 */
async function testMQTTConnection() {
    console.log('🔍 MQTT Connection Test');
    console.log('='.repeat(50));
    
    // Validate configuration
    if (!config.validate()) {
        console.log('❌ Configuration validation failed!');
        return false;
    }
    
    console.log('✅ Configuration is valid');
    config.printConfig();
    console.log();
    
    // Test connection
    console.log(`Testing connection to ${config.MQTT_BROKER_HOST}:${config.MQTT_BROKER_PORT}...`);
    
    const clientOptions = {
        clientId: 'test_client',
        clean: true,
        connectTimeout: config.CONNECTION_TIMEOUT,
        keepalive: config.KEEPALIVE_INTERVAL
    };
    
    if (config.MQTT_USERNAME && config.MQTT_PASSWORD) {
        clientOptions.username = config.MQTT_USERNAME;
        clientOptions.password = config.MQTT_PASSWORD;
        console.log('✅ Authentication configured');
    }
    
    return new Promise((resolve) => {
        let connected = false;
        let errorMessage = null;
        
        const brokerUrl = `mqtt://${config.MQTT_BROKER_HOST}:${config.MQTT_BROKER_PORT}`;
        const client = mqtt.connect(brokerUrl, clientOptions);
        
        client.on('connect', () => {
            connected = true;
            console.log('✅ Successfully connected to MQTT broker!');
            
            // Test publishing - send only the data string
            const testDataString = 'BoreWellSupplySource 95.25 ,HQPressureSensor 3.75';
            
            client.publish(config.MQTT_TOPIC, testDataString, { qos: 1 }, (error) => {
                if (error) {
                    console.log(`❌ Failed to publish test message: ${error.message}`);
                    client.end();
                    resolve(false);
                } else {
                    console.log(`✅ Successfully published test message to topic '${config.MQTT_TOPIC}'`);
                    client.end();
                    resolve(true);
                }
            });
        });
        
        client.on('error', (error) => {
            errorMessage = error.message;
            console.log(`❌ Connection error: ${errorMessage}`);
            resolve(false);
        });
        
        client.on('disconnect', () => {
            console.log('🔌 Disconnected from MQTT broker');
        });
        
        // Timeout after 10 seconds
        setTimeout(() => {
            if (!connected) {
                console.log('❌ Connection timeout');
                client.end();
                resolve(false);
            }
        }, 10000);
    });
}

/**
 * Main test function
 */
async function main() {
    try {
        const success = await testMQTTConnection();
        
        console.log('\n' + '='.repeat(50));
        if (success) {
            console.log('🎉 All tests passed! Your MQTT setup is working correctly.');
            console.log('You can now run the main application with: npm start');
        } else {
            console.log('❌ Tests failed. Please check your configuration and MQTT broker setup.');
            console.log('Refer to the README.md for troubleshooting tips.');
        }
        
        process.exit(success ? 0 : 1);
        
    } catch (error) {
        console.error(`❌ Test error: ${error.message}`);
        process.exit(1);
    }
}

// Run the test
if (require.main === module) {
    main();
}

module.exports = { testMQTTConnection };
